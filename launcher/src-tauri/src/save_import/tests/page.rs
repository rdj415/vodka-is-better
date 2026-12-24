use super::*;
use std::time::Duration;

fn set_date(path: &Path, seconds: u64) {
    fs::File::options()
        .write(true)
        .open(path)
        .unwrap()
        .set_modified(SystemTime::UNIX_EPOCH + Duration::from_secs(seconds))
        .unwrap();
}

#[test]
fn overview_and_preview_are_read_only_and_use_real_display_names() {
    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let title = data.join(TITLE);
    let empty = current_saves(&data).unwrap();
    assert_eq!((empty.slots, empty.newest, empty.label), (0, None, None));
    assert!(backup::list(&title).unwrap().is_empty());
    assert!(backup::snapshot(&title, Reason::Manual).is_err());
    assert!(!data.exists());

    let game = title.join(PLAYED);
    write(&game.join("SARC0001/save"), b"legacy");
    write(&game.join("SARC0001/.display"), b"First");
    set_date(&game.join("SARC0001/save"), 100);
    assert_eq!(
        current_saves(&data).unwrap().label.as_deref(),
        Some("First")
    );
    let dir = write_version(&game, "SARC0002", "v1", &["blob"]);
    let manifest = dir.join("manifest");
    write(
        &manifest,
        &save_layout::manifest("SARC0002", "Latest", &["save"]),
    );
    set_date(&manifest, 200);
    // Newer, but of a profile the game does not use.
    write(&title.join(LEGACY), b"other");
    let current = current_saves(&data).unwrap();
    assert_eq!(current.path, title.join("saves"));
    assert_eq!((current.slots, current.newest), (2, Some(200)));
    assert_eq!(current.other_profiles, 1);
    assert_eq!(current.label.as_deref(), Some("Latest"));
    set_date(&manifest, 100);
    assert_eq!(current_saves(&data).unwrap().label, None);

    let before = snapshot(temp.path());
    assert!(preview(&data, &data).is_err());
    assert!(preview(&data, &temp.path().join("new")).is_ok());
    assert_eq!(snapshot(temp.path()), before);
}

fn command_preview(source: &Path, data: &Path) -> Result<ImportPreview, String> {
    tauri::async_runtime::block_on(commands::preview_save_import(source.into(), data.into()))
}

#[test]
fn invalid_active_root_is_reported_before_resolving_the_source() {
    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let source = temp.path().join("source");
    let active = data.join(TITLE).join("saves");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    let plan = command_preview(&source, &data).unwrap();
    write(&active, b"not a directory");
    let staged = temp.path().join("staged");
    fs::create_dir(&staged).unwrap();
    let install = backup::install(&staged, &data.join(TITLE), Reason::Import("test".into()));
    for message in [
        command_preview(&data, &data).unwrap_err(),
        format!("{:#}", import(&source, &data, Some(&plan), None).unwrap_err()),
        format!("{:#}", install.unwrap_err()),
    ] {
        assert!(message.contains("active VODKA saves"), "{message}");
        assert!(message.contains(&active.display().to_string()), "{message}");
    }
    assert_eq!(fs::read(active).unwrap(), b"not a directory");
    assert!(staged.is_dir());
}

#[test]
fn command_preview_distinguishes_empty_scaffolding_from_existing_data() {
    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let source = temp.path().join("source");
    let active = data.join(TITLE).join("saves");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    fs::create_dir_all(active.join("profile/game")).unwrap();
    command_preview(&source, &data).unwrap();
    write(&active.join("extra"), b"keep");
    assert_eq!(command_preview(&source, &data).unwrap_err(), NOT_EMPTY);
    assert_eq!(fs::read(active.join("extra")).unwrap(), b"keep");
}

