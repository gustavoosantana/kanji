import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../app/kanji.js';

test('kanjis e nomes não se repetem', () => {
  assert.equal(new Set(KANJI.map((k) => k.id)).size, KANJI.length);
  assert.equal(new Set(KANJI.map((k) => k.keyword)).size, KANJI.length);
});

test('peça que também é kanji da lista vem antes de quem a usa', () => {
  const seen = new Set();
  for (const k of KANJI) {
    for (const { glyph, name } of k.parts) {
      if (KANJI.some((x) => x.id === glyph)) assert.ok(seen.has(glyph), `${k.id} usa ${glyph}`);
      assert.ok([...glyph].length === 1 && name, k.id);
    }
    seen.add(k.id);
  }
});

test('a mesma palavra tem sempre a mesma leitura e o mesmo significado', () => {
  const known = new Map();
  for (const w of KANJI.flatMap((k) => k.words)) {
    assert.deepEqual(known.get(w.text) ?? w, w);
    known.set(w.text, w);
  }
});
