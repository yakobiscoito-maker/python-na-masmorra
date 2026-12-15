/**
 * desenho.js — desenha um quadro no <canvas>.
 *
 * - Sprites renderizados em 3D no Blender e salvos como WebP em sprites/.
 * - As animações (andar, atacar, respirar) são folhas de quadros em sprites/anim/.
 * - Paredes e chão ficam guardados numa imagem à parte (fundo), redesenhada só
 *   quando o tamanho muda, para economizar processamento.
 * - desenhar(quadro, anterior, k) interpola posições entre dois quadros (k de 0 a 1).
 */

/* ---------- desenho ---------- */

const T = 48;
const cv = $('#cv');
let ctx = cv.getContext('2d');
let fundo = null,
  escala = 1;
const COR_GEMA = {
  roxa: ['#b67cff', '#e2c9ff'],
  vermelha: ['#ff4d6d', '#ffb3c1'],
  azul: ['#3fa7ff', '#b8e0ff'],
  verde: ['#34d77f', '#b6f5cf']
};
const IMG = {},
  NOMES_IMG = [
    'heroi',
    'ogro',
    'aldeao',
    'guarda',
    'gema_roxa',
    'gema_vermelha',
    'gema_azul',
    'gema_verde',
    'bandeira',
    'placa',
    'parede',
    'chao'
  ];
NOMES_IMG.forEach(n => {
  const im = new Image();
  im.onload = () => {
    fundo = null;
    if (S && !anim) desenhar((ultimo && ultimo.f) || S.frames[S.frames.length - 1]);
  };
  im.src = 'sprites/' + n + '.webp';
  IMG[n] = im;
});
const spr = n => {
  const im = IMG[n];
  return im && im.complete && im.naturalWidth ? im : null;
};
const SPR_ESC = 1.4,
  SPR_CHAO = 0.8185,
  PE = 0.74;
function sprite(n, x, y, flip) {
  const im = spr(n);
  if (!im) return false;
  const S2 = T * SPR_ESC,
    gx = x * T + T / 2,
    gy = y * T + T * PE;
  ctx.save();
  if (flip) {
    ctx.translate(gx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-gx, 0);
  }
  ctx.drawImage(im, gx - S2 / 2, gy - S2 * SPR_CHAO, S2, S2);
  ctx.restore();
  return true;
}
const FOLHAS = {
  heroi_andar: 6,
  heroi_parado: 4,
  heroi_ataque: 4,
  ogro_parado: 4,
  aldeao_parado: 4,
  guarda_parado: 4,
  gema_roxa: 6,
  gema_vermelha: 6,
  gema_azul: 6,
  gema_verde: 6,
  bandeira: 6
};
const FOLHA = {};
Object.keys(FOLHAS).forEach(n => {
  const im = new Image();
  im.src = 'sprites/anim/' + n + '.webp';
  FOLHA[n] = im;
});
const folha = n => {
  const im = FOLHA[n];
  return im && im.complete && im.naturalWidth ? im : null;
};
const CALMO = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function quadro(n, i, x, y, o = {}) {
  const im = folha(n),
    base = n.replace(/_(andar|parado|ataque)$/, '');
  const S2 = T * SPR_ESC * (o.esc || 1),
    gx = x * T + T / 2 + (o.dx || 0),
    gy = y * T + T * PE + (o.dy || 0);
  if (!im && !spr(base)) return false;
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha = Math.max(0, o.alpha);
  if (o.filtro) ctx.filter = o.filtro;
  if (o.flip) {
    ctx.translate(gx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-gx, 0);
  }
  if (im) {
    const q = FOLHAS[n],
      j = ((Math.floor(i) % q) + q) % q;
    ctx.drawImage(im, j * 160, 0, 160, 160, gx - S2 / 2, gy - S2 * SPR_CHAO, S2, S2);
  } else ctx.drawImage(IMG[base], gx - S2 / 2, gy - S2 * SPR_CHAO, S2, S2);
  ctx.restore();
  return true;
}
function desenharChar(c, x, y, t, feridoK, morrendoK) {
  const nome = c.tipo + '_parado';
  if (!folha(nome)) {
    const cc = { ...c, x, y };
    return c.tipo === 'ogro'
      ? ogroDesenho(cc)
      : c.tipo === 'aldeao'
        ? aldeaoDesenho(cc)
        : guardaDesenho(cc);
  }
  const o = { flip: c.tipo === 'guarda' };
  if (feridoK != null) {
    o.dx = Math.sin(feridoK * 28) * 4 * (1 - feridoK);
    if (feridoK < 0.45) o.filtro = 'brightness(2.1) saturate(0.7)';
  }
  if (morrendoK != null) {
    o.alpha = 1 - morrendoK;
    o.esc = 1 - 0.4 * morrendoK;
    o.dy = morrendoK * 5;
  }
  ctx.save();
  if (morrendoK != null) ctx.globalAlpha = 1 - morrendoK;
  sombra(x * T + T / 2, y * T + T * PE, c.tipo === 'ogro' ? 18 : 13);
  ctx.restore();
  quadro(nome, t * 5 + c.id * 1.3, x, y, o);
  if (c.tipo === 'ogro' && morrendoK == null) {
    const S2 = T * SPR_ESC;
    barraVida({ ...c, x, y }, y * T + T * PE - S2 * SPR_CHAO + S2 * 0.2 - 6);
  }
}
function desenharHeroi(hx, hy, f, prev, k, t) {
  if (!folha('heroi_parado')) return heroiDesenho(hx, hy, f.dir);
  const movendo = (prev.hx !== f.hx || prev.hy !== f.hy) && k < 1;
  const atacando = !movendo && f.fx && k < 1 && !(f.fx.x === f.hx && f.fx.y === f.hy);
  let n = 'heroi_parado',
    fr = t * 5;
  const o = { flip: f.dir === 'esquerda' };
  if (movendo) {
    n = 'heroi_andar';
    fr = k * 6;
    o.dy = -Math.abs(Math.sin(k * Math.PI * 2)) * 3;
  } else if (atacando) {
    n = 'heroi_ataque';
    fr = Math.min(3, k * 4);
    const l = Math.sin(k * Math.PI) * 7;
    o.dx = (f.fx.x - f.hx) * l;
    o.dy = (f.fx.y - f.hy) * l;
  }
  sombra(hx * T + T / 2, hy * T + T * PE, 14);
  quadro(n, fr, hx, hy, o);
}
let ultimo = null,
  ultVida = 0;
