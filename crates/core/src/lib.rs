//! Application logic, independent of how it is delivered.
//!
//! Put behaviour here and keep the crates that expose it (`app-cli`, `app-desktop`) thin.

mod greeting;

pub use greeting::{GreetError, Greeting, MAX_NAME_LENGTH, Name, greet};
