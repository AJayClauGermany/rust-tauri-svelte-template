//! Builds this crate into the package at `web/src/lib/platform/web/wasm`. Run it with `cargo wasm`.
//!
//! Uses wasm-bindgen as a library, so there is no tool to install and no version to keep in step.

use std::{
    env, fs,
    path::Path,
    process::{self, Command},
};

use anyhow::{Context as _, ensure};
use wasm_bindgen_cli_support::Bindgen;

const TARGET: &str = "wasm32-unknown-unknown";
const PROFILE: &str = "wasm";

fn main() -> anyhow::Result<()> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let cargo = env::var_os("CARGO").unwrap_or_else(|| "cargo".into());
    let target_dir =
        env::var_os("CARGO_TARGET_DIR").map_or_else(|| root.join("target"), Into::into);

    let status = Command::new(cargo)
        .current_dir(&root)
        .args(["build", "--quiet", "--package", "app-wasm", "--lib"])
        .args(["--target", TARGET, "--profile", PROFILE, "--target-dir"])
        .arg(&target_dir)
        .status()
        .context("could not run cargo")?;
    ensure!(status.success(), "app-wasm does not compile for {TARGET}");

    let generated = tempfile::tempdir()?;
    Bindgen::new()
        .input_path(target_dir.join(TARGET).join(PROFILE).join("app_wasm.wasm"))
        .web(true)?
        .typescript(true)
        .remove_name_section(true)
        .omit_default_module_path(true)
        .generate(generated.path())?;

    let package = root.join("web/src/lib/platform/web/wasm");
    fs::create_dir_all(&package)?;
    for entry in fs::read_dir(generated.path())? {
        let entry = entry?;
        replace(&entry.path(), &package.join(entry.file_name()))?;
    }
    Ok(())
}

/// Leaves identical files alone, so the frontend only reloads for real changes, and never exposes
/// a half-written file.
fn replace(source: &Path, destination: &Path) -> anyhow::Result<()> {
    let content = fs::read(source)?;
    if fs::read(destination).is_ok_and(|current| current == content) {
        return Ok(());
    }
    let temporary = destination.with_added_extension(format!("{}.tmp", process::id()));
    fs::write(&temporary, content)?;
    fs::rename(&temporary, destination)?;
    Ok(())
}
