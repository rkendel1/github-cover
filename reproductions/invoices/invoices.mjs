// The whole application. It says what an invoice is, who has to do what, and in which order.
// It does not say which store keeps the records, which service moves the money, or who checks permission.
import { s } from '@appport/schema';
import { AppPortError } from '@appport/protocol';
import { defineCapability, effectFailed } from '@appport/core';

const Invoice = s.object({
  id: s.string(), supplier: s.string(), amount: s.number(), by: s.string(), status: s.enum(['submitted', 'approved', 'paying', 'paid']),
  note: s.optional(s.string()), service: s.optional(s.string()), __version: s.number(),
});
const Id = s.object({ id: s.string() }), no = (why) => { throw new AppPortError('CONFLICT', why); };
const operation = (name, input, handler, more = {}) => 
  defineCapability({ name: `invoices.${name}`, version: 1, authorization: [`invoices.${name}`], effect: 'consequential', input, output: Invoice, handler, ...more });

export const application = [
  operation('submit', s.object({ supplier: s.string({ minLength: 1 }), amount: s.number({ minimum: 0.01 }) }), async ({ supplier, amount }, { principal, services: { records } }) =>
    records.add({ supplier, amount, status: 'submitted', by: principal.id })),

  operation('suggest', s.object({ id: s.string(), text: s.string({ maxLength: 300 }) }), async ({ id, text }, { services: { records } }) => {
    const invoice = await records.get(id);
    return records.change(invoice, { note: text }); // Words about the invoice. Its status stays what it was.
  }),

  operation('approve', Id, async ({ id }, { principal, services: { records } }) => {
    const invoice = await records.get(id);
    if (invoice.status !== 'submitted') no(`It is already ${invoice.status}.`);
    if (invoice.by === principal.id) no('Whoever submits an invoice cannot approve it.');
    return records.change(invoice, { status: 'approved' });
  }),

  operation('pay', Id, async ({ id }, { effect, services: { records, payments } }) => {
    let invoice = await records.get(id);
    if (invoice.status !== 'approved') no(`It is ${invoice.status}. Only an approved invoice can be paid.`);
    const service = await payments.find();                         // Which product pays? Not a question for this file.
    invoice = await records.change(invoice, { status: 'paying', service: service.id });
    await effect.begin({ invoice: id, service: service.name }); // Written down before anything happens.
    const answer = await service.pay({ invoice: id, amount: invoice.amount });
    if (answer.refused) { await records.change(invoice, { status: 'approved' }); throw effectFailed('CONFLICT', answer.refused); }
    return records.change(invoice, { status: 'paid' });
  }, { idempotency: 'supported' }),

  // After silence: ask what happened, and only then decide. Never pay again to find out.
  operation('settle', Id, async ({ id }, { services: { records, payments } }) => {
    const invoice = await records.get(id);
    if (invoice.status !== 'paying') no(`Nothing is open. It is ${invoice.status}.`);
    const found = await payments.named(invoice.service).look(id); // The one that was asked to pay.
    return records.change(invoice, { status: found ? 'paid' : 'approved' });
  }),
];
