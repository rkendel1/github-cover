# Original source files, copied at fixed commits

The site runs these files in the visitor's browser. They are exact copies from the public repositories named in
[`files.json`](files.json), each at the commit that the demonstrations test. They are not edited here.

- `node build/originals.mjs --check` compares every copy with the Git hash in `files.json`.
- `node build/originals.mjs --external` compares every copy with GitHub.
- `node build/originals.mjs --fetch` downloads them again.

What a browser cannot offer, such as a file system or a server, is replaced by a small stand-in from
[`site/stand-ins/`](../site/stand-ins/). The Evidence page of the site lists them.

`portability/hello/` holds the only built files: the sample application `examples/hello`, compiled by `portability`
itself (`app build`, Rust 1.97.0), with the output of `app inspect` beside it. `identity.wasm` is the original identity
code of `portability`, compiled for the browser by [`build.sh`](portability/build.sh).

The code belongs to the repositories it comes from, under their terms. `portability` and `distribution-protocol`
state the MIT licence. The other five state none.
