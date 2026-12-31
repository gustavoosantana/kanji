import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../app/kanji.js';
import { grade } from '../app/srs.js';
import { logAnswer, summary } from '../app/stats.js';

const rec = (ok, bad, due = 101) => ({ first: 1, interval: 1, due, last: 1, ok, bad });
const empty = { progress: {}, meaning: {}, reading: {}, typing: {}, writing: {}, days: {} };

test('grade conta acertos e erros, mas a lição não é erro', () => {
  const lesson = grade(undefined, 'learn', 100, 1);
  assert.deepEqual([lesson.due, lesson.ok, lesson.bad], [100, 0, 0]);
  const wrong = grade(lesson, 'again', 100, 2);
  assert.deepEqual([wrong.ok, wrong.bad], [0, 1]);
  assert.deepEqual([grade(wrong, 'hard', 100, 3).ok, grade(wrong, 'easy', 100, 3).bad], [1, 1]);
});

test('resumo por habilidade, com os kanjis mais fracos primeiro', () => {
  const s = summary({ ...empty, reading: { 花火: rec(1, 3), 花: rec(4, 0), 水: rec(5, 1) } }, KANJI, 100);
  const reading = s.skills.find((x) => x.skill === 'reading');
  assert.deepEqual([reading.asked, reading.percent], [14, 71]);
  assert.deepEqual(reading.weak, ['火', '花', '水']);
  const meaning = s.skills.find((x) => x.skill === 'meaning');
  assert.deepEqual([meaning.asked, meaning.percent, meaning.weak], [0, null, []]);
});

test('conta revisões de amanhã e dias estudados na semana', () => {
  const s = summary({ ...empty, progress: { 日: rec(1, 0, 101), 月: rec(1, 0, 105), 火: rec(1, 0, 90) }, days: { 100: 3, 95: 1, 80: 9 } }, KANJI, 100);
  assert.equal(s.tomorrow, 2);
  assert.equal(s.daysThisWeek, 2);
  assert.equal(s.answersToday, 3);
});

test('registro diário soma e descarta dias com mais de um ano', () => {
  assert.deepEqual(logAnswer({ 100: 1, 600: 2 }, 600), { 600: 3 });
});
