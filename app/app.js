import { createBackup, normalize, parseBackup } from './backup.js';
import { KANJI } from './kanji.js';
import { choices, gradeReading, seenWords, session, toRomaji } from './reading.js';
import { clampGoal, dayNumber, grade, pending } from './srs.js';

const $ = (id) => document.getElementById(id);
const STORE = 'japan.v1';

function load() {
  try {
    return normalize(JSON.parse(localStorage.getItem(STORE)));
  } catch {
    return normalize(null);
  }
}

const state = load();
const save = () => localStorage.setItem(STORE, JSON.stringify(state));
const today = () => dayNumber(new Date());
const queue = () => pending(KANJI, state.progress, today(), state.goal);
let current = null;

function el(tag, className, text, lang) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (lang) node.lang = lang;
  node.textContent = text ?? '';
  return node;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function speak(kana, note = $('voiceNote')) {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const voice = voices.find((v) => v.lang.replace('_', '-').startsWith('ja'));
  if (!window.speechSynthesis || (voices.length && !voice)) {
    note.textContent = 'Este aparelho não tem uma voz japonesa instalada.';
    return;
  }
  note.textContent = '';
  const speech = new SpeechSynthesisUtterance(kana);
  speech.lang = 'ja-JP';
  if (voice) speech.voice = voice;
  speech.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}

// ---------- Tela inicial ----------

function renderToday() {
  const cards = queue();
  const fresh = cards.filter((c) => !state.progress[c.id]).length;
  const reviews = cards.length - fresh;
  const unseen = KANJI.filter((c) => !state.progress[c.id]).length;
  $('pace').textContent = unseen === 0
    ? 'Você já viu todos os kanjis. Agora é só revisar.'
    : `Nesse ritmo, você vê os ${unseen} que faltam em ${plural(Math.ceil(unseen / state.goal), 'dia', 'dias')}.`;
  const label = [
    fresh && plural(fresh, 'novo', 'novos'),
    reviews && plural(reviews, 'revisão', 'revisões'),
  ].filter(Boolean).join(' e ');
  $('start').disabled = cards.length === 0;
  $('start').textContent = label ? `Estudar: ${label}` : 'Tudo feito por hoje';
  const words = seenWords(KANJI, state.progress).length;
  $('practice').disabled = words === 0;
  $('practice').textContent = words === 0
    ? 'Treinar leitura: estude um kanji antes'
    : `Treinar leitura (${plural(words, 'palavra', 'palavras')})`;
}

function showHome() {
  current = null;
  const known = KANJI.filter((c) => state.progress[c.id]?.interval >= 3).length;
  const seen = KANJI.filter((c) => state.progress[c.id]).length;
  $('summary').textContent = `${seen} de ${KANJI.length} vistos, ${known} indo bem. Toque em um para ver como se forma.`;
  $('grid').replaceChildren(...KANJI.map((c) => {
    const p = state.progress[c.id];
    const [status, label] = !p ? ['new', 'novo'] : p.interval >= 3 ? ['known', 'indo bem'] : ['learning', 'aprendendo'];
    const button = el('button', status, c.id, 'ja');
    button.setAttribute('aria-label', `${c.id}, ${c.keyword}, ${label}`);
    button.addEventListener('click', () => show(c, 'browse'));
    const item = el('li');
    item.append(button);
    return item;
  }));
  $('goal').value = state.goal;
  $('romaji').checked = state.romaji;
  $('front').value = state.front;
  $('backupNote').textContent = state.lastBackup
    ? `Último backup em ${new Date(state.lastBackup).toLocaleDateString('pt-BR')}.`
    : 'Seu progresso fica só neste aparelho. Salve uma cópia de vez em quando.';
  renderToday();
  $('study').hidden = true;
  $('reading').hidden = true;
  $('home').hidden = false;
}

// ---------- Cartão: 'lesson' ensina, 'quiz' pergunta, 'answer' corrige, 'browse' consulta ----------

