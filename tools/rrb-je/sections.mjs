// The function sections() of assets/js/result.js. That file needs a browser, so the function is cut out of its text.
import { readFileSync } from 'node:fs';
const text = readFileSync(new URL('../../assets/js/result.js', import.meta.url), 'utf8');
const body = /export function sections\(qs, full\) \{[\s\S]+?\n\}/.exec(text)[0].replace('export ', '');
export const sections = new Function(`const uniq = a => [...new Set(a)]; ${body} return sections;`)();
