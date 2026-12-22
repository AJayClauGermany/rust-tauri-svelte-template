//! Persistent key-value storage.
//!
//! [`JsonStore`] keeps everything in one readable file and is the default. `SqliteStore`, behind
//! the `sqlite` feature, suits larger data and is the place to start if you need real tables.

mod error;
mod json;
#[cfg(feature = "sqlite")]
mod sqlite;

pub use error::StoreError;
pub use json::JsonStore;
#[cfg(feature = "sqlite")]
pub use sqlite::SqliteStore;

/// A persistent map from strings to strings.
pub trait Store: Send + Sync {
    /// Returns the value stored under `key`.
    fn get(&self, key: &str) -> impl Future<Output = Result<Option<String>, StoreError>> + Send;

    /// Stores `value` under `key`, replacing any earlier value.
    fn set(&self, key: &str, value: &str) -> impl Future<Output = Result<(), StoreError>> + Send;

    /// Removes `key`. Does nothing if it is absent.
    fn remove(&self, key: &str) -> impl Future<Output = Result<(), StoreError>> + Send;

    /// Removes everything.
    fn clear(&self) -> impl Future<Output = Result<(), StoreError>> + Send;

    /// Returns all keys in ascending order.
    fn keys(&self) -> impl Future<Output = Result<Vec<String>, StoreError>> + Send;
}

/// The behaviour every [`Store`] must have. Each implementation runs all of it.
#[cfg(test)]
mod contract {
    use super::{Store, StoreError};

    pub(crate) async fn check<S: Store>(
        open: impl AsyncFn() -> Result<S, StoreError>,
    ) -> Result<(), StoreError> {
        let store = open().await?;
        assert_eq!(store.get("a").await?, None);
        store.remove("a").await?;

        store.set("b", "1").await?;
        store.set("a", "ünï\n\"quoted\"").await?;
        store.set("b", "2").await?;
        assert_eq!(store.get("a").await?.as_deref(), Some("ünï\n\"quoted\""));
        assert_eq!(store.get("b").await?.as_deref(), Some("2"));
        assert_eq!(store.keys().await?, ["a", "b"]);

        store.remove("a").await?;
        assert_eq!(store.get("a").await?, None);

        drop(store);
        let reopened = open().await?;
        assert_eq!(reopened.keys().await?, ["b"]);
        reopened.clear().await?;
        assert_eq!(reopened.keys().await?, Vec::<String>::new());
        Ok(())
    }
}
