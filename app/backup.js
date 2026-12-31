import { clampGoal } from './srs.js';

const VERSION = 1;
const SKILLS = ['meaning', 'reading', 'typing', 'writing'];
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCard = (p) => isObject(p) && ['first', 'interval', 'due', 'last'].every((f) => Number.isFinite(p[f]))
  && ['ok', 'bad'].every((f) => p[f] === undefined || Number.isFinite(p[f]));
const keep = (object, valid) =>
  Object.fromEntries(Object.entries(isObject(object) ? object : {}).filter(([, v]) => valid(v)));

/** Completa o que falta e descarta o que estiver corrompido. */
export function normalize(raw) {
  const s = isObject(raw) ? raw : {};
  return {
    progress: keep(s.progress, isCard),
    stories: keep(s.stories, (v) => typeof v === 'string'),
    reading: keep(s.reading, isCard),
    meaning: keep(s.meaning, isCard),
    writing: keep(s.writing, isCard),
    typing: keep(s.typing, isCard),
    days: keep(s.days, Number.isFinite),
    skills: Array.isArray(s.skills) ? SKILLS.filter((k) => s.skills.includes(k)) : SKILLS,
    romaji: s.romaji !== false,
    goal: clampGoal(s.goal) ?? 5,
    front: s.front === 'keyword' ? 'keyword' : 'kanji',
    lastBackup: Number.isFinite(s.lastBackup) ? s.lastBackup : null,
  };
}

export function createBackup(state) {
  return JSON.stringify({ app: 'japan', version: VERSION, state }, null, 2);
}

/** Devolve o estado salvo no arquivo, ou null se não for um backup válido. */
export function parseBackup(text) {
  try {
    const data = JSON.parse(text);
    if (data?.app !== 'japan' || data.version !== VERSION || !isObject(data.state)) return null;
    return normalize(data.state);
  } catch {
    return null;
  }
}
