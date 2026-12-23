[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-beyond-the-screen-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-beyond-the-screen-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-beyond-the-screen-dark-wide.svg"><img src="../assets/page-beyond-the-screen-light-wide.svg" width="100%" align="top" alt="What counts as done when it is a parcel, or a phone call? The cheaper parcel was the one that would have crossed the ocean."></picture></h1>

A wrong number on a screen can be corrected. A wrong poster has been printed, paid for and posted. A wrong phone call has been heard. Software that leaves the screen cannot take things back. So [the last moment to say no](../questions/still-say-no.md) is before it acts, and it has to know much better what it does not know.

> **The principle.** The result is what arrives, and not what the system believes.

## What was tried

- **Ask the printer, and not the manual.** Orders were placed with a print company’s real test service, and then cancelled. ([color-by-number](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/print-fulfillment/api-test-log.md#L49-L76))
- **Say first that a machine is speaking.** ([voice-agent](https://github.com/rkendel1/voice-agent/blob/f66f31afe44572ff823602163746aca5442df0a6/tests/functional.test.ts#L47-L60))
- **Draw only what is known.** A coastline that ends in the middle of a map is reported, and not completed. ([route-print](https://github.com/rkendel1/route-print/blob/0aa786902cb82dee07d439f633e66a960a735d37/tests/coastline.test.ts#L54-L58))
- **Keep the work on the device,** so that no server stands between a finger and the picture. ([color-by-number](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/native-target-audit.md#L78-L83))
- **A ladder of words, with an empty top.** “Physically verified” means that something was made and delivered. [Nothing has got there.](https://github.com/rkendel1/pattern-lab/blob/8d351a0290f80eb7ceeb1362239432bde3900fe6/docs/report.md#L5-L13) (pattern-lab)

## What failed, or changed the answer

**The manual was not the world.** The test service of a print company found [eight things](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/print-fulfillment/api-test-log.md#L49-L71) that the documentation had not made clear. Each would have reached a customer. A greeting card would have come with a thin strip of the picture across its front and back.

The best one is about parcels. For a print to the United States, “Standard” was cheaper than “Budget”. It was also made in the Netherlands, while “Budget” was made in the United States. So choosing by price would have sent it across the ocean. [Now the place decides first, then the ordinary way of sending, and only then the price.](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/tests/print/core.test.ts#L160-L174)

**And an application for coloring could not have colored offline.** It was planned on a platform whose phone apps ask a server for everything. [An audit](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/native-target-audit.md#L11-L24), before it was built, held that against the product’s own rules, and found four conflicts. So [the coloring was kept on the device](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/native-target-audit.md#L78-L83).

## What exists today

**Public implementation.** The real code. You can open it.

- **Observed.** Orders for a print, a mug, a cushion and a phone case were placed at a real test service, repeated without a second copy, and cancelled. [color-by-number](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/print-fulfillment/api-test-log.md#L24-L71)<br><sub>Does not show: [the color, the delivery, or that the printer can fetch the picture](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/print-fulfillment/api-test-log.md#L80-L84). Nothing was printed.</sub>
- **Tested.** The place where it is made decides before the price, with the offers that the test service made that day. [color-by-number](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/tests/print/core.test.ts#L160-L174)<br><sub>Does not show: tomorrow’s offers.</sub>
- **Tested.** A call opens with the words that an automated assistant is speaking. Then it books, and texts. [voice-agent](https://github.com/rkendel1/voice-agent/blob/f66f31afe44572ff823602163746aca5442df0a6/tests/functional.test.ts#L47-L60)<br><sub>Does not show: [a telephone](https://github.com/rkendel1/voice-agent/blob/f66f31afe44572ff823602163746aca5442df0a6/docs/ACCEPTANCE.md#L35-L38). It is a simulation.</sub>
- **Tested.** The same map, drawn twice, is the same picture, byte for byte. [route-print](https://github.com/rkendel1/route-print/blob/0aa786902cb82dee07d439f633e66a960a735d37/tests/render.test.ts#L57-L67)<br><sub>Does not show: a printed map, or one in the size for printing. The test draws a small one.</sub>
- **Tested.** The database that a phone app carries with it is stopped while it tidies its file, and loses nothing. [become](https://github.com/rkendel1/become/blob/fa8102d7ab8d739540bfac53c30049c20611aefd/tests/phone-feltdb.test.ts#L134-L154)<br><sub>Does not show: a phone. The test runs on a computer, and [nothing has run on a real iPhone yet](https://github.com/rkendel1/become/blob/fa8102d7ab8d739540bfac53c30049c20611aefd/docs/backlog.md#L638).</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** FeltKit now holds one order service for printed goods. Three separate apps share its rules for pricing, payment and lost answers, and each keeps its own customers and orders.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- Nobody has held one of the prints or answered one of the calls, as far as these records show.
- An order has to go on after the customer has closed the application. [One project names this as its first obstacle.](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/docs/print-fulfillment/readiness.md#L34-L40)
- **Aspiration.** “Physically verified”, for anything at all.

## Where it meets the others

🟠 **Reality before representation.** The manual is not the world.<br>→ [When software says “done”, who goes back and looks?](who-looks.md) An answer is not a change.

🟣 **Unknown is an answer.** Half a coastline is reported, and not completed.<br>→ [When software says “done”, who goes back and looks?](who-looks.md) A lost reply is written down as “unknown”.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=What%20counts%20as%20done%20when%20it%20is%20a%20parcel%2C%20or%20a%20phone%20call%3F)** · [All five lines](../README.md#where-the-questions-meet)
