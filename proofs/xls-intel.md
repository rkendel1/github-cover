<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-2-narrow.svg"><img src="../assets/proof-2.svg" width="100%" alt="xls-intel: All 106 formulas that can be checked in a sample workbook match its saved values. As written: 106 of 106 formulas match. 19 tests pass. One line broken: With a cent added to every +, 13 of the 106 no longer match. 4 tests caught it. Shown with: One sample workbook with 120 formulas. 14 depend on today's date and are left out. Each formula starts from the saved values of the cells it reads."></picture>

`xls-intel` reads a workbook and recalculates its formulas with its own engine. No model is involved. The sample is an order-tracking workbook whose saved values were calculated by LibreOffice. The engine reads it twice and must get the same result, and every formula it can check must match its saved value.

## Watch it fail

This is the line that gets broken. Add one cent to every + in a formula.

```diff
- case "+": return a + b;
+ case "+": return a + b + 0.01;
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | 106 of 106 formulas match | 19 pass |
| **With that line broken** | With a cent added to every +, 13 of the 106 no longer match | 4 fail |

Caught by:

- `inspection is complete, deterministic, and recomputes every non-volatile formula to the cached value`
- `array semantics: operators and one-value functions apply element by element, as in SUMPRODUCT and array formulas`
- `recompute differences are asked once per cause, not once per cell`
- `the specification is content-addressed; decisions change it; the runtime reproduces the workbook`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** one sample workbook with 120 formulas. 14 depend on today's date and are left out. Each formula starts from the saved values of the cells it reads.

**How to read this.** The agreement is shown by the run as written, not by the broken one. Take order K2: as written it comes to 375.73, which is the saved value. Its formula has two + signs, so with the extra cent it comes to 375.75 and the test fails. That only shows that the test notices a wrong result.

Part of a larger idea: *AI should not replace deterministic execution*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%202)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

This is the code for +, −, ×, ÷ and powers.

```ts
const a = toNum(l), b = toNum(rr);
if (isErr(a)) return a; if (isErr(b)) return b;
switch (op) {
  case "+": return a + b;
  case "-": return a - b;
  case "*": return a * b;
  case "/": return b === 0 ? DIV0() : a / b;
  case "^": return Math.pow(a, b);
}
```

[engine/calc.ts, lines 672–680](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/engine/calc.ts#L672-L680)

</details>

<details>
<summary><b>The test</b></summary>

<br>

The same file must give the same result twice, and every recalculated value must match the saved one.

```ts
test("inspection is complete, deterministic, and recomputes every non-volatile formula to the cached value", () => {
  const a = inspect(BYTES, "order-tracker.xlsx", { now: NOW });
  const b = inspect(BYTES, "order-tracker.xlsx", { now: NOW });
  assert.deepEqual(a, b, "same bytes, same inventory");
  assert.deepEqual(a.sheets.map((s) => [s.name, s.state ?? "visible"]).find(([n]) => n === "Settings"), ["Settings", "hidden"]);
  assert.ok(a.workbook.definedNames.some((n: any) => n.name === "TaxRate"));
  assert.equal(a.recompute.mismatched.length, 0, JSON.stringify(a.recompute.mismatched.slice(0, 3)));
  assert.equal(a.recompute.unsupported.length, 0);
  assert.ok(a.recompute.checked >= 100 && a.recompute.matched === a.recompute.checked);
  assert.ok(a.recompute.volatile.length > 0, "TODAY() is recognised as volatile, not compared");
```

[tests/engine.test.ts, lines 19–28](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/engine.test.ts#L19-L28)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Node 26.

```sh
git clone https://github.com/rkendel1/xls-intel && cd xls-intel
git checkout caf82003154f
npm ci --no-audit --no-fund
node --import tsx --test tests/engine.test.ts
node --import tsx --input-type=module -e 'import { readFileSync } from "node:fs"; import { inspect } from "./engine/inspect.ts"; const r = inspect(new Uint8Array(readFileSync("fixtures/order-tracker.xlsx")), "order-tracker.xlsx", { now: Date.UTC(2026, 11, 1) }).recompute; console.log(`measured ${r.matched} of ${r.checked}`);'
```

</details>

**[Next: A running client gets another AI provider, model and key without a restart.](resolver.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20xls-intel%3A%20)
