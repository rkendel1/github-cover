<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-1-narrow.svg"><img src="../assets/proof-1.svg" width="100%" alt="portability: A compiled application runs from another folder with the same identity, and an altered copy is refused. As written: The copy runs, and an altered file is refused. 26 tests pass. One line broken: The altered file was loaded instead of refused. 2 tests caught it. Shown with: Two small examples, in Rust and Go, on one Linux machine. The original folder stayed on disk."></picture>

`portability` compiles an application to one WebAssembly file, next to a manifest that holds the file's hash. The test copies only those two files to another folder, runs the application from there, and checks that its identity is the same.

## Watch it fail

This is the line that gets broken. Skip the check that the file is the one that was built.

```diff
- if sha256(&wasm) != manifest.artifact.sha256 {
+ if false {
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | The copy runs, and an altered file is refused | 26 pass |
| **With that line broken** | The altered file was loaded instead of refused | 2 fail |

Caught by:

- `manifest_artifact_hash_mismatch_stops_execution`
- `rust_and_go_examples_build_run_and_persist_state`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** two small examples, in Rust and Go, on one Linux machine. The original folder stayed on disk.

**How to read this.** The altered file in this test holds plain text, not a program. With the check removed it was loaded, but it could not run.

Part of a larger idea: *Applications should be portable across execution environments*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%201)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

Starting from `app.manifest.json` fails if the file does not match the hash in it.

```rust
fn load_manifest_artifact(manifest_path: &Path) -> Result<(Manifest, Vec<u8>), String> {
    let manifest = Manifest::load(manifest_path)?;
    let artifact_path = artifact_path_for(manifest_path, &manifest)?;
    let wasm = fs::read(&artifact_path)
        .map_err(|e| format!("cannot read artifact {}: {e}", artifact_path.display()))?;
    if sha256(&wasm) != manifest.artifact.sha256 {
        return Err("artifact hash mismatch".into());
    }
    Ok((manifest, wasm))
}

```

[crates/app-runtime/src/lib.rs, lines 719–729](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-runtime/src/lib.rs#L719-L729)

</details>

<details>
<summary><b>The test</b></summary>

<br>

The test copies two files somewhere else and checks that the identity did not change. It then runs them from there.

```rust
let artifact = temp_project(&format!("{example}-artifact"));
fs::copy(project.join("target/app.wasm"), artifact.join("app.wasm")).unwrap();
fs::copy(
    project.join("target/app.manifest.json"),
    artifact.join("app.manifest.json"),
)
.unwrap();
let relocated_inspect =
    inspect_manifest(&std::env::temp_dir(), &artifact.join("app.manifest.json"));
assert!(
    relocated_inspect.contains("  Integrity: verified"),
    "{relocated_inspect}"
);
assert_eq!(application_id(&relocated_inspect), built_id);
```

[crates/app-cli/tests/cross_language.rs, lines 41–54](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-cli/tests/cross_language.rs#L41-L54)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Node 22, Rust and Go.

```sh
git clone https://github.com/rkendel1/portability && cd portability
git checkout 602cd139354d
rustup target add wasm32-unknown-unknown
go version
npm ci --no-audit --no-fund
cargo build --workspace --tests --locked
cargo test --locked -p app-runtime --lib
cargo test --locked -p app --test cross_language rust_and_go
```

</details>

**[Next: All 106 formulas that can be checked in a sample workbook match its saved values.](xls-intel.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20portability%3A%20)