function show(card, mode) {
  current = card;
  const quiz = mode === 'quiz';
  const byKeyword = quiz && state.front === 'keyword';
  $('home').hidden = true;
  $('study').hidden = false;
  $('kanji').textContent = card.id;
  $('kanji').hidden = byKeyword;
  $('prompt').hidden = !byKeyword;
  $('prompt').textContent = card.keyword;
  $('hint').hidden = !quiz;
  $('hint').textContent = byKeyword
    ? 'Escreva o kanji no papel ou no ar, peça por peça.'
    : 'O que significa? E como se lê?';
  $('answer').hidden = quiz;
  $('reveal').hidden = !quiz;
  $('learned').hidden = mode !== 'lesson';
  $('grades').hidden = mode !== 'answer';
  if (mode === 'browse') $('left').textContent = '';
  if (!quiz) renderDetails(card);
  scrollTo(0, 0);
}

function renderDetails(card) {
  const [main] = card.words;
  $('keyword').textContent = card.keyword;
  $('kana').textContent = main.text === card.id ? main.kana : `${main.text} (${main.kana})`;
  $('kanaRomaji').textContent = state.romaji ? main.romaji : '';
  $('voiceNote').textContent = '';
  $('parts').replaceChildren(...card.parts.map((p) => {
    const item = el('li');
    item.append(el('span', 'glyph', p.glyph, 'ja'), el('span', '', p.name));
    return item;
  }));
  $('story').textContent = card.story;
  const users = KANJI.filter((c) => c.parts.some((p) => p.glyph === card.id));
  $('usedIn').textContent = users.length
    ? `Vira peça em: ${users.map((c) => `${c.id} ${c.keyword}`).join(', ')}` : '';
  $('mine').value = state.stories[card.id] ?? '';
  $('words').replaceChildren(...card.words.map((w) => wordItem(w, $('voiceNote'))));
}

function wordItem(w, note) {
  const info = el('span', '', w.meaning);
  info.append(el('small', '', state.romaji ? `${w.kana} · ${w.romaji}` : w.kana));
  const button = el('button');
  button.append(el('span', 'text', w.text, 'ja'), info);
  button.addEventListener('click', () => speak(w.kana, note));
  const item = el('li');
  item.append(button);
  return item;
}

function showNext() {
  const cards = queue();
  if (cards.length === 0) return showHome();
  const isNew = !state.progress[cards[0].id];
  $('left').textContent = `${isNew ? 'Kanji novo' : 'Revisão'}, ${cards.length === 1 ? 'falta 1' : `faltam ${cards.length}`}`;
  show(cards[0], isNew ? 'lesson' : 'quiz');
}

function rate(rating) {
  state.progress[current.id] = grade(state.progress[current.id], rating, today(), Date.now());
  save();
  showNext();
}

// ---------- Treino de leitura ----------

let drill = null; // { queue, total, missed }: a fila tem as palavras que faltam

function startReading() {
  const queue = session(seenWords(KANJI, state.progress), state.reading, today());
  drill = { queue, total: queue.length, missed: new Map() };
  $('home').hidden = true;
  $('reading').hidden = false;
  showQuestion();
}

function showQuestion() {
  const [word] = drill.queue;
  $('question').hidden = !word;
  $('result').hidden = Boolean(word);
  scrollTo(0, 0);
  if (!word) return showResult();
  $('readingLeft').textContent = drill.queue.length === 1 ? 'Falta 1' : `Faltam ${drill.queue.length}`;
  $('readingWord').textContent = word.text;
  $('readingInfo').textContent = 'Como se lê?';
  $('readingListen').hidden = true;
  $('readingVoice').textContent = '';
  $('readingNext').hidden = true;
  $('readingNext').textContent = 'Continuar';
  $('options').replaceChildren(...choices(word).map((kana) => {
    const button = el('button', '', kana, 'ja');
    button.dataset.kana = kana;
    if (state.romaji) button.append(el('small', '', toRomaji(kana), 'ja-Latn'));
    button.addEventListener('click', () => answer(word, kana));
    return button;
  }));
}

