[← All the questions](../README.md)

# Can software move without losing its identity?

<sub>Evidence for: [If every part has been replaced, is it still the same software?](../questions/still-the-same.md)</sub>

A file gets a new name, a new folder, a new server. Which of those makes it a different program? None, if its identity is made from what is inside.

Try it. This is a small program, compiled from [13 lines of Rust](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/examples/hello/src/main.rs). It writes a 1 into a counter.

```bash
curl -sL https://raw.githubusercontent.com/rkendel1/github-cover/main/record/hello/app.wasm | shasum -a 256
```

```text
51aad05de57c0a9bfc0c0da51d8cb2c0329b1b2c5ee8799e328ae5c55a2fd1ee
```

The same 64 characters are in [the manifest that travels with it](../record/hello/app.manifest.json). Rename the file, move it, get it from somebody else: they stay. Now let it write a 2. That is one byte of 508.

```bash
curl -sL https://raw.githubusercontent.com/rkendel1/github-cover/main/record/hello/app.wasm | perl -pe 's/counter1/counter2/' | shasum -a 256
```

```text
70be30abf4666d22b72578b62d0164fe2c032f5129d43f14933c045606e0e8a4
```

## Two places that compare

**Before it starts.** [portability](https://github.com/rkendel1/portability) copies the file and its manifest to another folder and runs it there. [The test](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-cli/tests/cross_language.rs#L10) checks that it is still the same application. It also [swaps the file](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-cli/tests/cross_language.rs#L251-L263), and then it must not start.

**When it arrives.** [distribution-protocol](https://github.com/rkendel1/distribution-protocol) gets releases from more than one registry. [Two registries that share nothing](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/conformance/src/federation.test.mjs#L100-L123) have to name the same file. [Wrong bytes](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/conformance/src/acquire-stream.test.mjs#L190) are refused, and not kept.

| Instead of comparing the two | portability | distribution-protocol |
| --- | --- | --- |
| Do not compare at all | Caught by 2 of 26 | Caught by 2 of 330 |
| Compare only the length | Caught by 2 of 26 | Caught by 2 of 330 |
| **Compare the first 8 of the 64 characters** | **Got past all 26** | **Got past all 330** |
| Let it through if the size is right | | Caught by 1 of 330 |
| Refuse the right file, accept the wrong one | Caught by 3 of 26 | |

Two separate projects, and the same change gets past both. Eight characters are enough to notice an accident. They are not enough against somebody who looks for a second file with the same beginning, and no test here plays that part.

Lines: [portability](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-runtime/src/lib.rs#L724), [distribution-protocol](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/protocol/src/acquire.mjs#L197). One of these is public as [a commit](https://github.com/rkendel1/github-cover/commit/001e7441b9361dce9671ddef552d22e87c026c4d). [Its run on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51430726166) turned green, because no test noticed.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | Both comparisons, in the public code linked above |
| **Tested** | 26 tests in Rust, 330 in JavaScript. Two example programs, in Rust and Go. Two registries in memory, reached over HTTP |
| **Observed** | All pass: [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself). The two commands above are a start |
| **Not established** | That it runs on another kind of machine. It was moved between folders of one Linux computer. That a program is harmless: an identity says which file it is, and not whether to trust it. In portability, the identity of an application also covers its manifest. Only the tests of these two parts were run here, and both repositories have more |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Can%20software%20move%20without%20losing%20its%20identity%3F) · [Change the line yourself](check.md#change-a-line-yourself) · Next: [What still works when you take something away?](parts.md)
