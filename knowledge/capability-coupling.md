---
title: Capability over coupling
asks: What does capability over coupling mean? | Why capabilities instead of integrations? | How does he avoid vendor lock-in?
terms: capability coupling vendor provider lock-in replace integration resolver
sources: Principles, randykendel.com | https://www.randykendel.com/#thinking || Resolver | https://github.com/rkendel1/resolver
---
Capability over coupling means asking which capability is required, not which system to call. Integrations create dependency webs; capabilities create boundaries. The implementation can then change without changing the request. Resolver is one example: an application asks for a stable name such as ref://prod/chat/model, and operations can change which provider that name points to without a redeploy.
