//! A confirmed import installs a whole directory, including Player and files
//! outside the story inventory. Match the bytes even when a sync or a coarse
//! filesystem timestamp hides a change. Only two digests go to the webview.

use super::*;
use sha2::{Digest, Sha256};
use std::io::Read;

// Relative paths keep the comparison independent of the volume. A directory
// (None) is different from an empty file, and a missing tree has no root.
#[derive(Default, PartialEq, Eq)]
pub(super) struct Contents(BTreeMap<PathBuf, Option<[u8; 32]>>);

impl Contents {
    pub(super) fn read(root: &Path) -> Result<Self> {
        if !regular_directory(root)? {
            return Ok(Self::default());
        }
        let mut files = BTreeMap::new();
        let mut pending = vec![root.to_owned()];
        while let Some(dir) = pending.pop() {
            files.insert(dir.strip_prefix(root)?.to_owned(), None);
            for entry in fs::read_dir(&dir).with_context(|| format!("Reading {}", dir.display()))? {
                let entry = entry?;
                let metadata = plain_entry_metadata(&entry)?;
                let path = entry.path();
                if metadata.is_dir() {
                    pending.push(path);
                    continue;
                }
                let file =
                    fs::File::open(&path).with_context(|| format!("Opening {}", path.display()))?;
                let mut hash = Sha256::new();
                let mut reader = file.take(metadata.len().saturating_add(1));
                let bytes = io::copy(&mut reader, &mut hash)
                    .with_context(|| format!("Reading {}", path.display()))?;
                ensure!(bytes == metadata.len(), "{SAVES_CHANGED}");
                files.insert(
                    path.strip_prefix(root)?.to_owned(),
                    Some(hash.finalize().into()),
                );
            }
        }
        Ok(Self(files))
    }

    pub(super) fn digest(&self) -> String {
        let mut hash = Sha256::new();
        for (path, contents) in &self.0 {
            let name = path.as_os_str().as_encoded_bytes();
            hash.update((name.len() as u64).to_le_bytes());
            hash.update(name);
            hash.update([u8::from(contents.is_some())]);
            if let Some(bytes) = contents {
                hash.update(bytes);
            }
        }
        format!("{:x}", hash.finalize())
    }

    // Mirror only the paths keep_other_slots copies, including any parents
    // created for a profile that was absent from the source.
    pub(super) fn keep_slot(&mut self, current: &Self, slot: &Path) {
        for parent in slot.ancestors() {
            self.0.entry(parent.to_owned()).or_insert(None);
        }
        for (path, digest) in current
            .0
            .range(slot.to_owned()..)
            .take_while(|(path, _)| path.starts_with(slot))
        {
            self.0.insert(path.clone(), *digest);
        }
    }
}
