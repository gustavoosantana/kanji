// Gera app/strokes.js com os traços do KanjiVG para os kanjis da lista.
// Rode de novo ao acrescentar kanjis: node tools/strokes.js
import { writeFile } from 'node:fs/promises';
import { KANJI } from '../app/kanji.js';

const BASE = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/';

async function strokesOf(id) {
  const code = id.codePointAt(0).toString(16).padStart(5, '0');
  const response = await fetch(`${BASE}${code}.svg`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`);
  const paths = [...(await response.text()).matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((m) => m[1]);
  if (!paths.length || !paths.every((d) => /^M[\d\sMmCcSs.,-]+$/.test(d))) throw new Error(`${id}: traços inesperados`);
  return [id, paths];
}

const entries = await Promise.all(KANJI.map((k) => strokesOf(k.id)));
await writeFile(new URL('../app/strokes.js', import.meta.url), `// Gerado por tools/strokes.js. Traços na ordem de escrita, em um quadro de 109 x 109.
// KanjiVG, copyright Ulrich Apel, licença Creative Commons BY-SA 3.0: https://kanjivg.tagaini.net
// Este arquivo segue a mesma licença.
export const STROKES = {
${entries.map(([id, paths]) => `  ${id}: ${JSON.stringify(paths)},`).join('\n')}
};
`);
console.log(`${entries.length} kanjis`);
