//! Commands callable from the frontend. Keep them to one line that delegates to `app-core`.

use app_core::{GreetError, Greeting};

#[tauri::command]
pub(crate) fn greet(name: &str) -> Result<Greeting, GreetError> {
    app_core::greet(name)
}
