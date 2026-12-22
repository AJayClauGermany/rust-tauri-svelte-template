//! Command-line interface to `app-core`.

use std::io::{self, Write as _};

use clap::{Parser, Subcommand};
use tracing_subscriber::EnvFilter;

/// Command-line arguments.
#[derive(Debug, Parser)]
#[command(version, about)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Debug, Subcommand)]
enum Command {
    /// Greet someone by name.
    Greet {
        /// Who to greet.
        name: String,
    },
}

fn main() -> anyhow::Result<()> {
    // Logs go to stderr so stdout stays usable in pipes. Enable them with e.g. `RUST_LOG=debug`.
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env())
        .with_writer(io::stderr)
        .init();

    match Cli::parse().command {
        Command::Greet { name } => {
            let greeting = app_core::greet(&name)?;
            writeln!(io::stdout(), "{}", greeting.message)?;
        }
    }
    Ok(())
}
