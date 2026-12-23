[← Profile](../README.md#what-you-cant-check-here)

# What you can't check

Most of the work is private. These four labels say what you are looking at.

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
  class P,F part
  class I,E,A,K,B closed
```

<sub>Filled: public code. Solid border: private, and its published package runs in [a public reproduction](parts.md). Dashed: private, and nothing on these pages runs it.</sub>

| | What it is for | What you can look at | What is missing |
| --- | --- | --- | --- |
| **Resolver** | Which model, key or service a name means now | **Public implementation:** [resolver](https://github.com/rkendel1/resolver) | [The question about it](provider.md) says what is not shown |
| **FeltDB** | The state that an application depends on | **Public reproduction:** [the published package at work](parts.md) | A write that survives a crash. Two servers that change the same record |
| **AppPort** | What an application can do, as contracts for people, programs and models | **Public reproduction:** [the published package at work](parts.md) | A run with AuthBoundry behind it |
| **AuthBoundry** | Who may do what, for whom, under which conditions | **Private implementation.** The [package](https://www.npmjs.com/package/@authboundry/core) is published | One public run with a person, an agent, and a permission that is refused |
| **AppBoundry** | Checks a finished application, starts it, watches it, stops it | **Redacted evidence:** [one deployment on a local test setup](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#the-deployed-application), with stand-ins for the container and for DNS | A deployment that anyone can repeat |
| **FeltKit** | Builds applications on the other parts | **Private implementation.** An [application built with it](https://github.com/rkendel1/bx) is public | The tool itself |
| **Org EVE** | An agent that works across the applications of an organization. It can propose, and not approve. It derives from eve, Vercel's open-source framework | **Redacted evidence:** [two runs with one small model](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#org-eve). **Public implementation:** [the test that it cannot approve](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L107-L130), in bx | Runs with other models, and in real use |
| **Intent** | Turns what somebody wants, once it is allowed, into a controlled operation | **Private implementation.** [Its place on Boundry's map](https://boundry.company/stack/) | Everything |

Boundry's own statement is on [its evidence page](https://boundry.company/stack/evidence/): no capability there should be read as operationally verified.

[Say what you would need to see](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Private%20work)
