---
title: Intent is not execution
asks: What does intent is not execution mean? | Why separate intent from execution? | Why should agents not execute directly?
terms: intent execution approve approval proposal separate authority
sources: Principles, randykendel.com | https://www.randykendel.com/#thinking || Clearline ADR 0011 | https://github.com/rkendel1/clearline/blob/HEAD/docs/adr/0011-governed-natural-language-sql.md
---
Intent is the outcome someone wants. Execution is one way to get there. Randy keeps them separate so the method can change without changing what was meant. In Clearline, a model turns a question into SQL, but that SQL is an untrusted proposal: it is validated, shown to the person and run only on an explicit request.
