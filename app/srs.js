// Repetição espaçada: decide quando cada cartão volta. Não depende da tela.

export const MAX_GOAL = 50;
const MAX_WAITING = 4; // lições ainda não testadas antes de parar de ensinar novas

/** Converte o que foi digitado em uma meta válida, ou null se não for número. */
export function clampGoal(text) {
  const n = Math.floor(Number.parseFloat(text));
  return Number.isNaN(n) ? null : Math.min(MAX_GOAL, Math.max(1, n));
}

/** Número do dia no fuso local, para que "amanhã" comece à meia-noite. */
export function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

/** Devolve o novo estado do cartão. rating: 'learn' (lição, sem nota) | 'again' | 'hard' | 'easy'. */
export function grade(state, rating, today, now) {
  const previous = state?.interval ?? 0;
  let interval = 0;
  if (rating === 'hard') interval = Math.max(previous + 1, Math.round(previous * 1.2));
  if (rating === 'easy') interval = previous === 0 ? 3 : Math.round(previous * 2.5);
  return {
    first: state?.first ?? today, interval, due: today + interval, last: now,
    ok: (state?.ok ?? 0) + (rating === 'hard' || rating === 'easy' ? 1 : 0),
    bad: (state?.bad ?? 0) + (rating === 'again' ? 1 : 0),
  };
}

/**
 * Cartões a estudar agora: revisões, depois novos, depois os que voltam hoje
 * (errados ou recém-ensinados). Com muitos esperando, eles passam à frente dos novos.
 */
export function pending(cards, progress, today, newPerDay) {
  const due = cards
    .filter((c) => progress[c.id]?.due <= today)
    .sort((a, b) => progress[a.id].last - progress[b.id].last);
  const introduced = cards.filter((c) => progress[c.id]?.first === today).length;
  const fresh = cards
    .filter((c) => !progress[c.id])
    .slice(0, Math.max(0, newPerDay - introduced));
  const returnsToday = (c) => progress[c.id].interval === 0 && progress[c.id].due === today;
  const reviews = due.filter((c) => !returnsToday(c));
  const waiting = due.filter(returnsToday);
  return waiting.length >= MAX_WAITING
    ? [...reviews, ...waiting, ...fresh]
    : [...reviews, ...fresh, ...waiting];
}
