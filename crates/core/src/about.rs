//! What the app says about itself.

use serde::{Deserialize, Serialize};

/// What the app says about itself.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[cfg_attr(feature = "wasm", derive(tsify::Tsify))]
pub struct About {
    /// The version, such as "0.1.0".
    pub version: String,
}

/// Says which version of the app this is.
#[must_use]
#[tracing::instrument]
pub fn about() -> About {
    About {
        version: env!("CARGO_PKG_VERSION").to_owned(),
    }
}
