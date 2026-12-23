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

| | What it is for | What you can look at | What is missing |
| --- | --- | --- | --- |
| **Resolver** | Which model, key or service a name means now | **Public implementation:** [resolver](https://github.com/rkendel1/resolver) | [The question about it](provider.md) says what is not shown |
| **FeltDB** | The state that an application depends on | **Published package, in a public reproduction:** [at work](parts.md), and [killed in the middle of it](crash.md). [npm](https://www.npmjs.com/package/@feltdb/core) | A power cut. Two servers that change the same record |
| **AppPort** | What an application can do, as contracts for people, programs and models | **Published package, in a public reproduction:** [at work](parts.md). [npm](https://www.npmjs.com/package/appport) | A run with AuthBoundry behind it |
| **AuthBoundry** | Who may do what, for whom, under which conditions | **Published package, in a public reproduction:** [a permission is taken back](revoke.md). npm: [server](https://www.npmjs.com/package/@authboundry/local), [client](https://www.npmjs.com/package/@authboundry/core) | An agent with a real model that asks, and is refused. In the public tests it is a loop, or a stand-in |
| **AppBoundry** | Checks a finished application, starts it, watches it, stops it | **Redacted evidence:** [one deployment on a local test setup](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#the-deployed-application), with stand-ins for the container and for DNS. The [package](https://www.npmjs.com/package/@appport/appboundry) is published | A deployment that anyone can repeat |
| **FeltKit** | Builds applications on the other parts | **Private implementation.** The [package](https://www.npmjs.com/package/@feltdb/feltkit) is published, and [bx](done.md), a public application built with it, runs its tests on it | The source of the tool |
| **Org EVE** | An agent that works across the applications of an organization. In bx it may propose a change, and may not approve one | **Redacted evidence:** [two runs with one small model](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#org-eve). In the first, one test failed, and it was relaxed afterwards. **Public implementation:** [the test in bx, with a stand-in, that its role cannot approve](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L107-L130) | Runs with other models, and in real use |
| **Intent** | Turns what somebody wants, once it is allowed, into a controlled operation | **Private implementation.** [Its place on Boundry's map](https://boundry.company/stack/) | The code, and any record of it running |

Boundry's own statement is on [its evidence page](https://boundry.company/stack/evidence/): no capability there should be read as operationally verified.

[Say what you would need to see](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Private%20work)
