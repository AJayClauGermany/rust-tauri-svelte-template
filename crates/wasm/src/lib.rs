//! `app-core` for the browser. Keep functions to one line that delegates to `app-core`.

#![expect(
    clippy::missing_errors_doc,
    reason = "the error of every function here only means that converting the result failed"
)]

pub mod outcome;

use app_core::About;
use app_core::{GreetError, Greeting}; // #example
use tsify::{Ts, Tsify as _};
use wasm_bindgen::{JsError, prelude::wasm_bindgen};

/// See `app_core::about`.
#[wasm_bindgen]
pub fn about() -> Result<Ts<About>, JsError> {
    Ok(app_core::about().into_ts()?)
}

// #region example
outcomes! {
    /// What `greet` returns.
    GreetOutcome = Result<Greeting, GreetError>;
}

/// See `app_core::greet`.
#[wasm_bindgen]
pub fn greet(name: &str) -> Result<Ts<GreetOutcome>, JsError> {
    Ok(GreetOutcome::from(name.parse().map(|name| app_core::greet(&name))).into_ts()?)
}
// #endregion example

/// Runs once, when the module loads. Panics and logs go to the browser's console.
#[wasm_bindgen(start)]
fn start() {
    console_error_panic_hook::set_once();
    wasm_tracing::set_as_global_default();
}
