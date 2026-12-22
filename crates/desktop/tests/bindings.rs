//! Keeps the checked-in TypeScript client in sync with the Rust commands.

#[cfg(test)]
mod tests {
    use std::{env, fs, path::Path};

    #[test]
    fn bindings_are_up_to_date() {
        let checked_in = app_desktop::bindings_path();
        if env::var_os("UPDATE_BINDINGS").is_some() {
            app_desktop::export_bindings(&checked_in).unwrap();
        }

        let generated = Path::new(env!("CARGO_TARGET_TMPDIR")).join("bindings.ts");
        app_desktop::export_bindings(&generated).unwrap();

        // Git may check out the file with CRLF line endings on Windows.
        let read = |path| {
            fs::read_to_string(path)
                .unwrap_or_default()
                .replace("\r\n", "\n")
        };
        assert!(
            read(&checked_in) == read(&generated),
            "bindings.ts is stale; run `pnpm bindings`"
        );
    }
}
