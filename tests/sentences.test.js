import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../app/kanji.js';
import { toRomaji } from '../app/practice.js';
import { SENTENCES, needsReading } from '../app/sentences.js';

const words = [...new Map(KANJI.flatMap((k) => k.words).map((w) => [w.text, w])).values()];

test('toda palavra tem frase, e a frase usa a palavra com a mesma leitura', () => {
  assert.deepEqual(Object.keys(SENTENCES).sort(), words.map((w) => w.text).sort());
  for (const w of words) {
    const s = SENTENCES[w.text];
    const kanji = w.text.match(/[一-龠]+/)[0];
    const stem = w.kana.slice(w.text.indexOf(kanji));
    const piece = s.pieces.find((p) => p.kana && p.text === kanji && stem.startsWith(p.kana));
    assert.ok(piece, w.text);
    assert.ok(s.meaning, w.text);
  }
});

test('romaji das frases não deixa sobrar japonês', () => {
  for (const [word, s] of Object.entries(SENTENCES)) assert.match(toRomaji(s.spaced), /^[a-zāīūēō’ ,.]+$/, word);
  assert.equal(toRomaji(SENTENCES['花火'].spaced), 'kawa de hanabi o mimashita.');
  assert.equal(toRomaji(SENTENCES['一月'].spaced), 'ichigatsu wa samui desu.');
  assert.equal(toRomaji(SENTENCES['学校'].spaced), 'gakkō wa yama no ue desu.');
});

test('a leitura some só quando todos os kanjis do pedaço foram vistos', () => {
  assert.equal(needsReading({ text: '花火', kana: 'はなび' }, { 花: {} }), true);
  assert.equal(needsReading({ text: '花火', kana: 'はなび' }, { 花: {}, 火: {} }), false);
  assert.equal(needsReading({ text: 'です。' }, {}), false);
});
