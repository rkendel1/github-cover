[← All the questions](../README.md)

# What you can't check

Most of the products that the rest stands on are private. 65 of the 79 public repositories on [the list](repositories.md) declare at least one of their published packages. That is a line in a package file. It does not show how much of them is used, or what is inside.

Four labels say what you are looking at.

| Label | What it means |
| --- | --- |
| **Public implementation** | The real code. You can read it and run it |
| **Public reproduction** | Written for this page to show one property. It is not the original, and it proves nothing about the original |
| **Redacted evidence** | A record of something that happened, without what you would need to repeat it |
| **Private implementation** | You cannot see it. What is said about it is a description, and not evidence |

## How the parts fit

```mermaid
flowchart LR
  want([Somebody wants something]) --> I[Intent] --> P[AppPort<br>what can be asked]
  E[Org EVE<br>an agent] --> P
  A[AuthBoundry<br>who may] --> P
  P --> F[FeltDB<br>what is true]
  P --> R[Resolver<br>which one it is now]
  K[FeltKit<br>builds on all of it] -.-> P
  B[AppBoundry<br>runs the result] -.-> P
  classDef open fill:#2da44e,color:#fff,stroke:#2da44e
  classDef part fill:transparent,stroke:#2da44e,stroke-width:3px
  classDef closed fill:transparent,stroke:#8c959f,stroke-dasharray:4
  class R open
  class P,F,K,A part
  class I,E,B closed
```

<sub>Filled: public code. Solid border: private source, and its published package runs in one of the experiments. Dashed: private, and no experiment here runs it.</sub>

## What you can look at

**Resolver.** Which model, key or service a name means now.<br>**Public implementation:** [resolver](https://github.com/rkendel1/resolver).<br><sub>Missing: [see the question about it](provider.md).</sub>

**FeltDB.** The state that an application depends on.<br>**Published package, in a public reproduction:** [at work](parts.md), and [killed in the middle of it](crash.md). [npm](https://www.npmjs.com/package/@feltdb/core).<br><sub>Missing: a power cut. Two servers that change the same record.</sub>

**AppPort.** What an application can do, as contracts for people, programs and models.<br>**Published package, in a public reproduction:** [at work](parts.md). [npm](https://www.npmjs.com/package/appport).<br><sub>Missing: a run with AuthBoundry behind it.</sub>

**AuthBoundry.** Who may do what, for whom, under which conditions.<br>**Published package, in a public reproduction:** [a permission is taken back](revoke.md). npm: [server](https://www.npmjs.com/package/@authboundry/local), [client](https://www.npmjs.com/package/@authboundry/core).<br><sub>Missing: an agent with a real model that asks, and is refused. In the public tests it is a loop, or a stand-in.</sub>

**AppBoundry.** Checks a finished application, starts it, watches it, stops it.<br>**Redacted evidence:** [one deployment on a local test setup](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#the-deployed-application), with stand-ins for the container and for DNS. The [package](https://www.npmjs.com/package/@appport/appboundry) is published.<br><sub>Missing: a deployment that anyone can repeat.</sub>

**FeltKit.** Builds applications on the other parts.<br>**Private implementation.** The [package](https://www.npmjs.com/package/@feltdb/feltkit) is published, and [bx](done.md), a public application built with it, runs its tests on it.<br><sub>Missing: the source of the tool.</sub>

**Org EVE.** An agent that works across the applications of an organization. In bx it may propose a change, and may not approve one.<br>**Redacted evidence:** [two runs with one small model](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#org-eve). In the first, one test failed, and it was relaxed afterwards. **Public implementation:** [the test in bx, with a stand-in, that its role cannot approve](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L107-L130).<br><sub>Missing: runs with other models, and in real use.</sub>

**Intent.** Turns what somebody wants, once it is allowed, into a controlled operation.<br>**Private implementation.** [Its place on Boundry's map](https://boundry.company/stack/).<br><sub>Missing: the code, and any record of it running.</sub>

Boundry's own statement is on [its evidence page](https://boundry.company/stack/evidence/): no capability there should be read as operationally verified.

[Say what you would need to see](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Private%20work)
