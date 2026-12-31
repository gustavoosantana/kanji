import { createBoard, strokeOrder } from './draw.js';
import { createBackup, normalize, parseBackup } from './backup.js';
import { KANJI } from './kanji.js';
import { checkTyped, gradePractice, meaningChoices, readingChoices, seenWords, session, toHiragana, toRomaji, writable } from './practice.js';
import { SENTENCES, needsReading } from './sentences.js';
import { clampGoal, dayNumber, grade, pending } from './srs.js';
import { logAnswer, summary } from './stats.js';
import { STROKES } from './strokes.js';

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
  $('practice').disabled = Object.values(practicePools()).every((pool) => pool.length === 0);
  $('practice').textContent = words === 0 ? 'Treinar palavras: estude um kanji antes'
    : state.skills.length === 0 ? 'Treinar palavras: escolha o que perguntar'
      : `Treinar palavras (${words})`;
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
  for (const box of $('skills').querySelectorAll('input')) box.checked = state.skills.includes(box.value);
  $('backupNote').textContent = state.lastBackup
    ? `Último backup em ${new Date(state.lastBackup).toLocaleDateString('pt-BR')}.`
    : 'Seu progresso fica só neste aparelho. Salve uma cópia de vez em quando.';
  renderToday();
  $('study').hidden = true;
  $('drill').hidden = true;
  $('stats').hidden = true;
  $('home').hidden = false;
}

// ---------- Cartão: 'lesson' ensina, 'quiz' pergunta, 'answer' corrige, 'browse' consulta ----------

function show(card, mode) {
  current = card;
  $('showStrokes').textContent = 'Ver os traços';
  const quiz = mode === 'quiz';
  const byKeyword = quiz && state.front === 'keyword';
  $('home').hidden = true;
  $('stats').hidden = true;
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
  item.append(button, sentenceNode(w.text, note));
  return item;
}

/** Frase de exemplo. A leitura aparece só sobre os kanjis ainda não estudados. */
function sentenceNode(word, note) {
  const { pieces, spaced, meaning } = SENTENCES[word];
  const button = el('button', 'sentence');
  const line = el('span', 'ja', '', 'ja');
  for (const piece of pieces) {
    if (needsReading(piece, state.progress)) {
      const ruby = el('ruby', '', piece.text);
      ruby.append(el('rt', '', piece.kana));
      line.append(ruby);
    } else {
      line.append(piece.text);
    }
  }
  button.append(line);
  if (state.romaji) button.append(el('small', '', toRomaji(spaced), 'ja-Latn'));
  button.append(el('small', '', meaning));
  button.addEventListener('click', () => speak(pieces.map((p) => p.text).join(''), note));
  return button;
}

function showNext() {
  const cards = queue();
  if (cards.length === 0) return showHome();
  const isNew = !state.progress[cards[0].id];
  $('left').textContent = `${isNew ? 'Kanji novo' : 'Revisão'}, ${cards.length === 1 ? 'falta 1' : `faltam ${cards.length}`}`;
  show(cards[0], isNew ? 'lesson' : 'quiz');
}

function rate(rating) {
  if (rating !== 'learn') state.days = logAnswer(state.days, today());
  state.progress[current.id] = grade(state.progress[current.id], rating, today(), Date.now());
  save();
  showNext();
}

// ---------- Treino de palavras ----------

let drill = null; // { queue, total, missed }: a fila tem as perguntas que faltam
let board = null;

function practicePools() {
  const words = seenWords(KANJI, state.progress);
  const pools = { meaning: words, reading: words, typing: words, writing: words.filter((w) => writable(w, state.progress)) };
  return Object.fromEntries(state.skills.map((skill) => [skill, pools[skill]]));
}

function startDrill() {
  const queue = session(practicePools(), state, today());
  if (queue.length === 0) return;
  drill = { queue, total: queue.length, missed: new Map() };
  $('home').hidden = true;
  $('drill').hidden = false;
  showQuestion();
}

const withRomaji = (kana) => (state.romaji ? `${kana} (${toRomaji(kana)})` : kana);

