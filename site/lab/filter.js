// Experiment D: the Randy filter. Rules, not judgment. Each finding quotes the words that caused it.
const find = (t, re) => [...t.matchAll(re)].map((m) => m[0].trim());
const uniq = (a) => [...new Set(a.map((x) => x.toLowerCase()))];
const PARTS = /\b(kubernetes|k8s|kafka|rabbitmq|redis|elasticsearch|vector (?:database|db|store)|pinecone|graphql|service mesh|istio|microservices?|event sourcing|cqrs|data lake|snowflake|spark|airflow|terraform|serverless|lambda|sidecar|api gateway|blockchain|knowledge graph|agents? (?:framework|orchestrat\w+)|multi-agent|langchain|temporal|postgres(?:ql)?|mysql|mongo(?:db)?|dynamodb|queue|cdn|websockets?)\b/gi;
const MODEL = /\b(ai|a\.i\.|llms?|gpt\S*|claude|gemini|language models?|agents?|chatbot|machine learning|model)\b/i;
const FIXED = /\b(approv\w*|charg\w*|refund\w*|pay(?:s|ment|ments|out)?|calculat\w*|total\w*|tax\w*|invoic\w*|permission\w*|authori[sz]\w*|delet\w*|deploy\w*|migrat\w*|schedul\w*|rout(?:e|es|ing)|validat\w*|sort\w*|balance\w*|price|pricing)\b/gi;
const FUZZY = /\b(summari[sz]\w*|interpret\w*|classif\w*|understand\w*|draft\w*|rewrit\w*|translat\w*|extract\w*|free.?text|natural language|handwrit\w*|transcri\w*|sentiment|unstructured|ambiguous|messy|describe\w*|search\w* by meaning)\b/gi;
export function filter(text) {
  const t = text.replace(/\s+/g, ' ').trim(), s = t.match(/[^.!?]+[.!?]*/g) ?? [], out = [];
  const add = (kind, title, quotes, ask) => out.push({ kind, title, quotes: uniq(quotes).slice(0, 5), ask });
  const claims = find(t, /\b(infinite(?:ly)?|seamless(?:ly)?|obviously|everyone|nobody|always|never fails?|guarantee[sd]?|10x|100x|revolutioni[sz]\w*|scal(?:es|able|e) (?:to millions|infinitely|globally)|to millions|zero downtime|real.?time|enterprise.?grade|world.?class|cutting.?edge|best.?in.?class|fully autonomous|will (?:replace|save|reduce|increase|eliminate) [\w ]{0,28})/gi);
  if (claims.length) add('assumption', 'You are assuming this', claims, 'What have you seen that makes you believe it? If the answer is nothing yet, call it a hypothesis and design the test.');
  if (!/\b(test\w*|measur\w*|benchmark\w*|evidence|trial|pilot|prototype|experiment\w*|interview\w*|\d+ (?:users|customers|people|teams|requests|invoices|orders))\b/i.test(t)) add('evidence', 'There is no evidence here', [], 'You never say how you would know that it works, or who has the problem today. Write that before the architecture.');
  const parts = uniq(find(t, PARTS));
  if (parts.length >= 4) add('complexity', `${parts.length} moving parts before there is a result`, parts, 'Take them away one at a time. Keep a part only if you can name what breaks without it.');
  // A sentence about "it" is about the model if the sentence before it was, unless it says that code or a person does the work.
  const near = s.filter((x, i) => (MODEL.test(x) || (/^\s*(it|they)\b/i.test(x) && MODEL.test(s[i - 1] ?? ''))) && !/\b(code|rules?|deterministic\w*|a person|people)\b/i.test(x));
  const fixed = near.flatMap((x) => find(x, FIXED));
  if (fixed.length) add('deterministic', 'A model is close to work that has one right answer', fixed, 'Let the model propose. Ordinary code should check the proposal, and carry it out the same way every time.');
  const fuzzy = find(t, FUZZY);
  if (fuzzy.length) add('uncertainty', MODEL.test(t) ? 'This is where a model earns its place' : 'This part is uncertain, and code will struggle', fuzzy, 'The input is ambiguous and there is no fixed procedure for it. Keep the source next to every output, so a person can check.');
  else if (MODEL.test(t)) add('uncertainty', 'No uncertainty here that needs a model', find(t, new RegExp(MODEL.source, 'gi')), 'Remove the model from the description. If the product still makes sense, you may not need it. If nothing is left, you have a wrapper.');
  const acts = MODEL.test(t) && /\b(automatically|autonomous\w*|on (?:its|their) own|decides?|handles? everything|takes? action)\b/i.test(t);
  if (acts && !/\b(approv\w+ by|person approves|human|review\w*|audit\w*|permission\w*|sign.?off)\b/i.test(t)) add('ownership', 'Nobody owns the action', find(t, /\b(automatically|autonomous\w*|on (?:its|their) own|decides?|handles? everything|takes? action)\b/gi), 'When it does the wrong thing, whose authority did it use? Name who allows it, who carries it out, and where the record is.');
  const sync = find(t, /\b(sync(?:s|ed|ing|hroni[sz]\w*)?|both databases|replicat\w*|copies? (?:of|the) [\w ]{0,20}|cache[sd]?|mirror\w*)\b/gi);
  if (sync.length && !/\bsource of truth|authoritative|owns the\b/i.test(t)) add('ownership', 'Two places may both think they are right', sync, 'Pick the one that is authoritative and say so. Everything else is a copy that you must be able to throw away.');
  return { words: t.split(' ').filter(Boolean).length, findings: out };
}
export const examples = {
  'A support agent that does everything': 'An autonomous AI agent that handles everything in customer support. It decides when to refund, automatically issues the payment, and syncs the result between our CRM and billing. It runs on Kubernetes with Kafka, Redis and a vector database, and will scale to millions of users.',
  'A receipt reader': 'People photograph messy receipts. A language model extracts the merchant and the amounts, and a person confirms them. Code calculates the total and stores it in Postgres, which is the source of truth. We tested the idea with 12 people who do this by hand every week.',
  'This profile': 'A GitHub profile where visitors re-run code from other repositories. A workflow downloads the code, breaks one line, and runs it again. The weekly result is written to one file, which is the source of truth. A small language model can write an answer from the sources, and nothing checks whether it is true.',
};
