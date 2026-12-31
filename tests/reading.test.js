import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../app/kanji.js';
import { choices, gradeReading, seenWords, session, toRomaji } from '../app/reading.js';

const card = (due) => ({ first: 1, interval: 3, due, last: 1 });
const all = seenWords(KANJI, Object.fromEntries(KANJI.map((k) => [k.id, card(1)])));
const find = (text) => all.find((w) => w.text === text);

// Sorteio repetível para os testes.
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

test('só entram palavras de kanjis já vistos, sem repetir', () => {
  assert.deepEqual(seenWords(KANJI, {}), []);
  assert.deepEqual(seenWords(KANJI, { 水: card(1) }).map((w) => w.text), ['水', '水曜日', 'お水']);
  assert.equal(new Set(all.map((w) => w.text)).size, all.length);
});

test('toda palavra tem 4 opções diferentes e só uma certa', () => {
  for (const word of all) for (let seed = 1; seed <= 20; seed++) {
    const options = choices(word, seeded(seed));
    assert.equal(options.length, 4, word.text);
    assert.equal(new Set(options).size, 4, word.text);
    assert.equal(options.filter((o) => o === word.kana).length, 1, word.text);
  }
});

test('opções erradas mantêm o hiragana visível da palavra', () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const o of choices(find('食べる'), seeded(seed))) assert.ok(o.endsWith('べる'), o);
    for (const o of choices(find('お水'), seeded(seed))) assert.ok(o.startsWith('お'), o);
  }
});

test('a posição da resposta certa varia', () => {
  const places = new Set();
  for (let seed = 1; seed <= 40; seed++) places.add(choices(find('花火'), seeded(seed)).indexOf('はなび'));
  assert.equal(places.size, 4);
});

test('sessão traz primeiro o que está vencido, depois novas, depois o resto', () => {
  const words = ['a', 'b', 'c', 'd'].map((text) => ({ text }));
  const reading = { a: card(120), b: card(90), c: card(110) };
  assert.deepEqual(session(words, reading, 100, seeded(1), 10).map((w) => w.text), ['b', 'd', 'c', 'a']);
  assert.equal(session(words, reading, 100, seeded(1), 2).length, 2);
});

test('acerto antes da hora não adianta a revisão; erro sempre conta', () => {
  assert.equal(gradeReading(undefined, true, 100, 1).due, 103);
  assert.deepEqual(gradeReading(card(120), true, 100, 1), card(120));
  assert.equal(gradeReading(card(120), false, 100, 1).due, 100);
});

test('romaji gerado bate com o de todas as palavras da lista', () => {
  for (const w of all) assert.equal(toRomaji(w.kana), w.romaji.replaceAll(' ', ''), w.text);
});

test('opções erradas preferem palavras que dividem um kanji', () => {
  const months = ['にがつ', 'さんがつ', 'ごがつ'];
  for (let seed = 1; seed <= 20; seed++) {
    const wrong = choices(find('一月'), seeded(seed)).filter((o) => o !== 'いちがつ');
    assert.ok(wrong.some((o) => months.includes(o)), wrong.join());
  }
});
