//! Command-line interface to `app-core`, with an optional terminal interface.

#[cfg(feature = "tui")]
mod tui;

use std::io::{self, IsTerminal as _, Write as _};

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
    /// Open the terminal interface.
    #[cfg(feature = "tui")]
    Tui,
}

impl Command {
    const fn fills_screen(&self) -> bool {
        match self {
            Self::Greet { .. } => false,
            #[cfg(feature = "tui")]
            Self::Tui => true,
        }
    }
}

fn main() -> anyhow::Result<()> {
    let Cli { command } = Cli::parse();

    // Logs go to stderr so stdout stays usable in pipes. Enable them with e.g. `RUST_LOG=debug`.
    // They would garble the terminal interface, which only logs if stderr goes elsewhere: `2>log`.
    if !(command.fills_screen() && io::stderr().is_terminal()) {
        tracing_subscriber::fmt()
            .with_env_filter(EnvFilter::from_default_env())
            .with_writer(io::stderr)
            .init();
    }

    match command {
        Command::Greet { name } => {
            let greeting = app_core::greet(&name)?;
            writeln!(io::stdout(), "{}", greeting.message)?;
        }
        #[cfg(feature = "tui")]
        Command::Tui => tui::run()?,
    }
    Ok(())
}
