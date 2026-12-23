[← All the questions](../README.md)

# It said “saved”. Was it?

<sub>Evidence for: [When software says “done”, who goes back and looks?](../questions/who-looks.md)</sub>

A program asks for a payment, and nothing comes back. Was it paid? “Yes” and “no” are both guesses.

This is a recording. A small application was asked to pay invoice 1042, and the payment service went silent. Every arrow is from the recording.

```mermaid
sequenceDiagram
  actor ada as Ada
  participant app as Application
  participant authority as Permissions
  participant store as Database
  participant resolver as Resolver
  participant service as Payment service
  participant log as Log
  ada->>app: pay 1042
  app->>authority: may ada pay?
  authority->>app: yes
  store->>app: invoice 1042: approved, version 2
  app->>resolver: ref://prod/payments/service
  resolver->>app: Service One
  app->>store: approved → paying, version 3
  app->>log: about to pay
  app->>service: pay 1200 for 1042
  service--xapp: no answer
  app--xlog: outcome: unknown
  app--xada: outcome unknown, Service One did not answer
  Note over ada,log: The application does not know, and says so.
  ada->>app: settle 1042
  app->>authority: may ada settle?
  authority->>app: yes
  store->>app: invoice 1042: paying, version 3
  app->>service: did you pay 1042?
  service->>app: yes, it was paid
  app->>store: paying → paid, version 4
  app->>ada: paid
```

The payment was made once, by a made-up service. The program wrote down that it was about to pay, admitted that it did not know, and asked the service that it had asked before. It never paid again to find out.

## Take the caution away

[The line that asks](../reproductions/invoices/invoices.mjs#L46): `const found = await payments.named(invoice.service).look(id);`

| Instead | The tests |
| --- | --- |
| After silence, pay again to find out. | Caught by 3 of 14. [a payment that ends in silence is recorded as unknown, looked up, and never made twice](../reproductions/invoices/invoices.test.mjs#L22) |
| After silence, assume that it was paid. | Caught by 1 of 14. [silence without a payment can be found out, and the invoice is paid after that](../reproductions/invoices/invoices.test.mjs#L27) |
| Ask the service that is in charge now, and not the one that was asked to pay. | Caught by 1 of 14. [the service that was asked to pay is the one that is asked again, even after it was replaced](../reproductions/invoices/invoices.test.mjs#L36) |
| Do not write down that a payment is about to happen. | Caught by 5 of 14. [a payment that ends in silence is recorded as unknown, looked up, and never made twice](../reproductions/invoices/invoices.test.mjs#L22) |

The last of these is a change to [another line](../reproductions/invoices/invoices.mjs#L36), the one that makes the note.

## The same question inside other people's applications

[bx](https://github.com/rkendel1/bx) works inside web applications that it did not write. When one of them answers “saved”, that is not enough: a change counts as checked only after it was read back.

```ts
const checked = r.effect === "read" || a.verified === true;
```

There are three answers here as well: it was read back, it was not, and nobody said.

| Instead of the real line | The tests |
| --- | --- |
| Count everything as checked.<br><code>const checked = true;</code> | Caught by 1. |
| Believe the application when it says that it worked.<br><code>const checked = r.effect === "read" &#124;&#124; a.outcome === "succeeded";</code> | Caught by 1. |
| Take silence as a yes.<br><code>const checked = r.effect === "read" &#124;&#124; a.verified !== false;</code> | **Got past all 21.** In every test that finishes a change, somebody says yes or no. Silence is never tried. |
| Ask for a read-back even after reading.<br><code>const checked = a.verified === true;</code> | Caught by 7. Then reading would need a second reading. |

One of these is public as [a commit](https://github.com/rkendel1/github-cover/commit/7eb500c7e87b24591abc8248436f833ae943f31c). [Its run on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51430717667) turned red.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | The payment: [a public reproduction](../reproductions/invoices), written for this page on published packages. The read-back: [public code](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L128) |
| **Tested** | 14 tests for the payment, 21 for bx. In the bx tests, the answers of the application are supplied by the test |
| **Observed** | All pass: [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321). bx also has [a record of runs](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md) in Directus 12.8.0 and the Django 6.1.4 admin. Those were not repeated here |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself) |
| **Not established** | What happens with a real payment service. The two here are made up, and no money moves. A service that cannot say what it did would leave the invoice open |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=It%20said%20%E2%80%9Csaved%E2%80%9D.%20Was%20it%3F) · [Change the line yourself](check.md#change-a-line-yourself) · Next: [51% of what?](unsure.md)
