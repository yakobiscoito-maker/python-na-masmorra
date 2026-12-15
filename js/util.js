/**
 * util.js — funções pequenas usadas no jogo todo.
 *
 * - $()          atalho para document.querySelector
 * - DIRS         direções aceitas pelo herói e o deslocamento (dx, dy) de cada uma
 * - norm()       normaliza texto (sem acento, minúsculo) para comparar respostas
 * - esc()        escapa HTML antes de colocar texto na página
 * - rng(seed)    gerador de números aleatórios com semente (fases que mudam a cada partida)
 * - sala(), por() montam o mapa de uma fase como lista de textos ('#' = parede, '.' = chão)
 */


const $ = s => document.querySelector(s);
const DIRS = { direita: [1, 0], esquerda: [-1, 0], cima: [0, -1], baixo: [0, 1] };
const norm = s =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
const esc = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
function rng(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
function embaralhar(r, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const NOMES_OGRO = ['Grug', 'Brak', 'Mog', 'Thrak', 'Ugg', 'Krom', 'Zug', 'Borg', 'Gorn', 'Drak'];
const NOMES_GUARDA = [
  'Bento',
  'Clara',
  'Duda',
  'Heitor',
  'Iara',
  'Joana',
  'Lúcio',
  'Maya',
  'Otto',
  'Rosa',
  'Tainá',
  'Vítor'
];
const NOMES_ALD = ['Zeca', 'Lia', 'Tonho', 'Nina', 'Juca', 'Bia'];

function sala(W, H) {
  const rows = [];
  for (let y = 0; y < H; y++) {
    rows.push(y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + '.'.repeat(W - 2) + '#');
  }
  return rows;
}
function por(rows, x, y, c) {
  rows[y] = rows[y].slice(0, x) + c + rows[y].slice(x + 1);
}
