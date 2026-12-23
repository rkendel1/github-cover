// The original test file of xls-intel, with the original engine under it.
import { place } from '../stand-ins/files.js';
import { names, run } from '../stand-ins/test.js';
import { serve, tell } from './serve.js';
serve({
  load: async (files) => { for (const [path, bytes] of Object.entries(files)) place(path, bytes); await import('../../originals/xls-intel/tests/engine.test.ts'); return names(); },
  test: (only) => run((n) => !only || only.includes(n), tell),
});
