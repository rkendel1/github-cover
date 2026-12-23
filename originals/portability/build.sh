#!/bin/sh
# Compiles the original identity code of portability for a browser: crates/app-manifest and crates/app-spec, unchanged,
# plus the wrapper in identity/. Needs Rust with the wasm32-unknown-unknown target. Writes identity.wasm next to this file.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -r "$here/crates" "$here/identity" "$work/"
# The workspace file of the repository, with only the parts that are here.
awk '/^members *=/ { print "members = [\"crates/app-manifest\", \"crates/app-spec\", \"identity\"]"; skip = ($0 !~ /\]/); next } skip { if (/\]/) skip = 0; next } { print }' "$here/Cargo.toml" > "$work/Cargo.toml"
printf '\n[profile.release]\nopt-level = "z"\nlto = true\ncodegen-units = 1\npanic = "abort"\nstrip = true\n' >> "$work/Cargo.toml"
cp "$here/identity/Cargo.lock" "$work/Cargo.lock" 2>/dev/null || true
cd "$work"
RUSTFLAGS="--remap-path-prefix=$work=/portability --remap-path-prefix=${CARGO_HOME:-$HOME/.cargo}=/cargo --remap-path-prefix=$(rustc --print sysroot)=/rust" \
  cargo build --release -p identity --target wasm32-unknown-unknown
cp Cargo.lock "$here/identity/Cargo.lock"
cp target/wasm32-unknown-unknown/release/identity.wasm "$here/identity.wasm"
sha256sum "$here/identity.wasm"