function answer(word, chosen) {
  const correct = chosen === word.kana;
  const retry = drill.missed.has(word.text);
  drill.queue.shift();
  if (!correct) {
    drill.missed.set(word.text, word);
    drill.queue.push(word); // volta no fim desta sessão
  }
  // Acertar na repetição não apaga o erro: a palavra volta no próximo treino.
  if (!retry) {
    state.reading[word.text] = gradeReading(state.reading[word.text], correct, today(), Date.now());
    save();
  }
  for (const button of $('options').children) {
    button.disabled = true;
    if (button.dataset.kana === word.kana) button.className = 'right';
    else if (button.dataset.kana === chosen) button.className = 'wrong';
  }
  $('readingInfo').textContent = `${correct ? 'Certo!' : `Não. É ${word.kana}.`} Significa: ${word.meaning}.`;
  $('readingListen').hidden = false;
  $('readingListen').onclick = () => speak(word.kana, $('readingVoice'));
  $('readingNext').hidden = false;
  $('readingNext').focus({ preventScroll: true });
}

function showResult() {
  const missed = [...drill.missed.values()];
  $('readingLeft').textContent = '';
  $('score').textContent = `${drill.total - missed.length} de ${drill.total} de primeira`;
  $('resultNote').textContent = missed.length
    ? 'Estas voltam no próximo treino. Toque para ouvir.' : 'Você leu todas sem errar.';
  $('missed').replaceChildren(...missed.map((w) => wordItem(w, $('resultNote'))));
  $('readingNext').hidden = false;
  $('readingNext').textContent = 'Concluir';
}

// ---------- Backup ----------

async function exportBackup() {
  const now = new Date();
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const file = new File([createBackup(state)], `kanji-backup-${day}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] }); // no iPhone: "Salvar em Arquivos"
    } catch (error) {
      if (error.name !== 'AbortError') $('backupNote').textContent = 'Não foi possível salvar o backup. Tente de novo.';
      return;
    }
  } else {
    const link = el('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }
  state.lastBackup = Date.now();
  save();
  showHome();
}

async function importBackup(file) {
  const restored = parseBackup(await file.text());
  if (!restored) {
    $('backupNote').textContent = 'Esse arquivo não é um backup deste app. Nada foi alterado.';
    return;
  }
  const count = (s) => plural(Object.keys(s.progress).length, 'kanji visto', 'kanjis vistos');
  if (!confirm(`O backup tem ${count(restored)}. Ele vai substituir o que está neste aparelho (${count(state)}). Continuar?`)) return;
  Object.assign(state, restored);
  save();
  showHome();
  $('backupNote').textContent = 'Backup restaurado.';
}

// ---------- Eventos ----------

$('export').addEventListener('click', exportBackup);
$('import').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async (e) => {
  const [file] = e.target.files;
  if (file) await importBackup(file);
  e.target.value = ''; // permite escolher o mesmo arquivo de novo
});

$('start').addEventListener('click', showNext);
$('back').addEventListener('click', showHome);
$('practice').addEventListener('click', startReading);
$('readingBack').addEventListener('click', showHome);
$('readingNext').addEventListener('click', () => ($('question').hidden ? showHome() : showQuestion()));
$('reveal').addEventListener('click', () => show(current, 'answer'));
// A lição entra na fila de hoje para ser testada depois de outros cartões.
$('learned').addEventListener('click', () => rate('again'));
$('grades').addEventListener('click', (e) => {
  if (e.target.dataset.rating) rate(e.target.dataset.rating);
});
$('listen').addEventListener('click', () => speak(current.words[0].kana));
$('mine').addEventListener('input', (e) => {
  const text = e.target.value;
  if (text.trim()) state.stories[current.id] = text;
  else delete state.stories[current.id];
  save();
});
$('goal').addEventListener('input', (e) => {
  const goal = clampGoal(e.target.value);
  if (goal === null) return; // campo vazio enquanto a pessoa digita
  state.goal = goal;
  save();
  renderToday();
});
$('goal').addEventListener('change', (e) => { e.target.value = state.goal; });
$('romaji').addEventListener('change', (e) => { state.romaji = e.target.checked; save(); });
$('front').addEventListener('change', (e) => { state.front = e.target.value; save(); });
// O app pode ficar aberto de um dia para o outro.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !$('home').hidden) showHome();
});

// navigator.standalone só existe no iPhone/iPad: false quer dizer aberto no Safari.
$('install').hidden = navigator.standalone !== false;
navigator.serviceWorker?.register('sw.js').catch((error) => console.warn('Sem modo offline:', error));
navigator.storage?.persist?.();

showHome();
