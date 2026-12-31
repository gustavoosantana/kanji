// Confere kanjis, palavras e frases com os dicionários JMdict e KANJIDIC2, do EDRDG (https://www.edrdg.org).
// Uso: node tools/check.js <pasta com JMdict_e.gz e kanjidic2.xml.gz> [--glosses]
// --glosses mostra os significados em inglês, para revisar a tradução.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { KANJI } from '../app/kanji.js';
import { SENTENCES } from '../app/sentences.js';
import { STROKES } from '../app/strokes.js';

const dir = process.argv[2];
const glosses = process.argv.includes('--glosses');
const xml = async (name) => gunzipSync(await readFile(join(dir, name))).toString('utf8');
const all = (text, tag) => [...text.matchAll(new RegExp(`<${tag}(?: [^>]*)?>([^<]*)</${tag}>`, 'g'))].map((m) => m[1]);
const [jmdict, kanjidic] = await Promise.all([xml('JMdict_e.gz'), xml('kanjidic2.xml.gz')]);

// "escrita|leitura" → entradas em que as duas valem juntas
const entries = new Map();
for (const [, body] of jmdict.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
  const kebs = all(body, 'keb');
  for (const [r] of body.matchAll(/<r_ele>[\s\S]*?<\/r_ele>/g)) {
    if (r.includes('<re_nokanji/>')) continue;
    const only = all(r, 're_restr');
    const kana = all(r, 'reb')[0];
    for (const keb of only.length ? only : kebs) {
      const key = `${keb}|${kana}`;
      const entry = {
        common: /<(ke|re)_pri>/.test(body),
        odd: /&(iK|rK|ik|ok|sk|oK);/.test(body.match(new RegExp(`<keb>${keb}</keb>[\\s\\S]*?</k_ele>`))?.[0] + r),
        senses: [...body.matchAll(/<sense>[\s\S]*?<\/sense>/g)].slice(0, 3).map((s) => all(s[0], 'gloss').slice(0, 3).join(', ')),
      };
      entries.set(key, [...(entries.get(key) ?? []), entry]);
    }
  }
}
const characters = new Map([...kanjidic.matchAll(/<character>([\s\S]*?)<\/character>/g)].map(([, c]) => [all(c, 'literal')[0], {
  strokes: Number(all(c, 'stroke_count')[0]),
  kun: [...c.matchAll(/r_type="ja_kun">([^<]+)/g)].map((m) => m[1].replaceAll('-', '')),
  meanings: [...c.matchAll(/<meaning>([^<]+)/g)].map((m) => m[1]),
  pt: [...c.matchAll(/<meaning m_lang="pt">([^<]+)/g)].map((m) => m[1]),
}]));

const problems = [];
for (const k of KANJI) {
  const c = characters.get(k.id);
  if (c.strokes !== STROKES[k.id]?.length) problems.push(`${k.id}: ${STROKES[k.id]?.length} traços, dicionário diz ${c.strokes}`);
  if (glosses) console.log(`\n${k.id} "${k.keyword}" ← ${c.meanings.slice(0, 5).join(', ')} | pt: ${c.pt.slice(0, 5).join(', ')}`);
  for (const w of k.words) {
    const found = entries.get(`${w.text}|${w.kana}`);
    if (!found) problems.push(`${w.text} (${w.kana}): não está no dicionário`);
    else if (!found.some((e) => e.common)) problems.push(`${w.text} (${w.kana}): não é marcada como comum`);
    else if (found.every((e) => e.odd)) problems.push(`${w.text} (${w.kana}): escrita ou leitura rara`);
    if (glosses) console.log(`  ${w.text} ${w.kana} "${w.meaning}" ← ${(found ?? []).map((e) => e.senses.join(' / ')).join(' || ')}`);
  }
}

// Nas frases: a leitura existe como palavra, ou como raiz de verbo ou adjetivo (言{い}います → い.う).
for (const [word, { pieces }] of Object.entries(SENTENCES)) {
  for (const { text, kana } of pieces) {
    if (!kana || entries.has(`${text}|${kana}`)) continue;
    if (characters.get(text)?.kun.some((r) => r.split('.')[0] === kana)) continue;
    problems.push(`frase de ${word}: ${text} lido ${kana}, conferir à mão`);
  }
}
console.log(`\n${KANJI.length} kanjis, ${new Set(KANJI.flatMap((k) => k.words.map((w) => w.text))).size} palavras, ${problems.length} avisos`);
console.log(problems.join('\n'));
