import test from 'node:test';
import assert from 'node:assert/strict';
import { clampGoal, dayNumber, grade, pending } from '../app/srs.js';
import { KANJI } from '../app/kanji.js';

const cards = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({ id }));
const NEW_PER_DAY = 5;
const ids = (list) => list.map((c) => c.id);

test('dayNumber muda à meia-noite local', () => {
  const night = dayNumber(new Date(2026, 11, 31, 23, 59));
  assert.equal(dayNumber(new Date(2026, 11, 31, 0, 1)), night);
  assert.equal(dayNumber(new Date(2027, 0, 1, 0, 1)), night + 1);
});

test('cartão novo: errei volta hoje, difícil amanhã, fácil em 3 dias', () => {
  assert.equal(grade(undefined, 'again', 100, 1).due, 100);
  assert.equal(grade(undefined, 'hard', 100, 1).due, 101);
  assert.equal(grade(undefined, 'easy', 100, 1).due, 103);
});

test('intervalo cresce com acertos e zera com erro', () => {
  const known = { first: 90, interval: 10, due: 100, last: 1 };
  assert.equal(grade(known, 'easy', 100, 2).due, 125);
  assert.equal(grade(known, 'hard', 100, 2).due, 112);
  assert.equal(grade(known, 'again', 100, 2).interval, 0);
  assert.equal(grade(known, 'easy', 100, 2).first, 90);
});

test('difícil repetido nunca fica preso no mesmo intervalo', () => {
  const next = grade({ first: 1, interval: 1, due: 1, last: 1 }, 'hard', 1, 2);
  assert.equal(next.interval, 2);
});

test('limita os cartões novos por dia, contando os já vistos hoje', () => {
  assert.equal(pending(cards, {}, 100, NEW_PER_DAY).length, NEW_PER_DAY);
  const progress = { a: grade(undefined, 'easy', 100, 1) };
  assert.equal(pending(cards, progress, 100, NEW_PER_DAY).length, NEW_PER_DAY - 1);
  assert.deepEqual(ids(pending(cards, progress, 101, NEW_PER_DAY)), ['b', 'c', 'd', 'e', 'f']);
});

test('ordem: revisões antigas, novos, e erros de hoje no fim', () => {
  const progress = {
    a: grade(undefined, 'again', 100, 5),
    b: { first: 90, interval: 3, due: 99, last: 1 },
    c: { first: 90, interval: 30, due: 120, last: 1 },
  };
  const order = ids(pending(cards, progress, 100, NEW_PER_DAY));
  assert.equal(order[0], 'b');
  assert.equal(order.at(-1), 'a');
  assert.ok(!order.includes('c'));
});

test('meta diária define quantos novos aparecem', () => {
  assert.equal(pending(cards, {}, 100, 2).length, 2);
  assert.equal(pending(cards, {}, 100, 50).length, cards.length);
});

test('meta aceita só inteiros de 1 a 50', () => {
  assert.equal(clampGoal('12'), 12);
  assert.equal(clampGoal('0'), 1);
  assert.equal(clampGoal('999'), 50);
  assert.equal(clampGoal('3.7'), 3);
  assert.equal(clampGoal(''), null);
  assert.equal(clampGoal('abc'), null);
});

test('com 4 lições esperando teste, testa antes de ensinar mais', () => {
  const progress = {};
  for (const [i, id] of ['a', 'b', 'c'].entries()) progress[id] = grade(undefined, 'again', 100, i);
  assert.equal(pending(cards, progress, 100, 50)[0].id, 'd');
  progress.d = grade(undefined, 'again', 100, 9);
  assert.equal(pending(cards, progress, 100, 50)[0].id, 'a');
});

test('kanjis são únicos, completos e todo exemplo contém o kanji', () => {
  assert.equal(new Set(KANJI.map((k) => k.id)).size, KANJI.length);
  assert.equal(new Set(KANJI.map((k) => k.keyword)).size, KANJI.length);
  for (const k of KANJI) {
    assert.ok(k.keyword && k.story && k.words.length >= 2, k.id);
    for (const w of k.words) {
      assert.ok(w.text.includes(k.id), w.text + ' sem ' + k.id);
      assert.match(w.kana, /^[ぁ-ゖー]+$/, w.text);
      assert.ok(w.romaji && w.meaning, w.text);
    }
  }
});

test('peças que são kanjis da lista são ensinadas antes', () => {
  const order = new Map(KANJI.map((k, i) => [k.id, i]));
  for (const k of KANJI) for (const p of k.parts) {
    assert.ok(p.name, k.id);
    if (order.has(p.glyph)) assert.ok(order.get(p.glyph) < order.get(k.id), p.glyph + ' depois de ' + k.id);
  }
});
