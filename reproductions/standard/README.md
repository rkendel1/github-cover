# Two properties, reproduced

A public reproduction. Each half shows one property on a published package. Neither is one of the private products, and neither proves anything about them.

- [`jars.mjs`](jars.mjs) moves coins from one jar to the other. [`crash.test.mjs`](crash.test.mjs) kills it in the middle, again and again, and looks at what is left. The store is [`@feltdb/core`](https://www.npmjs.com/package/@feltdb/core).
- [`tidy.mjs`](tidy.mjs) is an agent that moves files for somebody. [`revoke.test.mjs`](revoke.test.mjs) takes its permission back while it is at work. The answers come from a real AuthBoundry server, started from [`@authboundry/local`](https://www.npmjs.com/package/@authboundry/local) on this machine.

```bash
npm ci && npm test
```

It needs Node 24, on Linux or macOS.

[What is still there after the process was killed?](../../evidence/crash.md) · [Can a permission be taken back while the work is going on?](../../evidence/revoke.md)
