// Treino de leitura: escolhe as palavras e monta as opções. Não depende da tela.
import { KANJI } from './kanji.js';
import { grade } from './srs.js';

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Palavras dos kanjis que a pessoa já estudou, sem repetição. */
export function seenWords(kanji, progress) {
  const words = kanji.filter((k) => progress[k.id]).flatMap((k) => k.words);
  return [...new Map(words.map((w) => [w.text, w])).values()];
}

// Separa o hiragana visível da parte em kanji: 食べる → '' + 食(た) + べる.
function split({ text, kana }) {
  const [, before, kanji, after] = text.match(/^([ぁ-ゖ]*)(.*?)([ぁ-ゖ]*)$/);
  return { before, kanji, after, core: kana.slice(before.length, kana.length - after.length) };
}
const CORES = KANJI.flatMap((k) => k.words).map(split);

/**
 * Quatro leituras embaralhadas, uma certa. As erradas trocam só a parte em kanji,
 * para que o hiragana visível não entregue a resposta.
 */
export function choices(word, random = Math.random) {
  const { before, kanji, after, core } = split(word);
  const distance = (c) =>
    Math.abs(c.core.length - core.length) + 2 * Math.abs(c.kanji.length - kanji.length)
    - ([...c.kanji].some((k) => kanji.includes(k)) ? 3 : 0); // 一月 × 二月 confunde mais
  const wrong = new Set();
  const candidates = shuffle(CORES.filter((c) => c.kanji !== kanji), random)
    .sort((a, b) => distance(a) - distance(b));
  for (const c of candidates) {
    if (wrong.size === 3) break;
    if (c.core !== core) wrong.add(before + c.core + after);
  }
  return shuffle([word.kana, ...wrong], random);
}

/** Palavras da sessão: vencidas, depois nunca treinadas, depois as que venceriam antes. */
export function session(words, reading, today, random = Math.random, size = 10) {
  const due = (w) => reading[w.text]?.due ?? today + 0.5;
  return shuffle(words, random).sort((a, b) => due(a) - due(b)).slice(0, size);
}

/** Acertar antes da hora não adia a próxima revisão; errar sempre traz de volta. */
export function gradeReading(state, correct, today, now) {
  if (correct && state?.due > today) return state;
  return grade(state, correct ? 'easy' : 'again', today, now);
}

const ROWS = {
  '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと',
  d: 'だぢづでど', n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ',
};
const SOUNDS = { や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa', を: 'o', ん: 'n' };
for (const [consonant, row] of Object.entries(ROWS)) {
  [...row].forEach((kana, i) => { SOUNDS[kana] = consonant + 'aiueo'[i]; });
}
Object.assign(SOUNDS, { し: 'shi', じ: 'ji', ち: 'chi', ぢ: 'ji', つ: 'tsu', づ: 'zu', ふ: 'fu' });
const SMALL = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

/** Hiragana para romaji, com traço nas vogais longas (おう → ō). */
export function toRomaji(kana) {
  let out = '';
  let double = false;
  for (const c of kana) {
    if (c === 'っ') { double = true; continue; }
    if (SMALL[c]) {
      const base = out.slice(0, -1); // tira o "i" de "ki", "shi"...
      out = base + (/(sh|ch|j)$/.test(base) ? '' : 'y') + SMALL[c];
      continue;
    }
    const sound = SOUNDS[c] ?? c;
    out += double ? (sound.startsWith('ch') ? 't' : sound[0]) + sound : sound;
    double = false;
  }
  return out.replace(/o[ou]/g, 'ō').replace(/uu/g, 'ū');
}
