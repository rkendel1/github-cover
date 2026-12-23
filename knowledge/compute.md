---
title: Compute
asks: What is Compute? | What is the compute repository? | How does Compute run workloads? | What is an execution receipt?
terms: compute rust execution engine receipt workload runtime homebrew placement provider
sources: Compute | https://github.com/rkendel1/compute || Receipts | https://github.com/rkendel1/compute/blob/HEAD/docs/receipts.md
---
Compute is a runtime-neutral execution engine written in Rust. It runs WASM and ordinary process workloads locally or on a remote provider, and returns a machine-readable receipt of what happened. If a boundary such as network isolation is not supported, it says so instead of silently downgrading. Its README lists Linux x86_64 as certified and macOS ARM64 as a preview, installable with Homebrew.
