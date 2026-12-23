---
title: AppPort Search
asks: What is AppPort Search? | How do agents find capabilities? | How does discovery work without becoming trust?
terms: search discovery agents mcp index ranking federation capability find
sources: AppPort Search | https://github.com/rkendel1/agent-search || ADR 0008 | https://github.com/rkendel1/agent-search/blob/main/docs/adr/0008-federation-trust-and-provenance.md
---
AppPort Search is a self-hosted search service for agents, MCP servers, APIs and capabilities where every result shows the evidence behind it. It separates what a publisher claims, what Search observed and what was independently verified, and never merges them into one score. It never calls a capability it discovers: discovery is not authorization, and authorization is not execution. Version 0.1.0 is on npm.
