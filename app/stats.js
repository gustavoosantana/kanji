// Estatísticas a partir do que já foi respondido. Não depende da tela.

const SKILLS = ['progress', 'meaning', 'reading', 'typing', 'writing'];
const MAX_WEAK = 6;

/** Soma uma resposta ao dia e descarta dias com mais de um ano. */
export function logAnswer(days, today) {
  const recent = Object.fromEntries(Object.entries(days).filter(([day]) => today - day < 366));
  return { ...recent, [today]: (recent[today] ?? 0) + 1 };
}

function skillSummary(skill, records, kanji) {
  let ok = 0;
  let bad = 0;
  const byKanji = new Map(kanji.map((k) => [k.id, { ok: 0, bad: 0 }]));
  for (const [text, r] of Object.entries(records)) {
    ok += r.ok ?? 0;
    bad += r.bad ?? 0;
    // O erro em uma palavra conta para cada kanji dela.
    for (const c of new Set(text)) {
      const total = byKanji.get(c);
      if (!total) continue;
      total.ok += r.ok ?? 0;
      total.bad += r.bad ?? 0;
    }
  }
  const rate = ([, t]) => t.bad / (t.ok + t.bad);
  const weak = [...byKanji].filter(([, t]) => t.bad > 0)
    .sort((a, b) => rate(b) - rate(a) || b[1].bad - a[1].bad).slice(0, MAX_WEAK).map(([id]) => id);
  const asked = ok + bad;
  return { skill, asked, percent: asked ? Math.round((ok / asked) * 100) : null, weak };
}

export function summary(state, kanji, today) {
  return {
    skills: SKILLS.map((skill) => skillSummary(skill, state[skill], kanji)),
    tomorrow: Object.values(state.progress).filter((p) => p.due <= today + 1).length,
    answersToday: state.days[today] ?? 0,
    daysThisWeek: Object.keys(state.days).filter((d) => d > today - 7 && d <= today).length,
  };
}