function showQuestion() {
  const [question] = drill.queue;
  $('question').hidden = !question;
  $('result').hidden = Boolean(question);
  $('selfGrade').hidden = true;
  scrollTo(0, 0);
  if (!question) return showResult();
  const { word, skill } = question;
  const writing = skill === 'writing';
  $('drillLeft').textContent = drill.queue.length === 1 ? 'Falta 1' : `Faltam ${drill.queue.length}`;
  $('drillWord').className = writing ? 'meaning' : '';
  $('drillWord').lang = writing ? 'pt-BR' : 'ja';
  $('drillWord').textContent = writing ? word.meaning : word.text;
  $('drillInfo').textContent = {
    meaning: 'O que significa?', reading: 'Como se lê?', typing: 'Digite a leitura.', writing: `Escreva em kanji: ${withRomaji(word.kana)}`,
  }[skill];
  $('drillListen').hidden = true;
  $('replay').hidden = true;
  $('drillVoice').textContent = '';
  $('drillSentence').replaceChildren();
  const typing = skill === 'typing';
  $('options').hidden = writing || typing;
  $('typing').hidden = !typing;
  $('write').hidden = !writing;
  $('drillNext').hidden = !writing && !typing;
  $('drillNext').textContent = writing ? 'Comparar com o modelo' : typing ? 'Conferir' : 'Continuar';
  $('drillNext').onclick = writing ? () => compareWriting(question) : typing ? () => checkTyping(question) : showQuestion;
  if (writing) {
    $('tools').hidden = false;
    $('strokes').textContent = '';
    board = createBoard($('board'), word.text);
  } else if (typing) {
    $('typed').value = '';
    $('typed').readOnly = false;
    $('typedPreview').textContent = '';
    $('typed').focus();
  } else {
    showOptions(question);
  }
}

function showOptions(question) {
  const { word, skill } = question;
  const reading = skill === 'reading';
  const right = reading ? word.kana : word.meaning;
  $('options').className = reading ? '' : 'text';
  $('options').replaceChildren(...(reading ? readingChoices : meaningChoices)(word).map((option) => {
    const button = el('button', '', option, reading ? 'ja' : '');
    button.dataset.option = option;
    if (reading && state.romaji) button.append(el('small', '', toRomaji(option), 'ja-Latn'));
    button.addEventListener('click', () => {
      for (const b of $('options').children) {
        b.disabled = true;
        if (b.dataset.option === right) b.className = 'right';
        else if (b === button) b.className = 'wrong';
      }
      const correct = option === right;
      finishAnswer(question, correct);
    });
    return button;
  }));
}

function checkTyping(question) {
  const text = $('typed').value;
  if (!text.trim()) return $('typed').focus();
  const verdict = checkTyped(text, question.word.kana);
  if (verdict === 'almost') { // não conta como erro: dá para corrigir
    $('drillInfo').textContent = 'Quase! Confira se alguma vogal é longa ou curta.';
    return $('typed').focus();
  }
  $('typed').readOnly = true;
  $('typed').blur(); // fecha o teclado para a resposta aparecer
  finishAnswer(question, verdict === 'right');
}

function finishAnswer(question, correct) {
  const { word } = question;
  record(question, correct);
  $('drillInfo').textContent = `${correct ? 'Certo!' : 'Não.'} ${word.text}: ${withRomaji(word.kana)}, ${word.meaning}.`;
  explain(word);
  $('drillNext').hidden = false;
  $('drillNext').textContent = 'Continuar';
  $('drillNext').onclick = showQuestion;
  $('drillNext').focus({ preventScroll: true });
}

function compareWriting(question) {
  const parts = board.compare().map(({ char, drawn }) =>
    `${char} tem ${plural(STROKES[char].length, 'traço', 'traços')}${drawn ? `, você fez ${drawn}` : ''}`);
  $('strokes').textContent = `${parts.join('. ')}.`;
  $('drillInfo').textContent = 'O modelo está em azul, atrás do seu. Ficou igual?';
  $('tools').hidden = true;
  $('drillNext').hidden = true;
  $('selfGrade').hidden = false;
  $('selfGrade').onclick = (e) => {
    if (e.target.dataset.ok === undefined) return;
    record(question, Boolean(e.target.dataset.ok));
    showQuestion();
  };
  explain(question.word);
  $('replay').hidden = false;
}