let visivel = true;
if ('IntersectionObserver' in window)
  new IntersectionObserver(es => {
    visivel = es[0].isIntersecting;
  }).observe(cv);
function vida() {
  requestAnimationFrame(vida);
  const ag = performance.now();
  if (CALMO || anim || !ultimo || !S || document.hidden || !visivel || ag - ultVida < 33) return;
  ultVida = ag;
  desenhar(ultimo.f, ultimo.p, ultimo.k);
}
function calcEscala() {
  const dpr = window.devicePixelRatio || 1,
    r = cv.parentElement.getBoundingClientRect();
  const maxH = Math.max(
    180,
    window.innerWidth > 1100 ? window.innerHeight - 250 : window.innerHeight * 0.7
  );
  const disp = Math.min(r.width / (S.w * T), maxH / (S.h * T));
  return Math.max(1, Math.min(3, (disp > 0 ? disp : 1) * dpr));
}
function prepararCanvas() {
  escala = calcEscala();
  cv.width = Math.round(S.w * T * escala);
  cv.height = Math.round(S.h * T * escala);
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  fundo = null;
}
function construirFundo() {
  fundo = document.createElement('canvas');
  fundo.width = cv.width;
  fundo.height = cv.height;
  const real = ctx;
  ctx = fundo.getContext('2d');
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  for (let y = 0; y < S.h; y++)
    for (let x = 0; x < S.w; x++) (S.paredes.has(x + ',' + y) ? muro : chao)(x, y);
  ctx.fillStyle = 'rgba(255,225,190,.85)';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(20,14,10,.85)';
  ctx.lineWidth = 3;
  for (let x = 0; x < S.w; x++)
    if (S.paredes.has(x + ',0')) {
      ctx.strokeText(String(x), x * T + T / 2, 14);
      ctx.fillText(String(x), x * T + T / 2, 14);
    }
  for (let y = 1; y < S.h; y++)
    if (S.paredes.has('0,' + y)) {
      ctx.strokeText(String(y), T / 2, y * T + T / 2 + 4);
      ctx.fillText(String(y), T / 2, y * T + T / 2 + 4);
    }
  ctx = real;
}
let tRes = 0;
if ('ResizeObserver' in window)
  new ResizeObserver(() => {
    clearTimeout(tRes);
    tRes = setTimeout(() => {
      if (!S) return;
      const k = calcEscala();
      if (Math.abs(k - escala) / escala > 0.08) {
        prepararCanvas();
        if (!anim && ultimo) desenhar(ultimo.f, ultimo.p, ultimo.k);
      }
    }, 120);
  }).observe(cv.parentElement);
