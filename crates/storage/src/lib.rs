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
    use std::{collections::BTreeMap, path::PathBuf};

    use proptest::{
        collection::vec,
        prelude::*,
        test_runner::{Config, TestRunner},
    };

    use super::{Store, StoreError};

    #[derive(Debug, Clone)]
    enum Step {
        Set(String, String),
        Remove(String),
        Clear,
        Reopen,
    }

    /// Any text, including quotes, line breaks and `\0`, which `any::<String>()` leaves out.
    fn text() -> impl Strategy<Value = String> {
        vec(any::<char>(), 0..8).prop_map(String::from_iter)
    }

    /// Mostly keys that are easily confused, so that steps often concern the same one.
    fn key() -> impl Strategy<Value = String> {
        prop_oneof![4 => "[aA ]{0,2}", 1 => text()]
    }

    fn step() -> impl Strategy<Value = Step> {
        prop_oneof![
            6 => (key(), text()).prop_map(|(key, value)| Step::Set(key, value)),
            3 => key().prop_map(Step::Remove),
            1 => Just(Step::Clear),
            3 => Just(Step::Reopen),
        ]
    }

    /// Does the same to a store and to a map, and expects the same content after each step.
    async fn compare_with_map<S: Store>(
        steps: Vec<Step>,
        open: impl AsyncFn() -> Result<S, StoreError>,
    ) -> Result<(), StoreError> {
        let mut store = open().await?;
        let mut map = BTreeMap::new();
        for step in steps {
            match step {
                Step::Set(key, value) => {
                    store.set(&key, &value).await?;
                    map.insert(key, value);
                }
                Step::Remove(key) => {
                    store.remove(&key).await?;
                    map.remove(&key);
                    assert_eq!(store.get(&key).await?, None);
                }
                Step::Clear => {
                    store.clear().await?;
                    map.clear();
                }
                Step::Reopen => {
                    drop(store);
                    store = open().await?;
                }
            }
            assert!(store.keys().await?.iter().eq(map.keys()));
            for (key, value) in &map {
                assert_eq!(store.get(key).await?.as_ref(), Some(value));
            }
        }
        Ok(())
    }

    /// Tries random steps, each time with a new file in a folder that does not exist yet.
    pub(crate) fn check<S: Store>(open: impl AsyncFn(PathBuf) -> Result<S, StoreError>) {
        let runtime = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();
        // Fewer than the default of 256, because each one writes to the disk.
        let config = Config {
            source_file: Some(file!()),
            ..Config::with_cases(50)
        };
        TestRunner::new(config)
            .run(&vec(step(), 1..20), |steps| {
                let directory = tempfile::tempdir()?;
                let path = directory.path().join("nested/storage");
                runtime
                    .block_on(compare_with_map(steps, async || open(path.clone()).await))
                    .map_err(|error| TestCaseError::fail(format!("{error:?}")))
            })
            .unwrap();
    }
}
