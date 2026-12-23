// The original decision runtime of browser-agent-runtime, with its original test file. The probabilities are supplied: no model runs.
import '../../originals/browser-agent-runtime/tests/optionMass.test.ts';
import { LOW_OPTION_MASS_THRESHOLD } from '../../originals/browser-agent-runtime/src/runtime/DecisionRuntime.ts';
import { WebLLMDecisionRuntime } from '../../originals/browser-agent-runtime/src/runtime/WebLLMDecisionRuntime.ts';
import { run } from '../stand-ins/test.js';
import { serve } from './serve.js';
serve({
  decide: async (input, slot) => {
    const top = slot.filter((t) => t.p > 0).map((t) => ({ token: t.token, logprob: Math.log(t.p) })).sort((a, b) => b.logprob - a.logprob), first = top[0];
    const engine = { reload: async () => {}, chat: { completions: { create: async () => ({ choices: [{ logprobs: { content: [{ ...first, top_logprobs: top }] } }] }) } } };
    const { selected, probabilities, trace } = await new WebLLMDecisionRuntime({ createEngine: async () => engine }).decide(input);
    return { selected, probabilities, optionMass: trace.optionMass, low: trace.lowOptionMass, status: trace.probabilityStatus, threshold: LOW_OPTION_MASS_THRESHOLD };
  },
  test: () => run(),
});