function caminhoArredondado(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function chao(x, y) {
  const px = x * T,
    py = y * T;
  if (spr('chao')) {
    ctx.drawImage(IMG.chao, px, py, T, T);
    return;
  }
  ctx.fillStyle = (x + y) % 2 ? '#1d1713' : '#211a15';
  ctx.fillRect(px, py, T, T);
  ctx.fillStyle = 'rgba(255,220,180,.035)';
  ctx.fillRect(px + ((x * 7 + y * 3) % 30) + 6, py + ((x * 5 + y * 11) % 30) + 6, 3, 3);
}
function muro(x, y) {
  const px = x * T,
    py = y * T;
  if (spr('parede')) {
    ctx.drawImage(IMG.parede, px, py, T, T);
    return;
  }
  ctx.fillStyle = '#352b24';
  ctx.fillRect(px, py, T, T);
  ctx.strokeStyle = '#241c17';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const yy = py + r * 12;
    ctx.beginPath();
    ctx.moveTo(px, yy);
    ctx.lineTo(px + T, yy);
    ctx.stroke();
    const off = (r % 2) * 12;
    for (let xx = px + off; xx < px + T; xx += 24) {
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + 12);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,200,150,.06)';
  ctx.fillRect(px, py, T, 3);
}
function bandeira(x, y) {
  const px = x * T,
    py = y * T;
  if (spr('bandeira')) {
    sombra(px + T / 2, py + T * PE, 11);
    sprite('bandeira', x, y);
    return;
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.ellipse(px + 20, py + 41, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d2c8';
  ctx.fillRect(px + 18, py + 7, 3, 34);
  ctx.fillStyle = '#ff4757';
  ctx.beginPath();
  ctx.moveTo(px + 21, py + 8);
  ctx.lineTo(px + 38, py + 15);
  ctx.lineTo(px + 21, py + 22);
  ctx.closePath();
  ctx.fill();
}
function placa(x, y) {
  const px = x * T,
    py = y * T;
  if (spr('placa')) {
    sombra(px + T / 2, py + T * PE, 12);
    sprite('placa', x, y);
    return;
  }
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(px + 22, py + 24, 4, 18);
  ctx.fillStyle = '#9b6534';
  caminhoArredondado(px + 9, py + 10, 30, 18, 3);
  ctx.fill();
  ctx.strokeStyle = '#d8a26b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 14, py + 16);
  ctx.lineTo(px + 34, py + 16);
  ctx.moveTo(px + 14, py + 22);
  ctx.lineTo(px + 28, py + 22);
  ctx.stroke();
}
function gema(g) {
  if (spr('gema_' + g.cor)) {
    sombra(g.x * T + T / 2, g.y * T + T * PE, 9);
    sprite('gema_' + g.cor, g.x, g.y);
    return;
  }
  const cx = g.x * T + T / 2,
    cy = g.y * T + T / 2,
    [a, b] = COR_GEMA[g.cor] || COR_GEMA.roxa;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 15, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = a;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 13);
  ctx.lineTo(cx + 11, cy - 3);
  ctx.lineTo(cx, cy + 12);
  ctx.lineTo(cx - 11, cy - 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = b;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 13);
  ctx.lineTo(cx + 11, cy - 3);
  ctx.lineTo(cx, cy - 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(cx - 6, cy - 6, 2, 2);
}
function olhos(cx, cy, dir, cor = '#1a120c', sep = 6) {
  const o = dir === 'esquerda' ? -2 : 2;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx - (sep / 2) * 1.2 + o, cy, 3.6, 0, Math.PI * 2);
  ctx.arc(cx + (sep / 2) * 1.2 + o, cy, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(cx - (sep / 2) * 1.2 + o * 1.5, cy, 1.8, 0, Math.PI * 2);
  ctx.arc(cx + (sep / 2) * 1.2 + o * 1.5, cy, 1.8, 0, Math.PI * 2);
  ctx.fill();
}
function sombra(cx, cy, w) {
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}
function heroiDesenho(x, y, dir) {
  if (spr('heroi')) {
    sombra(x * T + T / 2, y * T + T * PE, 14);
    sprite('heroi', x, y, dir === 'esquerda');
    return;
  }
  const cx = x * T + T / 2,
    cy = y * T + T / 2 + 2,
    s = dir === 'esquerda' ? -1 : 1;
  sombra(cx, cy + 16, 13);
  ctx.strokeStyle = '#cfd6df';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx + s * 12, cy + 7);
  ctx.lineTo(cx + s * 22, cy - 11);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + s * 9, cy + 5);
  ctx.lineTo(cx + s * 15, cy + 9);
  ctx.stroke();
  ctx.fillStyle = '#3b7dff';
  ctx.strokeStyle = '#1e4eb5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d7dde6';
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ff6a3d';
  ctx.beginPath();
  ctx.ellipse(cx - s * 3, cy - 16, 4, 7, -s * 0.5, 0, Math.PI * 2);
  ctx.fill();
  olhos(cx, cy + 2, dir);
}
function barraVida(c, yTopo) {
  const cx = c.x * T + T / 2,
    w = 34,
    f = Math.max(0, c.vida / c.vidaMax);
  ctx.fillStyle = 'rgba(0,0,0,.75)';
  ctx.fillRect(cx - w / 2, yTopo, w, 6);
  ctx.fillStyle = '#ff4d4d';
  ctx.fillRect(cx - w / 2 + 1, yTopo + 1, (w - 2) * f, 4);
  ctx.fillStyle = '#ffd9d9';
  ctx.font = 'bold 10px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(c.vida), cx + w / 2 + 7, yTopo + 6);
}
function ogroDesenho(c) {
  if (spr('ogro')) {
    sombra(c.x * T + T / 2, c.y * T + T * PE, 18);
    sprite('ogro', c.x, c.y);
    const S2 = T * SPR_ESC;
    barraVida(c, c.y * T + T * PE - S2 * SPR_CHAO + S2 * 0.2 - 6);
    return;
  }
  const cx = c.x * T + T / 2,
    cy = c.y * T + T / 2 + 3;
  sombra(cx, cy + 16, 16);
  ctx.fillStyle = '#5aa83c';
  ctx.strokeStyle = '#2f6b1c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2f6b1c';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 12);
  ctx.lineTo(cx - 15, cy - 21);
  ctx.lineTo(cx - 6, cy - 15);
  ctx.moveTo(cx + 12, cy - 12);
  ctx.lineTo(cx + 15, cy - 21);
  ctx.lineTo(cx + 6, cy - 15);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx - 6, cy - 3, 4, 0, Math.PI * 2);
  ctx.arc(cx + 6, cy - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0141c';
  ctx.beginPath();
  ctx.arc(cx - 6, cy - 2, 2, 0, Math.PI * 2);
  ctx.arc(cx + 6, cy - 2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b3d10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 9);
  ctx.lineTo(cx - 3, cy - 6);
  ctx.moveTo(cx + 10, cy - 9);
  ctx.lineTo(cx + 3, cy - 6);
  ctx.stroke();
  ctx.fillStyle = '#f6efd9';
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy + 7);
  ctx.lineTo(cx - 4, cy + 1);
  ctx.lineTo(cx - 2, cy + 7);
  ctx.moveTo(cx + 7, cy + 7);
  ctx.lineTo(cx + 4, cy + 1);
  ctx.lineTo(cx + 2, cy + 7);
  ctx.fill();
  const w = 34,
    f = Math.max(0, c.vida / c.vidaMax);
  ctx.fillStyle = 'rgba(0,0,0,.7)';
  ctx.fillRect(cx - w / 2, cy - 28, w, 6);
  ctx.fillStyle = '#ff4d4d';
  ctx.fillRect(cx - w / 2 + 1, cy - 27, (w - 2) * f, 4);
  ctx.fillStyle = '#ffd9d9';
  ctx.font = 'bold 10px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(c.vida), cx + w / 2 + 6, cy - 22);
}
function aldeaoDesenho(c) {
  if (spr('aldeao')) {
    sombra(c.x * T + T / 2, c.y * T + T * PE, 12);
    sprite('aldeao', c.x, c.y);
    return;
  }
  const cx = c.x * T + T / 2,
    cy = c.y * T + T / 2 + 3;
  sombra(cx, cy + 14, 12);
  ctx.fillStyle = '#d9a066';
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e9cf6a';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 9, 17, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - 10, 8, Math.PI, 0);
  ctx.fill();
  olhos(cx, cy + 3, 'direita');
}
function guardaDesenho(c) {
  if (spr('guarda')) {
    sombra(c.x * T + T / 2, c.y * T + T * PE, 13);
    sprite('guarda', c.x, c.y, true);
    return;
  }
  const cx = c.x * T + T / 2,
    cy = c.y * T + T / 2 + 3;
  sombra(cx, cy + 15, 13);
  ctx.strokeStyle = '#7a5530';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 16, cy + 15);
  ctx.lineTo(cx + 16, cy - 20);
  ctx.stroke();
  ctx.fillStyle = '#dfe4ea';
  ctx.beginPath();
  ctx.moveTo(cx + 16, cy - 27);
  ctx.lineTo(cx + 20, cy - 19);
  ctx.lineTo(cx + 12, cy - 19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d8799';
  ctx.strokeStyle = '#4a5263';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b8c0cc';
  ctx.beginPath();
  ctx.arc(cx, cy - 1, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 2, cy - 18, 4, 6);
  olhos(cx, cy + 3, 'esquerda');
}
function impacto(fx) {
  const cx = fx.x * T + T / 2,
    cy = fx.y * T + T / 2;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8);
    ctx.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.stroke();
  }
}
function balao(f) {
  ctx.font = '600 13px Nunito, sans-serif';
  const max = 190,
    pal = String(f.texto).split(' '),
    linhas = [];
  let at = '';
  for (const p of pal) {
    const t = at ? at + ' ' + p : p;
    if (ctx.measureText(t).width > max && at) {
      linhas.push(at);
      at = p;
    } else at = t;
  }
  if (at) linhas.push(at);
  const w = Math.min(max, Math.max(...linhas.map(l => ctx.measureText(l).width))) + 16,
    h = linhas.length * 17 + 10,
    W = S.w * T;
  let bx = f.x * T + T / 2 - w / 2;
  bx = Math.max(4, Math.min(W - w - 4, bx));
  let by = f.y * T - h - (spr('heroi') ? 18 : 4);
  if (by < 2) by = f.y * T + T + 4;
  ctx.fillStyle = '#fff6ea';
  ctx.strokeStyle = '#1a120c';
  ctx.lineWidth = 2;
  caminhoArredondado(bx, by, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1a120c';
  ctx.textAlign = 'left';
  linhas.forEach((l, i) => ctx.fillText(l, bx + 8, by + 20 + i * 17 - 4));
}
function desenhar(f, prev, k) {
  if (!S) return;
  prev = prev || f;
  ctx.clearRect(0, 0, S.w * T, S.h * T);
  if (!fundo || fundo.width !== cv.width || fundo.height !== cv.height) construirFundo();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(fundo, 0, 0);
  ctx.restore();
  if (k == null) k = 1;
  ultimo = { f, p: prev, k };
  const t = CALMO ? 0 : performance.now() / 1000;
  S.placas.forEach(p => placa(p.x, p.y));
  if (S.bandeira) {
    if (folha('bandeira')) {
      sombra(S.bandeira.x * T + T / 2, S.bandeira.y * T + T * PE, 11);
      quadro('bandeira', t * 8, S.bandeira.x, S.bandeira.y);
    } else bandeira(S.bandeira.x, S.bandeira.y);
  }
  const idsG = new Set(f.gemas.map(g => g.id));
  f.gemas.forEach(g => {
    if (folha('gema_' + g.cor)) {
      sombra(g.x * T + T / 2, g.y * T + T * PE, 9);
      quadro('gema_' + g.cor, t * 8 + g.id, g.x, g.y, { dy: Math.sin(t * 3 + g.id) * 2 - 2 });
    } else gema(g);
  });
  if (k < 1)
    prev.gemas
      .filter(g => !idsG.has(g.id))
      .forEach(g =>
        quadro('gema_' + g.cor, t * 8, g.x, g.y, { dy: -k * 24, alpha: 1 - k, esc: 1 + 0.4 * k })
      );
  const e = k < 1 ? (1 - Math.cos(Math.PI * k)) / 2 : 1,
    hx = prev.hx + (f.hx - prev.hx) * e,
    hy = prev.hy + (f.hy - prev.hy) * e;
  const antes = new Map(prev.chars.map(c => [c.id, c])),
    idsC = new Set(f.chars.map(c => c.id)),
    lista = [];
  f.chars.forEach(c => {
    const pc = antes.get(c.id) || c,
      cx = pc.x + (c.x - pc.x) * e,
      cy = pc.y + (c.y - pc.y) * e;
    const ferido = f.fx && f.fx.x === c.x && f.fx.y === c.y && k < 1;
    lista.push({ y: cy, d: () => desenharChar(c, cx, cy, t, ferido ? k : null, null) });
  });
  if (k < 1)
    prev.chars
      .filter(c => !idsC.has(c.id))
      .forEach(c => lista.push({ y: c.y, d: () => desenharChar(c, c.x, c.y, t, null, k) }));
  lista.push({ y: hy, d: () => desenharHeroi(hx, hy, f, prev, k, t) });
  lista.sort((a, b) => a.y - b.y).forEach(o => o.d());
  if (f.fx && k < 0.6 && !folha('heroi_ataque')) impacto(f.fx);
  else if (f.fx && k < 0.6) {
    ctx.save();
    ctx.globalAlpha = 1 - k / 0.6;
    impacto(f.fx);
    ctx.restore();
  }
  f.falas.forEach(balao);
}
