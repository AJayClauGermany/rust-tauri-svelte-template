/// Why storage could not be read or written.
#[derive(Debug, thiserror::Error)]
#[non_exhaustive]
pub enum StoreError {
    /// The file could not be read or written.
    #[error("could not access the storage file")]
    Io(#[from] std::io::Error),
    /// The file is not a JSON object with string values.
    #[error("the storage file is not valid")]
    Json(#[from] serde_json::Error),
    /// The database reported an error.
    #[cfg(feature = "sqlite")]
    #[error("the storage database failed")]
    Sqlite(#[from] sqlx::Error),
    /// The database schema could not be updated.
    #[cfg(feature = "sqlite")]
    #[error("the storage database could not be migrated")]
    Migration(#[from] sqlx::migrate::MigrateError),
}
