//! Runs the real binary.

#[cfg(test)]
mod tests {
    use std::process::{Command, Output};

    fn app(args: &[&str]) -> Output {
        Command::new(env!("CARGO_BIN_EXE_app"))
            .args(args)
            .output()
            .unwrap()
    }

    #[test]
    fn says_its_version() {
        let output = app(&["about"]);
        assert!(output.status.success());
        assert_eq!(
            output.stdout,
            concat!(env!("CARGO_PKG_VERSION"), "\n").as_bytes()
        );
    }

    #[test]
    fn reports_errors_on_stderr() {
        let output = app(&["unknown"]);
        assert!(!output.status.success());
        assert_eq!(output.stdout, b"");
        assert!(String::from_utf8_lossy(&output.stderr).contains("unrecognized subcommand"));
    }

    // #region example
    #[test]
    fn greets() {
        let output = app(&["greet", "Ada"]);
        assert!(output.status.success());
        assert_eq!(output.stdout, b"Hello, Ada!\n");
    }

    #[test]
    fn explains_rejected_names() {
        let output = app(&["greet", ""]);
        assert!(!output.status.success());
        assert_eq!(output.stdout, b"");
        assert!(String::from_utf8_lossy(&output.stderr).contains("name must not be empty"));
    }

    #[cfg(feature = "tui")]
    #[test]
    fn refuses_to_draw_into_a_pipe() {
        let output = app(&["tui"]);
        assert!(!output.status.success());
        assert_eq!(output.stdout, b"");
        assert!(String::from_utf8_lossy(&output.stderr).contains("needs a terminal"));
    }
    // #endregion example
}
