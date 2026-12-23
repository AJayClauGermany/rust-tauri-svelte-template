//! Environment variables from `.env.schema`, as a Rust type.
//!
//! `load` only works under `varlock run`, which `mask cli` and `mask dev desktop` use. Apps that you
//! give to others run without it, so this is for servers and tools.

#[rustfmt::skip]
mod generated;

pub use generated::{Env, SENSITIVE_KEYS, load};
