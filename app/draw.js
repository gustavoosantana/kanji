// Quadro para escrever com o dedo. Um quadro por kanji; o hiragana da palavra já vem escrito.
const SVG = 'http://www.w3.org/2000/svg';
const isKana = (c) => /[ぁ-ゖ]/.test(c);

export function createBoard(container, text) {
  const strokes = []; // na ordem em que foram feitos, para o Desfazer
  const kanjiCount = [...text].filter((c) => !isKana(c)).length;
  let locked = false;

  const boxes = [...text].map((char) => {
    const node = document.createElement(isKana(char) ? 'span' : 'div');
    if (isKana(char)) {
      node.className = 'given';
      node.textContent = char;
      return { node };
    }
    node.className = 'paper box';
    const model = document.createElement('span');
    model.className = 'model';
    model.textContent = char;
    model.hidden = true;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Espaço para escrever um kanji');
    node.append(model, svg);
    listen(svg);
    return { node, model, svg, char };
  });

  function listen(svg) {
    let active = null;
    const point = (e) => {
      const r = svg.getBoundingClientRect();
      return `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)},${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}`;
    };
    svg.addEventListener('pointerdown', (e) => {
      if (locked || active) return; // ignora um segundo dedo
      const line = document.createElementNS(SVG, 'polyline');
      const start = point(e);
      active = { id: e.pointerId, line, points: [start, start] }; // repetido: um toque vira ponto
      line.setAttribute('points', active.points.join(' '));
      svg.append(line);
      strokes.push(line);
      try { svg.setPointerCapture(e.pointerId); } catch { /* sem captura, o traço para na borda */ }
    });
    svg.addEventListener('pointermove', (e) => {
      if (active?.id !== e.pointerId) return;
      active.points.push(point(e));
      active.line.setAttribute('points', active.points.join(' '));
    });
    const end = (e) => { if (active?.id === e.pointerId) active = null; };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
  }

  container.className = `board size${Math.min(kanjiCount, 3)}`;
  container.replaceChildren(...boxes.map((b) => b.node));

  return {
    undo() { strokes.pop()?.remove(); },
    clear() { while (strokes.length) strokes.pop().remove(); },
    /** Mostra o modelo atrás do desenho e devolve quantos traços foram feitos em cada kanji. */
    compare() {
      locked = true;
      return boxes.filter((b) => b.svg).map(({ model, svg, char }) => {
        model.hidden = false;
        return { char, drawn: svg.childElementCount };
      });
    },
  };
}
