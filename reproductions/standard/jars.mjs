// Moves coins from one jar to the other, one at a time, until somebody kills this process.
// It says that a coin has moved only when the store has confirmed it.
//   node jars.mjs <folder>          moves coins without end, and prints how many have moved
//   node jars.mjs <folder> look     prints both jars
import { writeSync } from 'node:fs';
import { createFeltDB, defineStateContract, field } from '@feltdb/core';
const [folder, look] = process.argv.slice(2), COINS = 1_000_000, say = (what) => writeSync(1, `${what}\n`);
const contract = defineStateContract({ name: 'jars', version: 1, collections: { jars: { fields: { coins: field.number({ required: true }) } } } });
const db = createFeltDB({ namespace: 'jars', path: folder, contract }), jars = db.collection('jars');
const inJar = async (name) => (await jars.get(name))?.coins;

if (look) { say(JSON.stringify({ left: await inJar('left'), right: await inJar('right') })); process.exit(0); }

const keep = (left, right) => db.transaction((t) => { t.collection('jars').insert({ coins: left }, 'left'); t.collection('jars').insert({ coins: right }, 'right'); });
let moved = (await inJar('right')) ?? 0;
for (;;) {
  moved += 1;
  await keep(COINS - moved, moved);
  say(moved);
}
