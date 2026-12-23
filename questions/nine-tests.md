[← All the questions](../README.md)

# What has to survive?

Everything in the heap on the profile can be replaced: the model, the server, the framework, the company that runs it. A piece of software is worth more than its parts when something stays. These nine tests say what. They are the acceptance criteria of the Durable Representation Manifesto, which stands behind the work on this profile.

A test like that is only useful when it can be failed. So this is how far the public evidence gets today.

## 🟩 Shown in public

**Process crash → durable state can be recovered**<br>A program is [killed twenty times](../evidence/crash.md), and no coin is lost. Another one is [killed at eleven moments](../questions/dies-halfway.md) around one invoice.<br><sub>Missing: a power cut, or a lost machine.</sub>

**Permission revocation → previously granted authority is withdrawn**<br>A permission is [taken back in the middle of the work](../evidence/revoke.md), and the next step does not happen. The same holds for [a report that was ready to go](../questions/still-say-no.md).<br><sub>Missing: an action that is already on its way.</sub>

## 🟨 Shown in part

**AI unavailable → core product capabilities still work**<br>With no model, [a task is still made](../questions/without-the-model.md), and a summary says that it cannot be. [Tests of a restaurant’s inquiries, replies and reviews](https://github.com/rkendel1/tableOS/blob/72fc739241eafa73c4355f13321dc814af50927b/tests/operations.test.ts#L1-L6) need none.<br><sub>Missing: a product that was used without its model for longer than a test.</sub>

**Model replacement → identity and meaning survive**<br>A running program [picks up the new model’s name and key](../evidence/provider.md). No model is called.<br><sub>Missing: identity and meaning. In one comparison of two models, [eight accepted sentences had changed the meaning](../questions/without-the-model.md).</sub>

**Runtime replacement → state and capabilities survive**<br>One set of source files [is built for two hosts](../questions/still-the-same.md).<br><sub>Missing: state that was carried from one host to the other. Some of the capabilities, too.</sub>

**Application migration → data and behavior remain intact**<br>A workspace is [restored somewhere else](../questions/which-copy.md) and imported into a second installation.<br><sub>Missing: two real machines, two owners, or every record compared.</sub>

**AI hallucination → generated claims cannot overwrite evidence**<br>An [invented quotation](../evidence/quotation.md) is thrown out, and [an invented supplier](../questions/what-stays-fixed.md) leaves the field empty.<br><sub>Missing: a real quotation that proves something else, or a sentence that shifts its meaning.</sub>

**Customer departure → customer-owned information remains portable**<br>Work can be [taken along](../questions/which-copy.md), in a file that ordinary tools open.<br><sub>Missing: a customer who has done it. The permission to act does not come along.</sub>

## ⬜ Not shown

**Framework replacement → the product remains operational**<br>One product was [built twice](../questions/how-much-can-go.md), on different foundations.<br><sub>Missing: all of it. Nothing shows a product that stayed in use while that happened.</sub>

---

“Shown” means that something public did it, once, under the conditions that its page names. It does not mean that every product here can do it.

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=The%20nine%20tests)** · First question: [What is left when you take the model away?](without-the-model.md)
