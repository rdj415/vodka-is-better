import { statusText } from './actionbar'
import { backendText } from './backend-text'
import { pathsReady } from './controls'
import { setNotice } from './feedback'
import { t } from './i18n'
import { firstRunReady } from './pages/first-run'
import { refineFailureNotice } from './pages/logs'
import { graphicsSummary, shaderProgress } from './pages/play'
import { playWhenDone, shadersReady } from './preparation'
import { editProfile, profileEditBlocked, profileLabel, profileNames } from './profiles'
import { shaderFolderIssue } from './render'
import { state } from './state'
import { openTvMode, type TvSnapshot } from './tv-mode'
import { createTvWindow } from './tv-window'
import { views } from './views'

// The desktop setup step keeps showing a failed preparation after it was dismissed here.
let dismissed: typeof state.process

/** Starting clears old notices, and the crash card posts this text itself. Any other error is shown first. */
function shownCrash(): NonNullable<typeof state.process>['crash'] | undefined {
  return state.notice?.error && state.notice.text !== 'The game closed unexpectedly' ? undefined : state.process?.crash
}

function tvMessage(): TvSnapshot['message'] {
  const crash = shownCrash()
  if (crash) {
    const cause = t(crash.likelyCause)
    return {
      text: t('The game closed unexpectedly'),
      detail: [crash.confidence === 'unknown' ? t('Possible cause · {0}', cause) : cause, ...crash.nextSteps.slice(0, 1).map(step => t(step))].join('\n'),
      error: true,
    }
  }
  const text = state.notice && backendText(state.notice.text).trim()
  if (text) return { text, detail: '', error: state.notice!.error }
  // First setup reports a failed preparation inside its own step, without a notice.
  return state.firstRunPending && state.process?.kind === 'shaders' && state.process.failed && !state.process.active && state.process !== dismissed
    ? { text: backendText(refineFailureNotice(state.process).text), detail: '', error: true } : undefined
}

function tvSnapshot(): TvSnapshot {
  const { process } = state
  const phase = !process?.active || process.kind === 'profile' ? 'idle' : process.kind === 'shaders' ? 'preparing' : 'playing'
  const [status] = statusText()
  const damaged = state.setupChecks.some(check => check.id === 'gamefiles' && check.status === 'bad')
  const shaderIssue = !!shaderFolderIssue()
  const files = !state.setupLoading && !damaged && firstRunReady() && pathsReady('play', state.pathStates)
  const idle = !state.saveError && !profileEditBlocked() && !state.runtimeAuto?.active && !state.runtimeAuto?.canceling &&
    !state.pendingPaths?.size && !state.pairingBusy && !state.coreMismatch && state.settingsLoaded
  const canPlay = idle && files && !shaderIssue
  const message = phase === 'idle' && !state.starting ? tvMessage() : undefined
  return {
    phase, message,
    status: status !== t('Ready to play') || canPlay ? status
      : !state.settingsLoaded ? t('Checking…') : damaged || shaderIssue || state.coreMismatch ? t('Check setup') : t('Unavailable'),
    ready: canPlay && !message?.error,
    progress: phase === 'preparing' ? {
      ...shaderProgress(), run: process?.preparationId ?? 0, playAfter: playWhenDone(), stopping: state.stopping,
    } : undefined,
    files, shaderIssue, shaders: !shaderIssue && shadersReady(),
    // Keep width before height in right-to-left languages.
    graphics: graphicsSummary().replace(/\d+×\d+/g, size => '\u2066' + size + '\u2069'),
    profiles: profileNames().map(name => ({ name, label: profileLabel(name) })),
    active: state.config.activeProfile, canSwitch: idle,
    canPlay, canPrepare: canPlay && pathsReady('shaders', state.pathStates),
  }
}

export function showTvLauncher(
  launch: (kind: 'play' | 'shaders', playAfter?: boolean) => Promise<void>,
  stop: (run: number) => Promise<void>,
  system: () => void,
): void {
  if (state.updateInstalling || state.capturingBind || state.paletteOpen || state.boot.platform?.importPath) return
  const { fullscreen } = createTvWindow()
  openTvMode({
    snapshot: tvSnapshot,
    system,
    fullscreen,
    async switchProfile(name) {
      await editProfile({ kind: 'select', name })
      return state.config.activeProfile === name
    },
    // Never use the desktop Play/Stop toggle. The view rechecks readiness right before dispatching.
    play: prepare => void (prepare ? launch('shaders', true) : launch('play')),
    stop(run) {
      const { process } = state
      if (run && process?.active && process.kind === 'shaders' && process.preparationId === run && !state.stopping) void stop(run)
    },
    dismiss(displayed) {
      // A new error can arrive between refreshes. Do not clear an unread message.
      const current = tvMessage()
      if (!current || current.text !== displayed.text || current.detail !== displayed.detail ||
          current.error !== displayed.error || state.process?.active || state.starting) return
      // A failed preparation behind another message is still unread too.
      if (!state.notice || state.notice === state.shaderResult?.notice) dismissed = state.process
      // Only what was on screen. A crash behind another error is still unread.
      if (shownCrash()) state.process!.crash = null
      setNotice()
      views.updateChrome()
    },
  })
}