#[test]
#[cfg_attr(windows, ignore = "requires permission to create symbolic links")]
fn command_preview_and_final_install_identify_a_link_in_active_saves() {
    #[cfg(unix)]
    use std::os::unix::fs::symlink as link;
    #[cfg(windows)]
    use std::os::windows::fs::symlink_dir as link;

    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let source = temp.path().join("source");
    let title = data.join(TITLE);
    let active = title.join("saves");
    let extra = active.join("profile").join("extra");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    // A regular file in the parent must not mask a link in the profile.
    write(&active.join("note"), b"keep");
    fs::create_dir(active.join("profile")).unwrap();
    link(&source, &extra).unwrap();
    let staged = temp.path().join("staged");
    fs::create_dir(&staged).unwrap();
    let install = backup::install(&staged, &title, Reason::Import("test".into()));
    for message in [
        command_preview(&source, &data).unwrap_err(),
        format!("{:#}", install.unwrap_err()),
    ] {
        assert!(message.contains("active VODKA saves"), "{message}");
        assert!(message.contains(&extra.display().to_string()), "{message}");
    }
    assert!(backup::list(&title).unwrap().is_empty());
    assert_eq!(fs::read_link(extra).unwrap(), source);
    assert_eq!(fs::read(active.join("note")).unwrap(), b"keep");
    assert!(staged.is_dir());
}

#[cfg(windows)]
#[test]
fn command_preview_identifies_an_unreadable_profile_directory() {
    use std::os::windows::fs::OpenOptionsExt;
    use windows::Win32::Storage::FileSystem::FILE_FLAG_BACKUP_SEMANTICS;

    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let data = temp.path().join("data");
    let profile = data.join(TITLE).join("saves").join("profile");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    fs::create_dir_all(&profile).unwrap();
    let lock = fs::File::options()
        .read(true)
        .share_mode(0)
        .custom_flags(FILE_FLAG_BACKUP_SEMANTICS.0)
        .open(&profile)
        .unwrap();
    let message = command_preview(&source, &data).unwrap_err();
    assert!(message.contains("active VODKA saves"), "{message}");
    assert!(message.contains(&profile.display().to_string()), "{message}");
    drop(lock);
    command_preview(&source, &data).unwrap();
}

#[test]
fn active_save_errors_identify_the_folder_in_preview_and_on_confirmation() {
    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let title = data.join(TITLE);
    let active = title.join("saves");
    let source = temp.path().join("source");
    write(&title.join(LEGACY), b"local");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    let plan = preview(&source, &data).unwrap();

    // A non-story entry can still prevent verification of the displaced tree.
    let entry = active.join("extra");
    #[cfg(unix)]
    std::os::unix::fs::symlink(&source, &entry).unwrap();
    #[cfg(windows)]
    let _locked = {
        use std::os::windows::fs::OpenOptionsExt;
        fs::File::options()
            .write(true)
            .create_new(true)
            .share_mode(0)
            .open(&entry)
            .unwrap()
    };

    for error in [
        preview(&source, &data).unwrap_err(),
        import(&source, &data, Some(&plan), None).unwrap_err(),
    ] {
        let message = format!("{error:#}");
        assert!(message.contains("active VODKA saves"), "{message}");
        assert!(message.contains(&entry.display().to_string()), "{message}");
        assert!(!message.contains("Choose a plain copy"), "{message}");
    }
    assert_eq!(fs::read(title.join(LEGACY)).unwrap(), b"local");
    assert!(backup::list(&title).unwrap().is_empty());
}

