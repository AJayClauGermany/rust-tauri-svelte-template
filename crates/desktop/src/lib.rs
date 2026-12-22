//! Tauri shell around `app-core`: windows, IPC and nothing else.

mod commands;

use std::path::{Path, PathBuf};

use specta_typescript::Typescript;
use tauri_specta::{Builder, ErrorHandlingMode, collect_commands};
use tracing_subscriber::EnvFilter;

/// Every command the frontend can call. Register new ones here.
fn ipc() -> Builder<tauri::Wry> {
    Builder::new()
        .error_handling(ErrorHandlingMode::Result)
        .commands(collect_commands![commands::greet])
}

/// The generated TypeScript client, checked in at `web/src/lib/backend/bindings.ts`.
#[must_use]
pub fn bindings_path() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../web/src/lib/backend/bindings.ts")
}

/// Writes the TypeScript client for all commands to `path`.
///
/// # Errors
///
/// Returns an error if a command uses a type that has no TypeScript equivalent or if writing fails.
pub fn export_bindings(path: &Path) -> Result<(), specta_typescript::Error> {
    ipc().export(Typescript::default(), path)
}

/// Runs the app until its last window closes.
///
/// # Errors
///
/// Returns an error if Tauri fails to start.
pub fn run() -> tauri::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env())
        .init();

    tauri::Builder::default()
        .invoke_handler(ipc().invoke_handler())
        .run(tauri::generate_context!())
}
