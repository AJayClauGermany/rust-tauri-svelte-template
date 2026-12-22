use std::{
    collections::BTreeMap,
    io,
    path::{Path, PathBuf},
};

use tokio::{fs, sync::Mutex};

use crate::{Store, StoreError};

type Entries = BTreeMap<String, String>;

/// Stores everything in one JSON file, rewritten on each change.
#[derive(Debug)]
pub struct JsonStore {
    path: PathBuf,
    entries: Mutex<Entries>,
}

impl JsonStore {
    /// Opens the file at `path`. It is created on the first write.
    ///
    /// # Errors
    ///
    /// Returns an error if the file exists but cannot be read or parsed.
    pub async fn open(path: impl Into<PathBuf>) -> Result<Self, StoreError> {
        let path = path.into();
        let entries = match fs::read(&path).await {
            Ok(json) => serde_json::from_slice(&json)?,
            Err(error) if error.kind() == io::ErrorKind::NotFound => Entries::new(),
            Err(error) => return Err(error.into()),
        };
        Ok(Self {
            path,
            entries: Mutex::new(entries),
        })
    }

    /// Applies `change` in memory only after it has reached the disk.
    async fn update(&self, change: impl FnOnce(&mut Entries) + Send) -> Result<(), StoreError> {
        let mut entries = self.entries.lock().await;
        let mut updated = entries.clone();
        change(&mut updated);
        write_atomically(&self.path, &serde_json::to_vec_pretty(&updated)?).await?;
        *entries = updated;
        drop(entries);
        Ok(())
    }
}

impl Store for JsonStore {
    async fn get(&self, key: &str) -> Result<Option<String>, StoreError> {
        Ok(self.entries.lock().await.get(key).cloned())
    }

    async fn set(&self, key: &str, value: &str) -> Result<(), StoreError> {
        self.update(|entries| {
            entries.insert(key.to_owned(), value.to_owned());
        })
        .await
    }

    async fn remove(&self, key: &str) -> Result<(), StoreError> {
        self.update(|entries| {
            entries.remove(key);
        })
        .await
    }

    async fn clear(&self) -> Result<(), StoreError> {
        self.update(Entries::clear).await
    }

    async fn keys(&self) -> Result<Vec<String>, StoreError> {
        Ok(self.entries.lock().await.keys().cloned().collect())
    }
}

/// Replaces the file in one step, so a crash never leaves half a file behind.
async fn write_atomically(path: &Path, contents: &[u8]) -> io::Result<()> {
    if let Some(directory) = path.parent() {
        fs::create_dir_all(directory).await?;
    }
    let temporary = path.with_extension("tmp");
    fs::write(&temporary, contents).await?;
    fs::rename(&temporary, path).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn fulfils_the_contract() {
        let directory = tempfile::tempdir().unwrap();
        let path = directory.path().join("nested/storage.json");
        crate::contract::check(async || JsonStore::open(&path).await)
            .await
            .unwrap();
    }

    #[tokio::test]
    async fn refuses_to_replace_a_damaged_file() {
        let directory = tempfile::tempdir().unwrap();
        let path = directory.path().join("storage.json");
        fs::write(&path, "{").await.unwrap();
        assert!(matches!(
            JsonStore::open(&path).await,
            Err(StoreError::Json(_))
        ));
    }
}
