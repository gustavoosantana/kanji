import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../app/kanji.js';
import { STROKES } from '../app/strokes.js';
import { checkTyped, gradePractice, meaningChoices, readingChoices, seenWords, session, toHiragana, toRomaji, writable } from '../app/practice.js';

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
    const options = readingChoices(word, seeded(seed));
    assert.equal(options.length, 4, word.text);
    assert.equal(new Set(options).size, 4, word.text);
    assert.equal(options.filter((o) => o === word.kana).length, 1, word.text);
  }
});

test('opções erradas mantêm o hiragana visível da palavra', () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const o of readingChoices(find('食べる'), seeded(seed))) assert.ok(o.endsWith('べる'), o);
    for (const o of readingChoices(find('お水'), seeded(seed))) assert.ok(o.startsWith('お'), o);
  }
});

test('a posição da resposta certa varia', () => {
  const places = new Set();
  for (let seed = 1; seed <= 40; seed++) places.add(readingChoices(find('花火'), seeded(seed)).indexOf('はなび'));
  assert.equal(places.size, 4);
});

test('sessão traz primeiro o que está vencido, depois novas, depois o resto', () => {
  const words = ['a', 'b', 'c', 'd'].map((text) => ({ text }));
  const state = { reading: { a: card(120), b: card(90), c: card(110) } };
  const run = (size) => session({ reading: words }, state, 100, seeded(1), size).map((q) => q.word.text);
  assert.deepEqual(run(10), ['b', 'd', 'c', 'a']);
  assert.equal(run(2).length, 2);
});

test('sessão mistura habilidades e só repete palavra quando falta outra', () => {
  const words = all.slice(0, 12);
  const state = { reading: {}, meaning: {}, writing: {} };
  const many = session({ reading: words, meaning: words, writing: words }, state, 100, seeded(3), 10);
  assert.equal(new Set(many.map((q) => q.word.text)).size, 10);
  assert.ok(new Set(many.map((q) => q.skill)).size > 1);
  const few = session({ reading: words.slice(0, 2), meaning: words.slice(0, 2) }, state, 100, seeded(3), 10);
  assert.equal(few.length, 4);
  assert.notEqual(few[0].word.text, few[1].word.text);
});

test('significado: 4 opções diferentes, uma certa e nenhuma errada parecida demais', () => {
  for (const word of all) for (let seed = 1; seed <= 20; seed++) {
    const options = meaningChoices(word, seeded(seed));
    assert.equal(new Set(options).size, 4, word.text);
    assert.equal(options.filter((o) => o === word.meaning).length, 1, word.text);
  }
  for (let seed = 1; seed <= 50; seed++) {
    assert.ok(!meaningChoices(find('森'), seeded(seed)).includes(find('森林').meaning));
    assert.ok(!meaningChoices(find('女の人'), seeded(seed)).includes(find('女性').meaning));
  }
});

test('só pede para escrever palavras com todos os kanjis já vistos', () => {
  assert.equal(writable(find('花火'), { 花: card(1) }), false);
  assert.equal(writable(find('花火'), { 花: card(1), 火: card(1) }), true);
  assert.equal(writable(find('食べる'), { 食: card(1) }), true);
  assert.equal(writable(find('日曜日'), Object.fromEntries(KANJI.map((k) => [k.id, card(1)]))), false);
});

test('todo kanji tem número de traços', () => {
  for (const k of KANJI) assert.ok(STROKES[k.id]?.length >= 1, k.id);
  assert.equal(Object.keys(STROKES).length, KANJI.length);
});

test('acerto antes da hora não adianta a revisão; erro sempre conta', () => {
  assert.equal(gradePractice(undefined, true, 100, 1).due, 103);
  assert.deepEqual(gradePractice(card(120), true, 100, 1), { ...card(120), ok: 1, bad: 0 });
  assert.equal(gradePractice(card(120), false, 100, 1).due, 100);
});

test('romaji gerado bate com o de todas as palavras da lista', () => {
  for (const w of all) assert.equal(toRomaji(w.kana), w.romaji.replaceAll(' ', ''), w.text);
});

test('opções erradas preferem palavras que dividem um kanji', () => {
  const isMonth = (o) => o.endsWith('がつ');
  for (let seed = 1; seed <= 20; seed++) {
    const wrong = readingChoices(find('一月'), seeded(seed)).filter((o) => o !== 'いちがつ');
    assert.ok(wrong.some(isMonth), wrong.join());
  }
});

test('digitação aceita hiragana e romaji de todas as palavras', () => {
  for (const w of all) {
    assert.equal(checkTyped(w.kana, w.kana), 'right', w.kana);
    assert.equal(checkTyped(w.romaji, w.kana), 'right', w.romaji);
  }
});

test('romaji vira hiragana como em um teclado', () => {
  const cases = { hanabi: 'はなび', nichiyoubi: 'にちようび', gakkou: 'がっこう', onna: 'おんな', shinbun: 'しんぶん',
    kyuujitsu: 'きゅうじつ', densha: 'でんしゃ', hon: 'ほん', josei: 'じょせい', tuti: 'つち', 'kon’ya': 'こんや', matcha: 'まっちゃ' };
  for (const [romaji, kana] of Object.entries(cases)) assert.equal(toHiragana(romaji), kana);
  assert.equal(toHiragana('ハナビ'), 'はなび');
});

test('digitação avisa quando só falta a vogal longa', () => {
  assert.equal(checkTyped('nichiyobi', 'にちようび'), 'almost');
  assert.equal(checkTyped(' Hanabi ', 'はなび'), 'right');
  assert.equal(checkTyped('hanami', 'はなび'), 'wrong');
  assert.equal(checkTyped('', 'はなび'), 'wrong');
});

test('ん antes de vogal ou y leva apóstrofo, mas digitar sem ele também vale', () => {
  assert.equal(toRomaji('てんいん'), 'ten’in');
  assert.equal(toRomaji('こんや'), 'kon’ya');
  assert.equal(toRomaji('ほんや です'), 'hon’ya desu');
  for (const typed of ['tenin', "ten'in", 'ten’in']) assert.equal(checkTyped(typed, 'てんいん'), 'right', typed);
});
