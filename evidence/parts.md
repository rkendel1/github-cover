[← All the questions](../README.md)

# What still works when you take something away?

<sub>Evidence for: [If every part has been replaced, is it still the same software?](../questions/still-the-same.md) · [What should stay deterministic when intelligence is probabilistic?](../questions/what-stays-fixed.md)</sub>

An application needs somewhere to keep things, somebody who says who may do what, and services outside. What does it know about them? Take one away and see.

[This one](../reproductions/invoices/invoices.mjs) handles invoices: submit, approve, pay. It was written for this page and runs on published packages. Everything was there until the step in question. Then one part went away, and that step was tried.

| Taken away | Submit | Approve | Pay |
| --- | --- | --- | --- |
| Nothing | 🟩 | 🟩 | 🟩 |
| The store | ⬜ “The store does not answer” | ⬜ “The store does not answer” | ⬜ “The store does not answer” |
| Whoever says who may do what | ⬜ “Nobody can say who may do this” | ⬜ “Nobody can say who may do this” | ⬜ “Nobody can say who may do this” |
| The answer to “which payment service?” | 🟩 | 🟩 | ⬜ “Nobody can say which payment service to use” |
| The payment service | 🟩 | 🟩 | 🟧 “outcome unknown” |

<sub>🟩 it worked &nbsp; ⬜ it refused, in these words &nbsp; 🟧 it does not know, and says so</sub>

Without the answer to “which payment service?”, a payment still goes through for up to two seconds, if the application has just asked. After that it is refused, as shown.

Nothing was paid without permission or without a record. Without the payment service, everything up to paying goes on.

## Put something else in its place

| Replaced | Submit | Approve | Pay |
| --- | --- | --- | --- |
| Another store | 🟩 | ⬜ “There is no invoice 1042” | ⬜ “There is no invoice 1042” |
| Another payment service | 🟩 | 🟩 | 🟩 |

The payment service can be another one from one moment to the next. The store can as well, and new invoices work. But invoice 1042 stayed in the old one. Changing the part is easy. Moving what was in it is a job of its own, and this application does not do it.

How it manages: it names [what it needs](../reproductions/invoices/invoices.mjs#L31), and never who provides it. [A test](../reproductions/invoices/invoices.test.mjs#L48) searches the source for the names of stores, services and models.

## One change that got past

The smallest amount is a cent: `s.number({ minimum: 0.01 })`. With `s.number({ minimum: 0 })`, all 14 tests still pass, and an invoice for nothing can be approved and paid. The four others are in [It said “saved”. Was it?](done.md#take-the-caution-away)

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | A public reproduction. The operations run on the published AppPort package, the records on FeltDB, and the choice of service comes from a real Resolver server. Permissions are a short list. AuthBoundry is not connected here. [Another experiment](revoke.md) has it |
| **Tested** | 14 tests |
| **Observed** | All pass in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321). The tables above: [recorded answers](../record/without.json) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself). `npm ci && npm test` in [the folder](../reproductions/invoices) is enough |
| **Not established** | That the private products behave like this. A reproduction is not the original. Nothing here shows two people changing the same invoice. [A crash](crash.md) is tried elsewhere, with one of the parts |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=What%20still%20works%20when%20you%20take%20something%20away%3F) · Next: [What is still there after the process was killed?](crash.md)
