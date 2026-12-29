# Optional: the tools from `mise.toml` for people who use Nix, on macOS and Linux. Nobody else needs this
# file. `nix-shell` starts it, and docs/nix.md explains it.
#
# Not a flake, because Nix cannot open repositories with SHA-256 commits, like this one, before 2.37.
let
  pins = builtins.fromJSON (builtins.readFile ./nix/pins.json);
in
{
  pkgs ? import (fetchTarball pins.nixpkgs) { },
}:
let
  inherit (pkgs) lib;
  inherit (pkgs.stdenv.hostPlatform) isLinux;

  mise = lib.importTOML ./mise.toml;
  # What `mask eject` left.
  hasRust = lib.pathExists ./Cargo.toml;
  hasWeb = lib.pathExists ./package.json;
  hasDesktop = lib.pathExists ./crates/desktop;

  nodeVersion = if hasWeb then lib.trim (lib.readFile ./.node-version) else mise.tools.node;
  node = pkgs."nodejs_${lib.versions.major nodeVersion}";

  # Not in nixpkgs. In the store, agents in the sandbox cannot replace it.
  varlock = pkgs.stdenvNoCC.mkDerivation {
    pname = "varlock";
    inherit (pins.varlock) version;
    src = pkgs.fetchurl {
      url = "https://registry.npmjs.org/varlock/-/varlock-${pins.varlock.version}.tgz";
      inherit (pins.varlock) sha256;
    };
    nativeBuildInputs = [ pkgs.makeWrapper ];
    installPhase = ''
      mkdir -p $out/lib
      cp -r . $out/lib/varlock
      makeWrapper ${lib.getExe node} $out/bin/varlock --add-flags $out/lib/varlock/bin/cli.js
    '';
  };

  # What is left to set up once the tools are there. On Linux, the browser is there too.
  setup = lib.filter (command: !(isLinux && lib.hasInfix "playwright install" command)) (
    mise.tasks.bootstrap.run or [ ]
  );

  # `maskfile.md` calls mise to set up, and for tools that few people need. Those are here already.
  miseReplacement = pkgs.writeShellScriptBin "mise" ''
    set -euo pipefail
    case "''${1:-} ''${2:-}" in
      "bootstrap ")
        ${lib.concatStringsSep "\n    " ([ ":" ] ++ setup)}
        ;;
      "exec cargo:sqlx-cli"* | "exec cargo:cargo-mutants"*)
        shift 3
        exec "$@"
        ;;
      *)
        echo "error: the Nix shell replaces mise, and has nothing for: mise $*" >&2
        exit 1
        ;;
    esac
  '';

  # The program that each entry of `mise.toml` installs, such as `github:fencesandbox/fence`. Whatever
  # someone adds there is here too, if nixpkgs has it.
  programs = lib.mapAttrs' (
    name: value:
    lib.nameValuePair (baseNameOf (lib.last (lib.splitString ":" name))) { inherit name value; }
  ) mise.tools;
  toolFor =
    program:
    { name, value }:
    if program == "varlock" then
      varlock
    else if program == "node" then
      node
    # Only after `mask eject rust`. Otherwise, pnpm installs these.
    else if lib.hasPrefix "npm:" name then
      pkgs.writeShellScriptBin program ''
        exec ${node}/bin/npx --yes ${lib.removePrefix "npm:" name}@${value.version or value} "$@"
      ''
    else
      pkgs.${program} or null;
  tools = lib.mapAttrs toolFor programs;
  missing = lib.attrNames (lib.filterAttrs (_: tool: tool == null) tools);
in
pkgs.mkShell {
  packages =
    lib.filter (tool: tool != null) (lib.attrValues tools)
    ++ [ miseReplacement ]
    ++ lib.optionals hasWeb [
      node
      pkgs.pnpm
    ]
    ++ lib.optionals hasRust [
      # Follows `rust-toolchain.toml` by itself, so a new version of Rust needs no change here.
      pkgs.rustup
      # What `maskfile.md` gets from mise when it is needed.
      pkgs.cargo-mutants
      pkgs.sqlx-cli
    ]
    ++ lib.optionals isLinux [
      pkgs.bubblewrap
      pkgs.socat
    ]
    ++ lib.optionals (isLinux && hasDesktop) [
      pkgs.pkg-config
      pkgs.xvfb-run
    ];

  buildInputs = lib.optionals (isLinux && hasDesktop) [
    pkgs.gsettings-desktop-schemas
    pkgs.librsvg
    pkgs.webkitgtk_4_1
    pkgs.xdotool
  ];

  env =
    mise.env
    # Playwright's own browser needs libraries from places that NixOS does not have.
    // lib.optionalAttrs (isLinux && hasWeb) {
      PLAYWRIGHT_BROWSERS_PATH = pkgs.linkFarm "browsers" { chromium = lib.getExe pkgs.chromium; };
    }
    // lib.optionalAttrs (isLinux && hasDesktop) {
      # Opened while the app runs, instead of linked: icons in the tray, and HTTPS in WebKit.
      LD_LIBRARY_PATH = lib.makeLibraryPath [ pkgs.libayatana-appindicator ];
      GIO_EXTRA_MODULES = "${pkgs.glib-networking}/lib/gio/modules";
      # For `mask e2e desktop`.
      WEBKIT_DRIVER = "${pkgs.webkitgtk_4_1}/bin/WebKitWebDriver";
    };

  shellHook = ''
    # Without these, GTK ends the app when it opens a dialog for files.
    export XDG_DATA_DIRS="''${GSETTINGS_SCHEMAS_PATH:+$GSETTINGS_SCHEMAS_PATH:}''${XDG_DATA_DIRS:-/usr/local/share:/usr/share}"
  ''
  + lib.optionalString (missing != [ ]) ''
    echo "nixpkgs does not have these tools from mise.toml: ${toString missing}" >&2
  ''
  + lib.optionalString (pins.varlock.version != mise.tools."github:dmno-dev/varlock".version) ''
    echo "mise.toml has a newer varlock. To get it, run: nix/update.sh" >&2
  ''
  + lib.optionalString (isLinux && hasRust) ''
    # Only a toolchain that Nix's rustup installs links programs so that they find their libraries. Not in
    # `~/.local/share`, where agents in the sandbox could change it.
    export RUSTUP_HOME="$HOME/.rustup-nix"
  ''
  + lib.optionalString isLinux ''
    if [[ -e /etc/NIXOS && -z "''${NIX_LD:-}" ]]; then
      echo "\`mask check\` needs this in your NixOS configuration: programs.nix-ld.enable = true;" >&2
      # The exact version from `package.json` is a download that could not start.
      export pnpm_config_pm_on_fail=ignore
    fi
  '';
}