#[test]
fn confirmed_import_fills_an_empty_folder_and_restore_can_be_undone() {
    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let title = data.join(TITLE);
    let active = title.join("saves");
    let source = temp.path().join("source");
    let incoming = source.join(TITLE).join("saves");
    fs::create_dir_all(active.join("profile/game")).unwrap();
    let version = write_version(&incoming.join("profile/game"), "SARC0001", "v1", &["old"]);
    set_date(&version.join("manifest"), 100);
    write(&incoming.join("profile/game/SARC0003/save"), b"another");
    set_date(&incoming.join("profile/game/SARC0003/save"), 200);
    let before = snapshot(temp.path());
    let plan = preview(&source, &data).unwrap();
    assert_eq!(snapshot(temp.path()), before);
    assert_eq!((plan.slots, plan.newest, plan.older), (2, Some(200), false));
    assert!(plan.replaced_slots.is_empty());
    let payload = serde_json::to_value(&plan).unwrap();
    assert_eq!(payload["incomingDigest"], plan.incoming_digest);
    assert_eq!(payload["currentDigest"], plan.current_digest);
    let confirmed: ImportPreview = serde_json::from_value(payload).unwrap();
    let imported = import(&source, &data, Some(&confirmed), Some("LarpCity")).unwrap();
    assert_eq!(imported.slots, 2);
    let previous = backup::lookup(&title, &imported.backup_id.unwrap()).unwrap();
    assert_eq!(previous.reason, "Before import from LarpCity");
    assert_eq!(previous.slots, 0);
    assert_eq!(snapshot(&active), snapshot(&incoming));
    let manifest = active
        .join(version.strip_prefix(&incoming).unwrap())
        .join("manifest");
    assert_eq!(modified_seconds(&manifest), Some(100));

    let manual = backup::snapshot(&title, Reason::Manual).unwrap();
    write(&active.join("profile/game/SARC0002/save"), b"later");
    let played = snapshot(&active);
    let undo = backup::restore(&title, &manual.id).unwrap().unwrap();
    assert_eq!(snapshot(&active), snapshot(&manual.path));
    let list = backup::list(&title).unwrap();
    assert_eq!(list.len(), 3);
    assert_eq!(list[0].id, undo);
    assert_eq!(list[0].reason, "Before restore");
    assert_eq!(list[0].slots, 3);
    backup::restore(&title, &undo).unwrap();
    assert_eq!(snapshot(&active), played);
}

#[test]
fn stale_confirmation_rejects_new_collisions_before_installing() {
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let data = temp.path().join("dest");
    write(&source.join(TITLE).join(LEGACY), b"import");
    let plan = preview(&source, &data).unwrap();
    assert!(!plan.older);
    assert!(plan.replaced_slots.is_empty());
    write(&data.join(TITLE).join(LEGACY), b"new");
    let before = snapshot(temp.path());
    let error = import(&source, &data, Some(&plan), None).unwrap_err();
    assert!(error.to_string().contains("Review the import"));
    assert_eq!(snapshot(temp.path()), before);
}

#[test]
fn same_size_and_date_edits_on_either_side_require_a_new_preview() {
    for edit_incoming in [true, false] {
        let temp = tempfile::tempdir().unwrap();
        let source = temp.path().join("source");
        let data = temp.path().join("data");
        let incoming = source.join(TITLE).join(LEGACY);
        write(&incoming, b"prior");
        let file = if edit_incoming {
            // The game creates the profile directories before the first save.
            fs::create_dir_all(data.join(TITLE).join(PLAYED)).unwrap();
            incoming
        } else {
            write_version(
                &data.join(TITLE).join("saves/profile/game"),
                "SARC0001",
                "v1",
                &["first", "prior"],
            )
            .join("1")
        };
        set_date(&file, 100);
        let plan = preview(&source, &data).unwrap();
        write(&file, b"other");
        set_date(&file, 100);

        let before = snapshot(temp.path());
        let error = import(&source, &data, Some(&plan), None).unwrap_err();
        assert!(error.to_string().contains("Review the import"));
        assert_eq!(snapshot(temp.path()), before);

        let fresh = preview(&source, &data).unwrap();
        let result = import(&source, &data, Some(&fresh), None);
        if edit_incoming {
            result.unwrap();
            assert_eq!(fs::read(data.join(TITLE).join(LEGACY)).unwrap(), b"other");
        } else {
            // Even a fresh confirmation cannot override the occupied-folder guard.
            assert_eq!(result.unwrap_err().to_string(), NOT_EMPTY);
            assert_eq!(snapshot(temp.path()), before);
        }
    }
}

#[test]
fn unreviewed_player_data_invalidates_a_story_import() {
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let data = temp.path().join("data");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    write(&data.join(TITLE).join(LEGACY), b"original");
    let player = source.join(TITLE).join("saves/profile/game/Player/profile");
    write(&player, b"first");
    let plan = preview(&source, &data).unwrap();
    write(&player, b"other");
    let before = snapshot(temp.path());
    let error = import(&source, &data, Some(&plan), None).unwrap_err();
    assert!(error.to_string().contains("Review the import"));
    assert_eq!(snapshot(temp.path()), before);
}

