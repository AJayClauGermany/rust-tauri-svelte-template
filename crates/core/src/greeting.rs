//! Example feature: replace it with your own.

use serde::{Deserialize, Serialize};

/// Longest accepted name, in characters.
pub const MAX_NAME_LENGTH: u32 = 50;

/// A greeting for one person.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[cfg_attr(feature = "wasm", derive(tsify::Tsify))]
pub struct Greeting {
    /// Text to show to the user.
    pub message: String,
}

/// Why a greeting could not be created.
///
/// Serialised with a `_tag` field so the frontend can use it as an Effect error unchanged.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[cfg_attr(feature = "wasm", derive(tsify::Tsify))]
#[serde(tag = "_tag")]
pub enum GreetError {
    /// The name was empty or only whitespace.
    #[error("name must not be empty")]
    EmptyName,
    /// The name was longer than allowed.
    #[error("name must be at most {max} characters")]
    NameTooLong {
        /// Longest accepted name, in characters.
        max: u32,
    },
}

/// Greets someone by name, ignoring surrounding whitespace.
///
/// # Errors
///
/// Returns an error if the name is blank or longer than [`MAX_NAME_LENGTH`].
///
/// # Examples
///
/// ```
/// let greeting = app_core::greet("Ada")?;
/// assert_eq!(greeting.message, "Hello, Ada!");
/// # Ok::<(), app_core::GreetError>(())
/// ```
#[tracing::instrument]
pub fn greet(name: &str) -> Result<Greeting, GreetError> {
    let name = name.trim();
    if name.is_empty() {
        return Err(GreetError::EmptyName);
    }
    if u32::try_from(name.chars().count()).map_or(true, |length| length > MAX_NAME_LENGTH) {
        return Err(GreetError::NameTooLong {
            max: MAX_NAME_LENGTH,
        });
    }
    tracing::debug!("creating greeting");
    Ok(Greeting {
        message: format!("Hello, {name}!"),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ignores_surrounding_whitespace() {
        assert_eq!(greet("  Ada ").unwrap().message, "Hello, Ada!");
    }

    #[test]
    fn rejects_blank_names() {
        assert_eq!(greet(" \t"), Err(GreetError::EmptyName));
    }

    #[test]
    fn counts_characters_rather_than_bytes() {
        assert!(greet(&"é".repeat(50)).is_ok());
        assert_eq!(
            greet(&"é".repeat(51)),
            Err(GreetError::NameTooLong { max: 50 })
        );
    }
}