/** Depois da resposta: som e frase de exemplo. */
function explain(word) {
  $('drillSentence').replaceChildren(sentenceNode(word.text, $('drillVoice')));
  $('drillListen').hidden = false;
  $('drillListen').onclick = () => speak(word.kana, $('drillVoice'));
}

/** Tira a pergunta da fila e guarda o resultado; se errou, ela volta no fim desta sessão. */
function record(question, correct) {
  const { word, skill } = question;
  const retry = drill.missed.has(question);
  state.days = logAnswer(state.days, today());
  save();
  drill.queue.shift();
  if (!correct) {
    drill.missed.set(question, word);
    drill.queue.push(question);
  }
  // Acertar na repetição não apaga o erro: a pergunta volta no próximo treino.
  if (retry) return;
  state[skill][word.text] = gradePractice(state[skill][word.text], correct, today(), Date.now());
  save();
}

function showResult() {
  const missed = [...new Set(drill.missed.values())];
  $('drillLeft').textContent = '';
  $('score').textContent = `${drill.total - drill.missed.size} de ${drill.total} de primeira`;
  $('resultNote').textContent = missed.length
    ? 'Estas voltam no próximo treino. Toque para ouvir.' : 'Você acertou todas de primeira.';
  $('missed').replaceChildren(...missed.map((w) => wordItem(w, $('resultNote'))));
  $('drillNext').hidden = false;
  $('drillNext').textContent = 'Concluir';
  $('drillNext').onclick = showHome;
}

// ---------- Estatísticas ----------

const SKILL_NAMES = {
  progress: 'Lições e revisões', meaning: 'Significado', reading: 'Leitura, com opções',
  typing: 'Leitura, digitando', writing: 'Escrita',
};

function showStats() {
  const s = summary(state, KANJI, today());
  $('statsFacts').textContent = `Hoje: ${plural(s.answersToday, 'resposta', 'respostas')}. `
    + `Últimos 7 dias: estudou em ${s.daysThisWeek}. `
    + `Até amanhã: ${plural(s.tomorrow, 'revisão', 'revisões')}.`;
  $('statsList').replaceChildren(...s.skills.map(({ skill, asked, percent, weak }) => {
    const section = el('section');
    section.append(el('h2', '', SKILL_NAMES[skill]),
      el('p', '', asked ? `${percent}% de acerto em ${plural(asked, 'resposta', 'respostas')}` : 'Nenhuma resposta ainda'));
    if (weak.length) {
      const list = el('div', 'weak');
      list.append(...weak.map((id) => {
        const button = el('button', '', id, 'ja');
        button.setAttribute('aria-label', `${id}, ver como se forma`);
        button.addEventListener('click', () => show(KANJI.find((k) => k.id === id), 'browse'));
        return button;
      }));
      section.append(el('p', '', 'Para reforçar:'), list);
    }
    return section;
  }));
  $('home').hidden = true;
  $('stats').hidden = false;
  scrollTo(0, 0);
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
$('practice').addEventListener('click', startDrill);
$('drillBack').addEventListener('click', showHome);
$('openStats').addEventListener('click', showStats);
$('statsBack').addEventListener('click', showHome);
$('showStrokes').addEventListener('click', () => {
  $('kanji').hidden = false;
  $('kanji').replaceChildren(strokeOrder(current.id));
  $('showStrokes').textContent = 'Repetir os traços';
  scrollTo({ top: 0, behavior: 'smooth' });
});
$('replay').addEventListener('click', () => board.replay());
$('typing').addEventListener('submit', (e) => { e.preventDefault(); $('drillNext').click(); });
$('typed').addEventListener('input', () => { $('typedPreview').textContent = toHiragana($('typed').value); });
$('undo').addEventListener('click', () => board.undo());
$('clear').addEventListener('click', () => board.clear());
$('skills').addEventListener('change', () => {
  state.skills = [...$('skills').querySelectorAll('input:checked')].map((box) => box.value);
  save();
  renderToday();
});
$('reveal').addEventListener('click', () => show(current, 'answer'));
// A lição entra na fila de hoje para ser testada depois de outros cartões.
$('learned').addEventListener('click', () => rate('learn'));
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
