//! Example feature: replace it with your own.

use serde::{Deserialize, Serialize};

/// Longest accepted name, in characters.
pub const MAX_NAME_LENGTH: u32 = 50;

/// A greeting for one person.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
pub struct Greeting {
    /// Text to show to the user.
    pub message: String,
}

/// Why a greeting could not be created.
///
/// Serialised with a `_tag` field so the frontend can use it as an Effect error unchanged.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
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

    #[derive(Deserialize)]
    struct Case {
        name: String,
        greeting: Option<Greeting>,
        error: Option<GreetError>,
    }

    /// The web version of `greet` has to pass the same cases.
    #[test]
    fn fulfils_the_contract() {
        let cases: Vec<Case> =
            serde_json::from_str(include_str!("../../../contracts/greet.json")).unwrap();
        for case in cases {
            let result = greet(&case.name);
            assert_eq!(result.clone().ok(), case.greeting, "{:?}", case.name);
            assert_eq!(result.err(), case.error, "{:?}", case.name);
        }
    }
}
