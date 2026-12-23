[← All the questions](../README.md)

# Which reason could be wrong without changing the decision?

<sub>Evidence for: [How much complexity can go before capability goes with it?](../questions/how-much-can-go.md)</sub>

A search service had to open web pages in a real browser, and no page may reach the machine’s own network. Four options were on the table. The choice was **Chromium, with every request intercepted**.

These are the statements behind it. **Pick the one that you trust least.** Then open it and see what happens to the decision if you are right.

<details><summary><b>Assumption.</b> Chromium needs more memory. The record gives no measurement.</summary><br>

> The decision stands, and costs less than the record says.

</details>
<details><summary><b>Fact.</b> Obscura 0.2.8 let three kinds of request through: a stylesheet link, a CSS <code>@import</code> and a dynamic <code>import()</code>.</summary><br>

> Then the strongest reason is gone. Obscura is no longer ruled out, and not shown to be safe either. Run the test again.

</details>
<details><summary><b>Fact.</b> Obscura has a mode that is made to avoid being detected.</summary><br>

> The decision stands. This was an extra reason.

</details>
<details><summary><b>Assumption.</b> The test page tries every way in which a page can ask for something.</summary><br>

> This is the weakest point, and the decision needs it. Then “nothing got out” means by none of the ways that were tried. The design does not lean on that list alone: Chromium also starts without the ability to look up an address.

</details>
<details><summary><b>Assumption.</b> The full Playwright package downloads browsers when it is installed.</summary><br>

> The decision about the engine stands. And this one is wrong: the published package 1.63.0 has no such step.

</details>
<details><summary><b>Fact.</b> In the same test, nothing from Chromium got out.</summary><br>

> Then the choice has no more evidence than the engine it turned down. Run the test again.

</details>
<details><summary><b>Interpretation.</b> A proxy could have closed the three gaps.</summary><br>

> The decision stands, and gets simpler: there was no second way to use Obscura.

</details>
<details><summary><b>Requirement.</b> Every request of a page has to pass an address check first.</summary><br>

> Then the lighter engine is back in the race. This was a decision about control, and which browser won only followed from that.

</details>
<details><summary><b>Interpretation.</b> Obscura may draw pages differently from what people see.</summary><br>

> The decision stands. This was an extra reason.

</details>

4 of the 9 carry the decision. The other 5 could all be wrong, and it would still be Chromium.

## What nobody has answered

- Would the interception have caught everything by itself? Address lookup was switched off in the same test, so it shows both protections together.
- Does a later version of Obscura pass? The record names 0.2.8.
- Would the proxy have worked? It was never built.

## Read the original

[The decision, as it was written](https://github.com/rkendel1/agent-search/blob/4778b7fafb4f0ff49669d9fb5a99fe051c8e5ee6/docs/adr/0003-browser-runtime.md) · [The test that decided it](https://github.com/rkendel1/agent-search/blob/4778b7fafb4f0ff49669d9fb5a99fe051c8e5ee6/packages/browser/test/engine-conformance.test.ts)

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | Chromium, in the public repository [agent-search](https://github.com/rkendel1/agent-search) |
| **Tested** | By the test linked above. In it, Obscura’s own block on private addresses was switched off, so that an escape could be seen |
| **Observed** | On 9 December 2026, according to the record. It was not run again for this page |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself) |
| **Not established** | The three open questions. What happens to the decision if a reason falls is a reading of the record, and not a test |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Which%20reason%20could%20be%20wrong%20without%20changing%20the%20decision%3F) · Next: [Would anyone notice one wrong cent?](cent.md)
