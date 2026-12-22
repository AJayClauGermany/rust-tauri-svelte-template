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
    fn greets() {
        let output = app(&["greet", "Ada"]);
        assert!(output.status.success());
        assert_eq!(output.stdout, b"Hello, Ada!\n");
    }

    #[test]
    fn reports_errors_on_stderr() {
        let output = app(&["greet", ""]);
        assert!(!output.status.success());
        assert_eq!(output.stdout, b"");
        assert!(String::from_utf8_lossy(&output.stderr).contains("name must not be empty"));
    }
}
