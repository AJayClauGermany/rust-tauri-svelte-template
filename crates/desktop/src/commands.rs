//! Commands callable from the frontend. Keep them to one line that delegates to `app-core`.

use app_core::About;
use app_core::{GreetError, Greeting}; // #example

#[tauri::command]
pub(crate) fn about() -> About {
    app_core::about()
}

// #region example
#[tauri::command]
pub(crate) fn greet(name: &str) -> Result<Greeting, GreetError> {
    Ok(app_core::greet(&name.parse()?))
}
// #endregion example
