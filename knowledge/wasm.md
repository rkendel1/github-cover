---
title: Why Randy cares about WebAssembly
asks: Why does he care about WASM? | Why WebAssembly? | What has he built with WASM? | What does WASM make possible?
terms: wasm webassembly sandbox portable wasmtime module component runtime
sources: portability | https://github.com/rkendel1/portability || wasm-agent-env | https://github.com/rkendel1/wasm-agent-env || AppBoundry | https://appboundry.com
---
WebAssembly matters to Randy because a module can do nothing its host does not hand it. That makes a capability boundary something the runtime enforces, not a policy document, and it makes one artifact portable across machines. His portability prototype compiles an application to WASM and runs it with no daemon, Dockerfile or registry. wasm-agent-env runs a whole coding agent as a WASM component. Both are prototypes.
