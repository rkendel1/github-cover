---
title: AppBoundry
asks: What is AppBoundry? | How are applications deployed? | What is a portable application artifact? | Where do Boundry applications run?
terms: deploy deployment execution runtime artifact manifest portable wasm host run
sources: AppBoundry | https://appboundry.com || @appport/appboundry on npm | https://www.npmjs.com/package/@appport/appboundry || Boundry stack map | https://boundry.company/stack/
---
AppBoundry runs portable application artifacts inside a controlled boundary. It deploys an artifact, not a source repository. The intended artifact is a manifest, a WebAssembly module and assets. The module reaches state and capabilities only through interfaces the host provides. It is published on npm as @appport/appboundry, and Boundry lists the product as in development.
