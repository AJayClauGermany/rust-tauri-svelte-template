//! Command-line interface to `app-core`.

#[cfg(feature = "tui")] // #example
mod tui; // #example

use std::io::IsTerminal as _; // #example
use std::io::{self, Write as _};

use clap::{Parser, Subcommand};
use tracing_subscriber::{EnvFilter, filter::LevelFilter, fmt::format::FmtSpan};

/// Command-line arguments.
#[derive(Debug, Parser)]
#[command(version, about)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Debug, Subcommand)]
enum Command {
    /// Say which version this is.
    About,
    // #region example
    /// Greet someone by name.
    Greet {
        /// Who to greet.
        name: app_core::Name,
    },
    /// Open the terminal interface.
    #[cfg(feature = "tui")]
    Tui,
    // #endregion example
}

fn main() -> anyhow::Result<()> {
    let Cli { command } = Cli::parse();

    // #region example
    // Logs would garble the terminal interface, so it only logs if stderr goes elsewhere: `2>log`.
    #[cfg(feature = "tui")]
    if matches!(command, Command::Tui) && io::stderr().is_terminal() {
        return tui::run();
    }
    // #endregion example

    // Logs go to stderr so stdout stays usable in pipes. `RUST_LOG=debug` shows more than warnings,
    // including how long each `#[tracing::instrument]` function took.
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::builder()
                .with_default_directive(LevelFilter::WARN.into())
                .from_env_lossy(),
        )
        .with_span_events(FmtSpan::CLOSE)
        .with_writer(io::stderr)
        .init();

    match command {
        Command::About => writeln!(io::stdout(), "{}", app_core::about().version)?,
        // #region example
        Command::Greet { name } => {
            let greeting = app_core::greet(&name);
            writeln!(io::stdout(), "{}", greeting.message)?;
        }
        #[cfg(feature = "tui")]
        Command::Tui => tui::run()?,
        // #endregion example
    }
    Ok(())
}
