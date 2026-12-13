# SPDX-License-Identifier: MIT
# The build environment for unkernel (this fork): everything ./setup.sh
# checks for, on a Nix host. Use it with
#
#   nix-shell                    # this file, from the host's nixpkgs
#   nix develop                  # the same through flake.nix
#   nix-shell --run './setup.sh'  # check, then build everything (about 12 min)
#
# Not provided here, because they are big and only some work needs them:
# qemu-aarch64 (zig build test compares the A64 guests with it) and chromium
# (web/test/), and cargo with a wasm32 target (guest Vulkan's SPIR-V
# translator) — `nix shell nixpkgs#qemu nixpkgs#chromium` on top of this
# shell covers the first two; CHROME= and QEMU_AARCH64= take their paths.
#
# Two NixOS quirks this shell smooths over:
# - nixpkgs' gcc, clang and clang++ are wrapper scripts, not ELF binaries,
#   and setup.sh's checks (real_bin) want real executables so that a host's
#   auto-installing shim is never run. This fork's setup.sh accepts a `#!`
#   wrapper for those three: Nix's wrappers are the compiler's own, and they
#   do what the ELF binaries do.
# - /run/current-system/sw/bin/gzip is a NixOS wrapper script: pkgs.gzip's
#   store path holds the real ELF binary, and it comes first on PATH here.
{ pkgs ? import <nixpkgs> { } }:

let
  # One LLVM for everything: the patched wasm-ld (kernel/build.sh toolchain)
  # and the kernel are built with the same release (vendor/src/llvm22 is
  # llvmorg-22.1.8), so clang, ld.lld and the llvm-* tools are that one's.
  llvm = pkgs.llvmPackages_22;
  llvmBin = pkgs.lib.makeBinPath [ llvm.clang llvm.llvm llvm.lld ];
  # NixOS's gzip is a wrapper script (it adds GZIP_NO_TIMESTAMPS) and
  # setup.sh's checks want a real ELF binary; the real one is next to it
  # (bin/.gzip-wrapped where that is how the package is wrapped). bin/gzip
  # also dispatches on argv[0], so gunzip and zcat are links to it.
  gzipReal = pkgs.runCommandLocal "gzip-real-${pkgs.gzip.version}" { } ''
    mkdir -p $out/bin
    bin=${pkgs.gzip}/bin/gzip
    if [ -e ${pkgs.gzip}/bin/.gzip-wrapped ]; then bin=${pkgs.gzip}/bin/.gzip-wrapped; fi
    cp -L "$bin" $out/bin/gzip
    for n in gunzip zcat; do ln -s gzip $out/bin/$n; done
  '';
in
pkgs.mkShell {
  name = "unkernel";
  packages = with pkgs; [
    zig_0_16
    llvm.clang
    llvm.llvm
    llvm.lld
    gcc
    gnumake
    # The C++ runtime, so that a host binary the build makes (the patched
    # wasm-ld from LLVM's sources, built with clang++ and lld) runs from the
    # build tree: it puts an -rpath into NIX_LDFLAGS.
    pkgs.stdenv.cc.cc.lib
    binutils
    cmake
    ninja
    pkg-config
    flex
    bison
    bc
    m4
    gawk
    perl
    python3
    openssl
    git
    curl
    cacert
    gzipReal
    bzip2
    xz
    zstd
    gnutar
    cpio
    unzip
    file
    patch
    diffutils
    which
    util-linux
    coreutils
    findutils
    gnused
    gnugrep
    e2fsprogs
    nodejs_24
    pnpm
  ];
  shellHook = ''
    # LLVM 22 first, so `clang`, `clang++` and `ld.lld` are that release's
    # even when the host has another LLVM on PATH.
    export PATH="${llvmBin}:$PATH"
    export ZIG="${pkgs.zig_0_16}/bin/zig"
    # Host binaries the build produces (the patched wasm-ld from LLVM's
    # sources) link against libstdc++ from the store: give them an rpath, so
    # they run from the build tree (a nix-shell adds none by itself).
    export NIX_LDFLAGS="-rpath ${pkgs.stdenv.cc.cc.lib}/lib ''${NIX_LDFLAGS:-}"
    echo "unkernel dev shell"
    echo "  zig   $(zig version)"
    echo "  node  $(node --version) (JSPI: $(node -p 'typeof WebAssembly.Suspending'))"
    echo "  llvm  $(clang --version | sed -n '1s/.*version //p' | cut -d' ' -f1)"
    echo
    echo "  ./setup.sh --check          prerequisites"
    echo "  ./setup.sh                  build everything (kernel, base, both images)"
    echo "  kernel/build.sh distro debian   only this fork's image (hours)"
    echo "  cd web && pnpm install && pnpm dev"
  '';
}
