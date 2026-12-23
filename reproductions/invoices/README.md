# Invoices

A public reproduction. It was written to show one property: an application can say what it needs without knowing who provides it. It is not one of the private products, and it proves nothing about them.

- [`invoices.mjs`](invoices.mjs) is the application.
- [`parts.mjs`](parts.mjs) holds what it can be connected to: two stores, a real Resolver server, and two made-up payment services. No money moves.
- [`compose.mjs`](compose.mjs) puts them together, takes them away, and writes down what each one said.
- [`invoices.test.mjs`](invoices.test.mjs) is what has to hold.

```bash
npm ci && npm test
```

[What still works when you take something away?](../../questions/parts.md) · [It said “saved”. Was it?](../../questions/done.md)
