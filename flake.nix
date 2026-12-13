# SPDX-License-Identifier: MIT
# `nix develop` for the unkernel build environment. The shell itself is
# shell.nix, so `nix-shell` and `nix develop` give the same one; this file
# only pins nixpkgs (flake.lock), to the release the host runs (26.05, which
# has Zig 0.16 and LLVM 22), so a build does not move with the channel.
{
  description = "unkernel (classroom fork): dev shell for the kernel, the images and the page";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";

  outputs =
    { self, nixpkgs }:
    let
      # The kernel builds on Linux x86-64 and arm64 (README.md, Building).
      systems = [
        "x86_64-linux"
        "aarch64-linux"
      ];
      forAll = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAll (pkgs: {
        default = import ./shell.nix { inherit pkgs; };
      });
    };
}
