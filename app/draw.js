// Quadro para escrever com o dedo. Um quadro por kanji; o hiragana da palavra já vem escrito.
import { STROKES } from './strokes.js';

const SVG = 'http://www.w3.org/2000/svg';

function svgNode(tag, attributes) {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

/** O kanji desenhado traço a traço. Com animate, um de cada vez e numerados. */
export function strokeOrder(char, animate = true) {
  const svg = svgNode('svg', { viewBox: '0 0 109 109', class: animate ? 'strokes animated' : 'strokes', role: 'img', 'aria-label': `Ordem dos traços de ${char}` });
  STROKES[char].forEach((d, i) => {
    const path = svgNode('path', { d, pathLength: 1 });
    path.style.animationDelay = `${i * 0.7}s`;
    svg.append(path);
    if (!animate) return;
    const [x, y] = d.match(/-?[\d.]+/g).map(Number);
    const label = svgNode('text', { x: Math.max(2, x - 7), y: Math.max(9, y - 1) });
    label.textContent = i + 1;
    label.style.animationDelay = `${i * 0.7}s`;
    svg.append(label);
  });
  return svg;
}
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
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Espaço para escrever um kanji');
    node.append(svg);
    listen(svg);
    return { node, svg, char };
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

  function showModel(animate) {
    for (const { node, svg, char } of boxes) {
      if (!svg) continue;
      node.querySelector('.strokes')?.remove();
      node.prepend(strokeOrder(char, animate));
      svg.style.opacity = animate ? 0.25 : 1;
    }
  }

  return {
    replay() { showModel(true); },
    undo() { strokes.pop()?.remove(); },
    clear() { while (strokes.length) strokes.pop().remove(); },
    /** Mostra o modelo atrás do desenho e devolve quantos traços foram feitos em cada kanji. */
    compare() {
      locked = true;
      showModel(false);
      return boxes.filter((b) => b.svg).map(({ svg, char }) => ({ char, drawn: svg.childElementCount }));
    },
  };
}
