# The nixpkgs that `pins.json` names. With `nix-shell -I nixpkgs=nix`, the shell also runs in its Bash.
import (fetchTarball (builtins.fromJSON (builtins.readFile ./pins.json)).nixpkgs)
