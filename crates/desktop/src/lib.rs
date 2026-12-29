//! Tauri shell around `app-core`: windows, IPC and nothing else.

#[cfg(all(feature = "inspect", not(debug_assertions)))]
compile_error!(
    "`inspect` lets every program on the computer control the app, so do not release it"
);

mod commands;
mod storage;

use std::path::{Path, PathBuf};

use specta_typescript::Typescript;
use tauri::Manager as _;
use tauri_specta::{Builder, ErrorHandlingMode, collect_commands};
use tracing_subscriber::{EnvFilter, filter::LevelFilter, fmt::format::FmtSpan};

/// Every command the frontend can call. Register new ones here.
#[expect(
    clippy::items_after_statements,
    reason = "`#[tauri::command]` generates them to time async commands"
)]
fn ipc() -> Builder<tauri::Wry> {
    Builder::new()
        .error_handling(ErrorHandlingMode::Result)
        .commands(collect_commands![
            commands::about,
            commands::greet, // #example
            storage::storage_get,
            storage::storage_set,
            storage::storage_remove,
            storage::storage_clear,
            storage::storage_keys,
        ])
}

/// The generated TypeScript client, checked in at `web/src/lib/platform/tauri/bindings.ts`.
#[must_use]
pub fn bindings_path() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../web/src/lib/platform/tauri/bindings.ts")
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
    // Shows warnings, such as SQL that takes over a second. With `RUST_LOG=tauri::ipc=trace`, also
    // shows how long each command took.
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::builder()
                .with_default_directive(LevelFilter::WARN.into())
                .from_env_lossy(),
        )
        .with_span_events(FmtSpan::CLOSE)
        .init();

    let builder = tauri::Builder::default();
    // It has no password, so other computers must not reach it, which they could by default.
    #[cfg(feature = "inspect")]
    let builder = builder.plugin(
        tauri_plugin_mcp_bridge::Builder::new()
            .bind_address("127.0.0.1")
            .build(),
    );

    builder
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            // Lets a development build call servers on this machine, which a release may not.
            #[cfg(debug_assertions)]
            app.add_capability(include_str!("../capability-dev.json"))?;
            #[cfg(feature = "inspect")]
            app.add_capability(include_str!("../capability-inspect.json"))?;

            app.manage(storage::open(app.handle())?);
            Ok(())
        })
        .invoke_handler(ipc().invoke_handler())
        .run(tauri::generate_context!())
}