#[test]
fn staged_save_must_match_the_reviewed_source_before_merging() {
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let data = temp.path().join("data");
    write(&source.join(TITLE).join(LEGACY), b"incoming");
    write(&data.join(TITLE).join(LEGACY), b"original");
    write(
        &data.join(TITLE).join("saves/profile/game/SARC0002/save"),
        b"keep",
    );
    let plan = preview(&source, &data).unwrap();
    assert_eq!(plan.replaced_slots.len(), 1);
    let before = snapshot(temp.path());
    for name in ["SARC0001", "SARC0002"] {
        let error = import_with_staging_hook(&source, &data, Some(&plan), None, |staged| {
            write(
                &staged.join("profile/game").join(name).join("save"),
                b"surprise",
            );
            Ok(())
        })
        .unwrap_err();
        assert!(error.to_string().contains("Review the import"));
        assert_eq!(snapshot(temp.path()), before);
    }
}

#[test]
fn a_retained_slot_changed_during_the_merge_cannot_be_installed() {
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let active = temp.path().join("active");
    let staged = temp.path().join("staged");
    write(&source.join("profile/game/SARC0001/save"), b"incoming");
    let retained = active.join("other/game/SARC0002/save");
    write(&retained, b"prior");
    let incoming = ReviewedTree::read(&source).unwrap();
    let current = ReviewedTree::read(&active).unwrap();
    copy_tree(&source, &staged).unwrap();
    write(&retained, b"other");
    let error = keep_other_slots(&current, &active, incoming, &staged).unwrap_err();
    assert!(error.to_string().contains("Review the import"));
    assert_eq!(fs::read(&retained).unwrap(), b"other");
}

#[test]
fn first_import_and_legacy_restore_without_active_tree_return_no_undo_id() {
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let data = temp.path().join("dest");
    let title = data.join(TITLE);
    write(&source.join(TITLE).join(LEGACY), b"import");
    let plan = preview(&source, &data).unwrap();
    assert!(
        import(&source, &data, Some(&plan), None)
            .unwrap()
            .backup_id
            .is_none()
    );
    let old = "saves-backup-1234567890000000000";
    fs::rename(title.join("saves"), title.join(old)).unwrap();
    let list = backup::list(&title).unwrap();
    assert_eq!((list[0].created, list[0].slots), (1234567890, 1));
    assert!(backup::restore(&title, old).unwrap().is_none());
    assert_eq!(fs::read(title.join(LEGACY)).unwrap(), b"import");
}

#[test]
fn manual_and_update_backups_preserve_dates_and_do_not_migrate_config() {
    let temp = tempfile::tempdir().unwrap();
    let base = temp.path();
    let data = base.join("custom-data");
    let title = data.join(TITLE);
    let config = base.join("launcher-config.json");
    let bytes = serde_json::to_vec(&serde_json::json!({
        "paths": { "dataDir": data }, "language": "unknown", "future": 1
    }))
    .unwrap();
    write(&config, &bytes);
    before_update(base, "1.0").unwrap();
    assert!(!data.exists());
    write(&title.join(LEGACY), b"before");
    set_date(&title.join(LEGACY), 100);
    let manual = backup::snapshot(&title, Reason::Manual).unwrap();
    write(&title.join(LEGACY), b"after");
    before_update(base, "1.0").unwrap();
    assert_eq!(fs::read(&config).unwrap(), bytes);
    let list = backup::list(&title).unwrap();
    assert_eq!(list.len(), 2);
    assert_eq!(list[0].reason, "Before update to v1.0");
    assert_eq!(list[1].reason, "Manual backup");
    assert_eq!(list[1].id, manual.id);
    backup::restore(&title, &manual.id).unwrap();
    assert_eq!(fs::read(title.join(LEGACY)).unwrap(), b"before");
    assert_eq!(story_slots(&title.join("saves")).1, 100);
    write(&config, b"invalid");
    assert!(before_update(base, "2.0").is_err());
    assert_eq!(backup::list(&title).unwrap().len(), 3);
}

