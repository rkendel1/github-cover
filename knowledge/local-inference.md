---
title: Small models and local inference
asks: What has he done with local AI? | Why small models? | What is rust-ml-runtime? | What is browser-agent-runtime? | Does Randy work on running models locally?
terms: local inference small model onnx coreml webgpu webllm rust browser device edge
sources: rust-ml-runtime | https://github.com/rkendel1/rust-ml-runtime || browser-agent-runtime | https://github.com/rkendel1/browser-agent-runtime
---
Randy asks how much a small local model can do if the interface around it is better. rust-ml-runtime is a published Rust runtime that installs verified models, runs them locally and returns typed decisions with probabilities and provenance, with no Python. browser-agent-runtime reads a decision directly from a model's option probabilities in the browser instead of parsing prose. Its benchmark has not yet been run on real model weights.
