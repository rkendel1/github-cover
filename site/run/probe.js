// Puts the edited expression next to the original one, on numbers that no workbook here contains.
import { serve } from './serve.js';
const yours = (a, b) => __THE_LINE__;
const some = [0, 1, -1, 0.1, 0.2, 2.5, 19.99, 100, 999.5, -40, 1e4, 12345.67, 250000, 2e6, 3e7, 1e9, 1e12, -5e6];
serve({ differs: () => { for (const a of some) for (const b of some) { const y = yours(a, b); if (y !== a + b) return { a, b, original: a + b, yours: String(y) }; } return null; } });
