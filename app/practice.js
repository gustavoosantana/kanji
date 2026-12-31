// Treino de palavras (significado, leitura e escrita): escolhe as palavras e monta as opções. Não depende da tela.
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
const WORDS = KANJI.flatMap((k) => k.words);
const CORES = WORDS.map(split);

/**
 * Quatro leituras embaralhadas, uma certa. As erradas trocam só a parte em kanji,
 * para que o hiragana visível não entregue a resposta.
 */
export function readingChoices(word, random = Math.random) {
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

// "chuva forte" e "chuva" dividem um começo de palavra: juntas, as opções ficariam ambíguas.
const stems = (meaning) => meaning.replace(/\(.*?\)/g, '').split(/[\s,]+/)
  .filter((t) => t.length >= 3).map((t) => t.slice(0, 4).toLowerCase());

/** Quatro significados embaralhados, um certo. */
export function meaningChoices(word, random = Math.random) {
  const own = stems(word.meaning);
  const chars = split(word).kanji;
  const shares = (w) => [...split(w).kanji].some((c) => chars.includes(c));
  const wrong = new Set(shuffle(WORDS, random)
    .filter((w) => w.meaning !== word.meaning && !stems(w.meaning).some((s) => own.includes(s)))
    .sort((a, b) => shares(b) - shares(a))
    .map((w) => w.meaning));
  return shuffle([word.meaning, ...[...wrong].slice(0, 3)], random);
}

const isKana = (c) => /[ぁ-ゖ]/.test(c);

/** Dá para pedir a escrita se todos os kanjis da palavra já foram vistos. */
export function writable(word, progress) {
  return [...word.text].every((c) => isKana(c) || progress[c]);
}

/**
 * Perguntas da sessão: vencidas, depois nunca treinadas, depois as que venceriam antes.
 * pools: { habilidade: palavras }. Evita repetir a palavra, porque uma resposta entrega a outra.
 */
export function session(pools, state, today, random = Math.random, size = 10) {
  const due = ({ word, skill }) => state[skill][word.text]?.due ?? today + 0.5;
  const all = shuffle(Object.entries(pools)
    .flatMap(([skill, words]) => words.map((word) => ({ skill, word }))), random)
    .sort((a, b) => due(a) - due(b));
  const used = new Set();
  const first = all.filter(({ word }) => !used.has(word.text) && used.add(word.text));
  return [...first, ...all.filter((q) => !first.includes(q))].slice(0, size);
}

/** Acertar antes da hora não adia a próxima revisão; errar sempre traz de volta. */
export function gradePractice(state, correct, today, now) {
  if (correct && state?.due > today) return { ...state, ok: (state.ok ?? 0) + 1, bad: state.bad ?? 0 };
  return grade(state, correct ? 'easy' : 'again', today, now);
}

const ROWS = {
  '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと',
  d: 'だぢづでど', n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ',
};
const SOUNDS = { や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa', を: 'o', ん: 'n', '。': '.', '、': ',' };
for (const [consonant, row] of Object.entries(ROWS)) {
  [...row].forEach((kana, i) => { SOUNDS[kana] = consonant + 'aiueo'[i]; });
}
Object.assign(SOUNDS, { し: 'shi', じ: 'ji', ち: 'chi', ぢ: 'ji', つ: 'tsu', づ: 'zu', ふ: 'fu' });
const SMALL = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

const PARTICLES = { は: 'wa', へ: 'e' };

/** Hiragana para romaji, com traço nas vogais longas (おう → ō). Aceita frases separadas por espaços. */
export function toRomaji(text) {
  return text.split(' ').map((w) => PARTICLES[w] ?? wordToRomaji(w)).join(' ');
}

function wordToRomaji(kana) {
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
    if (out.endsWith('n') && /^[aiueoy]/.test(sound)) out += '’'; // てんいん é ten’in, não te-nin
    out += double ? (sound.startsWith('ch') ? 't' : sound[0]) + sound : sound;
    double = false;
  }
  return out.replace(/o[ou]/g, 'ō').replace(/uu/g, 'ū');
}

// Romaji para hiragana, como no teclado: quebra em sílabas, a mais longa primeiro.
const SYLLABLES = {};
for (const [consonant, row] of Object.entries(ROWS)) {
  [...row].forEach((kana, i) => { SYLLABLES[consonant + 'aiueo'[i]] = kana; });
}
for (const [kana, romaji] of Object.entries(SOUNDS)) if (/[ぁ-ゖ]/.test(kana) && !'をぢづ'.includes(kana)) SYLLABLES[romaji] = kana;
SYLLABLES.wo = 'を';
for (const kana of 'きぎしじちにひびぴみり') {
  for (const [small, vowel] of Object.entries(SMALL)) {
    const long = `${Object.keys(ROWS).find((c) => ROWS[c].includes(kana))}y${vowel}`;
    const base = SOUNDS[kana].slice(0, -1);
    SYLLABLES[long] = kana + small;
    SYLLABLES[base + (/(sh|ch|j)$/.test(base) ? '' : 'y') + vowel] = kana + small;
  }
}
const MACRONS = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ei', ō: 'ou' };

export function toHiragana(text) {
  let rest = text.normalize('NFC').toLowerCase().replace(/[\s-]/g, '')
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[āīūēō]/g, (c) => MACRONS[c]);
  let out = '';
  while (rest) {
    const syllable = [3, 2, 1].map((n) => rest.slice(0, n)).find((s) => SYLLABLES[s] && s !== 'n');
    if (syllable) {
      out += SYLLABLES[syllable];
      rest = rest.slice(syllable.length);
    } else if (/^n['’]?/.test(rest)) {
      out += 'ん';
      rest = rest.replace(/^n['’]?/, '');
    } else {
      out += /^([a-z])\1|^tch/.test(rest) ? 'っ' : rest[0];
      rest = rest.slice(1);
    }
  }
  return out;
}

/** 'right', 'wrong' ou 'almost' (só errou o tamanho de uma vogal). */
export function checkTyped(text, kana) {
  const typed = toHiragana(text);
  const macrons = text.normalize('NFC').toLowerCase().replace(/[\s-]/g, '').replace(/['’]/g, '');
  if (typed === kana || macrons === toRomaji(kana).replaceAll('’', '')) return 'right';
  const flat = (k) => toRomaji(k).normalize('NFD').replace(/\u0304/g, '');
  return typed && flat(typed) === flat(kana) ? 'almost' : 'wrong';
}