#[test]
fn a_full_drive_is_named_with_the_way_out() {
    let error = |kind| anyhow::Error::from(io::Error::from(kind)).context("Copying");
    let full = backup::full_drive(error(io::ErrorKind::StorageFull), Path::new("D:/data"));
    let text = format!("{full:#}");
    assert!(text.contains("D:/data is full. Free up space"), "{text}");
    let other = backup::full_drive(error(io::ErrorKind::PermissionDenied), Path::new("D:/data"));
    assert_eq!(other.to_string(), "Copying");
}

#[test]
fn only_a_complete_backup_counts_as_readable() {
    let temp = tempfile::tempdir().unwrap();
    let title = temp.path();
    for slot in ["SARC0001", "SARC0002"] {
        write(&title.join(PLAYED).join(slot).join("save"), b"story");
    }
    let backup = backup::snapshot(title, Reason::Manual).unwrap();
    let readable = || backup::lookup(title, &backup.id).unwrap().readable;
    assert_eq!(readable(), 2);
    let game = title.join(&backup.id).join(PLAYED);
    fs::remove_file(game.join("SARC0002/save")).unwrap();
    assert_eq!(readable(), 0);
}

#[test]
fn no_backup_is_ever_removed() {
    let temp = tempfile::tempdir().unwrap();
    let title = temp.path();
    write(&title.join(LEGACY), b"now");
    for day in 1..=30u64 {
        let id = format!("saves-backup-v1-{}", day * 86_400_000_000_000);
        let record = serde_json::json!({ "id": id, "reason": "Manual backup", "slots": 1 });
        write(&title.join(&id).join(LEGACY), b"old");
        write(
            &title.join(&id).join("backup.json"),
            &serde_json::to_vec(&record).unwrap(),
        );
    }
    let latest = backup::snapshot(title, Reason::Manual).unwrap();
    backup::restore(title, &latest.id).unwrap();
    assert_eq!(backup::list(title).unwrap().len(), 32);
}

#[test]
fn preview_and_import_fall_back_when_an_uncounted_manifest_loses_all_blob_names() {
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("source");
    let data = temp.path().join("data");
    let saves = source.join(TITLE).join("saves");
    let game = source.join(TITLE).join(PLAYED);
    let good = write_version(&game, "SARC0001", "v1", &["story"]);
    let torn = write_version(&game, "SARC0001", "v2", &["story"]);
    let partial = write_version(&game, "SARC0001", "v3", &[]);
    fs::remove_file(good.join("blobs")).unwrap();
    fs::remove_file(torn.join("blobs")).unwrap();
    fs::remove_file(partial.join("blobs")).unwrap();
    // Both names and file zero were lost in the partial copy.
    write(&partial.join("1"), b"orphan");
    write(
        &good.join("manifest"),
        &save_layout::manifest("SARC0001", "Good", &["story"]),
    );
    write(
        &torn.join("manifest"),
        &save_layout::manifest("SARC0001", "", &[]),
    );
    set_date(&good.join("manifest"), 100);
    let before = snapshot(&saves);

    let plan = preview(&source, &data).unwrap();
    assert_eq!((plan.slots, plan.newest), (1, Some(100)));
    import(&source, &data, Some(&plan), None).unwrap();
    assert_eq!(current_saves(&data).unwrap().label.as_deref(), Some("Good"));
    assert_eq!(snapshot(&saves), before);
}

#[test]
#[cfg(unix)]
fn an_unlisted_link_permits_fallback_but_a_required_link_stops_recovery() {
    let temp = tempfile::tempdir().unwrap();
    let good = write_version(temp.path(), "SARC0001", "v1", &["story"]);
    let newer = write_version(temp.path(), "SARC0001", "v2", &[]);
    let slot = newer.parent().unwrap();
    fs::remove_file(newer.join("blobs")).unwrap();
    std::os::unix::fs::symlink("missing", newer.join("0")).unwrap();
    assert_eq!(current_version(slot).unwrap().unwrap().0, good);

    write(
        &newer.join("manifest"),
        &save_layout::manifest("SARC0001", "", &["story"]),
    );
    assert_eq!(
        current_version(slot).err().unwrap().kind(),
        std::io::ErrorKind::InvalidData
    );
}

