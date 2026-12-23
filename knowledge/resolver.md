---
title: Resolver
asks: What is Resolver? | How do you change models without redeploying? | What does DNS for everything that changes mean?
terms: resolver reference ref model provider switch rollback secret alias dns
sources: Resolver | https://github.com/rkendel1/resolver || @appport/resolver on npm | https://www.npmjs.com/package/@appport/resolver
---
Resolver is DNS for everything that changes. An application asks for a stable name such as ref://prod/chat/model and gets the current model, key, endpoint or agent behind it. Changing the target needs no redeploy and no restart. Every revision keeps who changed it and why, and can be rolled back. It is published on npm and self-hosted; there is no hosted Resolver.
