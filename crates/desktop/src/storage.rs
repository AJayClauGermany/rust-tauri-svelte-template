//! Commands behind the frontend's key-value store.

#![expect(
    clippy::unreachable,
    reason = "`#[tauri::command]` generates it for async commands that borrow state"
)]

use app_storage::{Store as _, StoreError};
use serde::Serialize;
use tauri::{AppHandle, Manager as _, State, async_runtime};

#[cfg(not(feature = "sqlite"))]
pub(crate) type AppStore = app_storage::JsonStore;
#[cfg(feature = "sqlite")]
pub(crate) type AppStore = app_storage::SqliteStore;

const FILE_NAME: &str = if cfg!(feature = "sqlite") {
    "storage.db"
} else {
    "storage.json"
};

pub(crate) fn open(app: &AppHandle) -> Result<AppStore, Box<dyn std::error::Error>> {
    let path = app.path().app_data_dir()?.join(FILE_NAME);
    Ok(async_runtime::block_on(AppStore::open(path))?)
}

/// A [`StoreError`] in a form the frontend can receive.
#[derive(Debug, Serialize, specta::Type)]
#[serde(tag = "_tag")]
pub(crate) enum StorageError {
    StorageError { message: String },
}

impl From<StoreError> for StorageError {
    fn from(error: StoreError) -> Self {
        tracing::error!(?error, "storage failed");
        Self::StorageError {
            message: error.to_string(),
        }
    }
}

#[tauri::command]
pub(crate) async fn storage_get(
    store: State<'_, AppStore>,
    key: String,
) -> Result<Option<String>, StorageError> {
    Ok(store.get(&key).await?)
}

#[tauri::command]
pub(crate) async fn storage_set(
    store: State<'_, AppStore>,
    key: String,
    value: String,
) -> Result<(), StorageError> {
    Ok(store.set(&key, &value).await?)
}

#[tauri::command]
pub(crate) async fn storage_remove(
    store: State<'_, AppStore>,
    key: String,
) -> Result<(), StorageError> {
    Ok(store.remove(&key).await?)
}

#[tauri::command]
pub(crate) async fn storage_clear(store: State<'_, AppStore>) -> Result<(), StorageError> {
    Ok(store.clear().await?)
}

#[tauri::command]
pub(crate) async fn storage_keys(store: State<'_, AppStore>) -> Result<Vec<String>, StorageError> {
    Ok(store.keys().await?)
}
