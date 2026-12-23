# What is done, and what is open

[← How this is made](how-it-works.md)

## Works, and has tests

- 18 pages, with the four questions, the seven exhibits and four classes of evidence.
- Eight experiments, each with its starting point, what can be changed, what should happen, what happened, what stands behind it and what it does not show.
- An invoice application that runs in the page. Its parts can be replaced or taken away.
- One recorded engineering decision that can be disputed, statement by statement.
- Ask, with sources and an optional model, and a filter for a visitor's own idea.
- Phone, tablet and desktop, keyboard, reduced motion, no JavaScript, and code that fails to load.

## Not finished

- **It has no address.** Nothing is published. [How to publish it](publish.md) lists what is needed.
- **The words are not approved.** Every page carries a draft note until they are.
- **Running an exhibit from the site through a GitHub issue** works in a rehearsal. GitHub only starts it from the main branch, so it has not been tried for real.
- **Browsers.** The tests use Chromium. Firefox and Safari have not been tried.
- **People.** Nobody outside has used it, so it is not known whether anyone stays, or where they get lost. It has not been used with a real screen reader either; the automatic checks find no problems.
- **The optional model** did not always start in earlier tries on the test machine, and the cause is not known. The page says so, and the search works without it.

## Not shown by anything here

- That the parts of the stack behave in production, under load or against an attacker the way they do in this page.
- That a private implementation behaves like a public reproduction of one of its properties.
- That any of the larger ideas is right. An exhibit shows one property, under the conditions it names.
- Independent confirmation. The tests belong to the repositories that they test.

## Gaps in the public evidence

| Part | What would close the gap |
| --- | --- |
| FeltDB | A public test in which a write survives a crash, and one in which two servers change the same record |
| AppPort and AuthBoundry | A public run with a person, an agent, a delegation, and a request that is refused |
| AppBoundry | A deployment without stand-ins, that somebody outside can repeat |
| Org EVE | Results with more than one small model, and in production |
| Intent | Anything that runs |
| The browser decision | Figures for memory, and experience in use |
