//! The runner opens launcher.log only when an operation starts. Keep a separate,
//! local trace of the launcher itself, including starts that never reach Play.
use std::{
    fs::{self, File},
    io::{self, Write},
    path::Path,
    sync::Mutex,
    time::{Instant, SystemTime},
};

use tauri::{AppHandle, Manager};

const CURRENT: &str = "launcher-startup.log";
const PREVIOUS: &str = "launcher-startup.log.1";
const MAX_EVENTS: usize = 32;

// No free-form messages, arguments or file paths. A missing Exit just means
// the event was not recorded, not that a crash was observed.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Stage {
    OpeningWindow,
    WindowShown,
    WindowFailed,
    BootstrapStarted,
    BootstrapLoaded,
    BootstrapFailed,
    SetupFailed,
    Exit,
}

pub(crate) fn mark(app: &AppHandle, stage: Stage) {
    // Registration can fail or forward to the owner before a log exists.
    if let Some(log) = app.try_state::<StartupLog>() {
        log.mark(stage);
    }
}

pub(crate) struct StartupLog(Mutex<Option<Trace>>);

struct Trace {
    file: File,
    start: Instant,
    events: usize,
}

impl StartupLog {
    pub(crate) fn start(base: &Path, quick_play: bool) -> Self {
        Self(Mutex::new(Trace::open(&base.join("logs"), quick_play).ok()))
    }

    pub(crate) fn mark(&self, stage: Stage) {
        let Ok(mut log) = self.0.lock() else { return };
        let Some(trace) = log.as_mut() else { return };
        // Webview reloads may repeat startup. Reserve one final line for Exit.
        if trace.events >= MAX_EVENTS && stage != Stage::Exit {
            return;
        }
        let elapsed = trace.start.elapsed().as_millis();
        trace.events += 1;
        if writeln!(trace.file, "+{elapsed}ms {stage:?}").is_err() || stage == Stage::Exit {
            *log = None;
        }
    }
}

impl Trace {
    fn open(dir: &Path, quick_play: bool) -> io::Result<Self> {
        fs::create_dir_all(dir)?;
        let path = dir.join(CURRENT);
        if path.is_file() {
            fs::rename(&path, dir.join(PREVIOUS))?;
        }
        // Never append to an old session if rotation was blocked.
        let mut file = File::create_new(path)?;
        let start = Instant::now();
        let unix = SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        let version = env!("CARGO_PKG_VERSION");
        let mode = if quick_play { "QuickPlay" } else { "Launcher" };
        writeln!(file, "VODKA {version} {mode} unix={unix}")?;
        Ok(Self {
            file,
            start,
            events: 0,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn startup_is_visible_before_play_and_survives_one_restart() {
        let temp = tempfile::tempdir().unwrap();
        let dir = temp.path().join("logs");
        let read = |name| fs::read_to_string(dir.join(name)).unwrap();
        let first = StartupLog::start(temp.path(), false);
        first.mark(Stage::OpeningWindow);
        let interrupted = read(CURRENT);
        assert!(interrupted.contains(" Launcher unix="));
        assert!(interrupted.contains("OpeningWindow"));
        assert!(!dir.join("launcher.log").exists());
        drop(first); // No exit event.
        let second = StartupLog::start(temp.path(), true);
        second.mark(Stage::Exit);
        assert_eq!(read(PREVIOUS), interrupted);
        let clean = read(CURRENT);
        assert!(clean.contains(" QuickPlay unix="));
        assert!(clean.lines().last().unwrap().ends_with(" Exit"));
        assert!(!clean.contains("OpeningWindow"));
        let _third = StartupLog::start(temp.path(), false);
        assert_eq!(read(PREVIOUS), clean);
        assert_eq!(fs::read_dir(dir).unwrap().count(), 2);
    }

    #[test]
    fn reloads_are_bounded_and_exit_is_final() {
        let temp = tempfile::tempdir().unwrap();
        let log = StartupLog::start(temp.path(), false);
        for _ in 0..100 {
            log.mark(Stage::BootstrapStarted);
            log.mark(Stage::BootstrapLoaded);
        }
        log.mark(Stage::Exit);
        log.mark(Stage::BootstrapFailed);
        log.mark(Stage::Exit);
        let text = fs::read_to_string(temp.path().join("logs").join(CURRENT)).unwrap();
        assert_eq!(text.lines().count(), 1 + MAX_EVENTS + 1);
        assert!(text.lines().last().unwrap().ends_with(" Exit"));
        assert!(!text.contains("Failed"));
        assert!(!text.contains(&*temp.path().to_string_lossy()));
    }

    #[test]
    fn logging_failures_leave_the_previous_session_intact() {
        let temp = tempfile::tempdir().unwrap();
        let dir = temp.path().join("logs");
        fs::write(&dir, "occupied").unwrap();
        StartupLog::start(temp.path(), false).mark(Stage::WindowFailed);
        assert_eq!(fs::read_to_string(&dir).unwrap(), "occupied");
        fs::remove_file(&dir).unwrap();
        fs::create_dir_all(dir.join(PREVIOUS)).unwrap();
        fs::write(dir.join(CURRENT), "last startup").unwrap();
        StartupLog::start(temp.path(), false).mark(Stage::SetupFailed);
        assert_eq!(
            fs::read_to_string(dir.join(CURRENT)).unwrap(),
            "last startup"
        );
    }
}