#[test]
fn restore_rejects_a_torn_uncounted_manifest_even_when_the_slot_count_matches() {
    let temp = tempfile::tempdir().unwrap();
    let title = temp.path();
    let saves = title.join("saves");
    let version = write_version(
        &saves.join("profile/game"),
        "SARC0001",
        "v1",
        &["story", "extra"],
    );
    fs::remove_file(version.join("blobs")).unwrap();
    let backup = backup::snapshot(title, Reason::Manual).unwrap();
    assert_eq!(backup.slots, 1);
    let copy = backup.path.join(version.strip_prefix(&saves).unwrap());
    write(
        &copy.join("manifest"),
        &save_layout::manifest("SARC0001", "", &["story"]),
    );
    write(&version.join("0"), b"new progress");

    let before = snapshot(title);
    let error = backup::restore(title, &backup.id).unwrap_err();
    assert_eq!(
        error.to_string(),
        "Unusable save containers: SARC0001. Choose another backup."
    );
    assert_eq!(snapshot(title), before);
}

#[test]
fn restore_rejects_paths_missing_records_and_partial_trees_without_displacing_progress() {
    let temp = tempfile::tempdir().unwrap();
    let title = temp.path();
    write(&title.join(LEGACY), b"original");
    let backup = backup::snapshot(title, Reason::Manual).unwrap();
    fs::remove_file(backup.path.join("profile/game/SARC0001/save")).unwrap();
    let before = snapshot(title);
    for id in [
        "../saves",
        "saves-backup-v1-23/..",
        "saves-backup-123",
        "",
        &backup.id,
    ] {
        assert!(backup::restore(title, id).is_err(), "{id}");
        assert_eq!(snapshot(title), before);
    }
    write(&title.join(&backup.id).join("backup.json"), b"torn");
    assert!(backup::restore(title, &backup.id).is_err());
    assert!(backup::list(title).unwrap().is_empty());
    assert_eq!(fs::read(title.join(LEGACY)).unwrap(), b"original");
}

#[cfg(windows)]
#[test]
fn locked_save_aborts_manual_and_update_backups_without_publishing_partial_files() {
    use std::os::windows::fs::OpenOptionsExt;
    let temp = tempfile::tempdir().unwrap();
    let data = temp.path().join("data");
    let title = data.join(TITLE);
    write(&title.join(LEGACY), b"original");
    write(
        &temp.path().join("launcher-config.json"),
        &serde_json::to_vec(&serde_json::json!({"paths":{"dataDir": data}})).unwrap(),
    );
    let lock = fs::File::options()
        .read(true)
        .share_mode(0)
        .open(title.join(LEGACY))
        .unwrap();
    assert!(backup::snapshot(&title, Reason::Manual).is_err());
    assert!(before_update(temp.path(), "1.0").is_err());
    drop(lock);
    assert_unchanged(&title);
}

#[cfg(windows)]
#[test]
fn locked_active_directory_aborts_restore_and_leaves_both_trees_in_place() {
    use std::os::windows::fs::OpenOptionsExt;
    use windows::Win32::Storage::FileSystem::{
        FILE_FLAG_BACKUP_SEMANTICS, FILE_SHARE_READ, FILE_SHARE_WRITE,
    };

    let temp = tempfile::tempdir().unwrap();
    let title = temp.path();
    write(&title.join(LEGACY), b"old");
    let old = backup::snapshot(title, Reason::Manual).unwrap();
    write(&title.join(LEGACY), b"new");
    let before = snapshot(title);
    let lock = fs::File::options()
        .read(true)
        .custom_flags(FILE_FLAG_BACKUP_SEMANTICS.0)
        .share_mode((FILE_SHARE_READ | FILE_SHARE_WRITE).0)
        .open(title.join("saves"))
        .unwrap();
    let error = backup::restore(title, &old.id).unwrap_err();
    assert!(format!("{error:#}").contains("Backing up"), "{error:#}");
    drop(lock);
    assert_eq!(snapshot(title), before);
}
