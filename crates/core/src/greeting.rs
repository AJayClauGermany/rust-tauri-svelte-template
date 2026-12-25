//! Example feature: replace it with your own.

use std::str::FromStr;

use serde::{Deserialize, Serialize};

/// Longest accepted name, in characters.
pub const MAX_NAME_LENGTH: u32 = 50;

/// A name that can be greeted: not blank, not too long and without surrounding whitespace.
///
/// Parsing is the only way to get one, so code that takes a `Name` has nothing left to check.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Name(String);

impl FromStr for Name {
    type Err = GreetError;

    fn from_str(name: &str) -> Result<Self, Self::Err> {
        let name = name.trim();
        if name.is_empty() {
            return Err(GreetError::EmptyName);
        }
        if u32::try_from(name.chars().count()).map_or(true, |length| length > MAX_NAME_LENGTH) {
            return Err(GreetError::NameTooLong {
                max: MAX_NAME_LENGTH,
            });
        }
        Ok(Self(name.to_owned()))
    }
}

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

/// Greets someone by name.
///
/// # Examples
///
/// ```
/// let greeting = app_core::greet(&"Ada".parse()?);
/// assert_eq!(greeting.message, "Hello, Ada!");
/// # Ok::<(), app_core::GreetError>(())
/// ```
#[must_use]
#[tracing::instrument]
pub fn greet(Name(name): &Name) -> Greeting {
    tracing::debug!("creating greeting");
    Greeting {
        message: format!("Hello, {name}!"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    // These try every character that exists, which makes them proofs. See GEN-006.

    #[test]
    fn ignores_surrounding_whitespace_and_nothing_else() {
        for character in char::MIN..=char::MAX {
            let name = format!("{character}Ada{character}").parse::<Name>();
            let is_ignored = name == "Ada".parse();
            assert_eq!(is_ignored, character.is_whitespace(), "{character:?}");
        }
    }

    #[test]
    fn rejects_blank_names_and_no_others() {
        for character in char::MIN..=char::MAX {
            let is_blank = String::from(character).parse::<Name>() == Err(GreetError::EmptyName);
            assert_eq!(is_blank, character.is_whitespace(), "{character:?}");
        }
    }

    #[test]
    fn counts_characters_rather_than_bytes() {
        assert!("é".repeat(50).parse::<Name>().is_ok());
        assert_eq!(
            "é".repeat(51).parse::<Name>(),
            Err(GreetError::NameTooLong { max: 50 })
        );
    }
}
