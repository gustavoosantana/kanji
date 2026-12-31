import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createBackup, normalize, parseBackup } from '../app/backup.js';

const progress = { 日: { first: 1, interval: 3, due: 4, last: 5 } };

test('backup salvo volta igual', () => {
  const state = normalize({ progress, stories: { 日: 'minha' }, reading: { 日本: progress.日 }, meaning: { 日: progress.日 }, writing: { 日: progress.日 }, typing: { 日: { ...progress.日, ok: 2, bad: 1 } }, days: { 20000: 7 }, skills: ['writing'], goal: 8, romaji: false, front: 'keyword' });
  assert.deepEqual(parseBackup(createBackup(state)), state);
});

test('recusa arquivo que não é backup do app', () => {
  for (const text of ['', 'oi', 'null', '[]', '{}', '{"app":"outro","version":1,"state":{}}', '{"app":"japan","version":1}']) {
    assert.equal(parseBackup(text), null, text);
  }
});

test('recusa backup de versão futura', () => {
  assert.equal(parseBackup('{"app":"japan","version":2,"state":{}}'), null);
});

test('normalize usa padrões e descarta dados corrompidos', () => {
  assert.deepEqual(normalize(null), { progress: {}, stories: {}, reading: {}, meaning: {}, writing: {}, typing: {}, days: {}, skills: ['meaning', 'reading', 'typing', 'writing'], romaji: true, goal: 5, front: 'kanji', lastBackup: null });
  const s = normalize({ progress: { ...progress, 月: { due: 'x' }, 火: null }, stories: { 日: 3 }, goal: 999, front: 'x' });
  assert.deepEqual(s.progress, progress);
  assert.deepEqual(s.stories, {});
  assert.equal(s.goal, 50);
  assert.equal(s.front, 'kanji');
});

test('service worker guarda todos os arquivos do app', () => {
  const app = new URL('../app/', import.meta.url);
  const sw = readFileSync(new URL('sw.js', app), 'utf8');
  for (const file of readdirSync(app)) {
    if (file !== 'sw.js') assert.ok(sw.includes(`'${file}'`), `${file} fora do sw.js`);
  }
});

test('normalize ignora habilidades desconhecidas e aceita nenhuma', () => {
  assert.deepEqual(normalize({ skills: ['x', 'reading'] }).skills, ['reading']);
  assert.deepEqual(normalize({ skills: [] }).skills, []);
});
