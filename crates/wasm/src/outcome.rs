//! Results in a form that TypeScript knows the exact type of.

use serde::Serialize;
use tsify::Tsify;

/// A `Result`, looking the same as one from a Tauri command.
#[derive(Debug, Serialize, Tsify)]
#[serde(tag = "status", rename_all = "lowercase")]
pub enum Outcome<T, E> {
    /// It worked.
    Ok {
        /// The result.
        data: T,
    },
    /// It did not work.
    Error {
        /// The reason.
        error: E,
    },
}

impl<T, E> From<Result<T, E>> for Outcome<T, E> {
    fn from(result: Result<T, E>) -> Self {
        match result {
            Ok(data) => Self::Ok { data },
            Err(error) => Self::Error { error },
        }
    }
}

/// Names the result of each function, because wasm-bindgen drops type arguments: it would declare
/// a function that returns `Outcome<Greeting, GreetError>` as returning `Outcome`. For example:
///
/// ```ignore
/// outcomes! {
///     /// What `greet` returns.
///     GreetOutcome = Result<Greeting, GreetError>;
/// }
/// ```
#[macro_export]
macro_rules! outcomes {
    ($($(#[$attribute:meta])* $name:ident = Result<$ok:ty, $error:ty>;)*) => {$(
        $(#[$attribute])*
        #[derive(Debug, serde::Serialize, tsify::Tsify)]
        pub struct $name($crate::outcome::Outcome<$ok, $error>);

        impl From<Result<$ok, $error>> for $name {
            fn from(result: Result<$ok, $error>) -> Self {
                Self(result.into())
            }
        }
    )*};
}
