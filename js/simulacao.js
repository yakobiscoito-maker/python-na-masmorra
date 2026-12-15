/**
 * simulacao.js — as regras do jogo, sem desenhar nada.
 *
 * Como o código do jogador vira animação:
 *   1. criarSim(fase, semente) monta o estado S (herói, mapa, inimigos, gemas...).
 *   2. O Python do jogador chama os comandos de API (mover, atacar, dizer...).
 *   3. Cada comando muda S e chama snap(), que grava um "quadro" (foto do estado,
 *      falas, efeito e som). Nada é desenhado ainda.
 *   4. Quando o Python termina, interface.js toca os quadros um a um (animar()).
 *
 * Erros:
 *   erro(msg) -> erro de uso de comando (aparece como erro na linha do código)
 *   fim(msg)  -> a fase falhou (atacou aldeão, loop infinito, ações demais...)
 */

/* ---------- simulação ---------- */

let S = null; // mundo da partida atual
let gravando = false; // true enquanto o Python roda

function addGema(s, x, y, cor = 'roxa') {
  const g = { id: s.nid++, x, y, cor };
  s.gemas.push(g);
  return g;
}
function addChar(s, tipo, x, y, vida = 2) {
  const nomes = tipo === 'ogro' ? NOMES_OGRO : tipo === 'guarda' ? NOMES_GUARDA : NOMES_ALD;
  const c = {
    id: s.nid++,
    tipo,
    x,
    y,
    vida,
    vidaMax: vida,
    nome: nomes[(s.nid * 7) % nomes.length]
  };
  s.chars.push(c);
  return c;
}
const charEm = (s, x, y) => s.chars.find(c => c.x === x && c.y === y);
const gemaEm = (s, x, y) => s.gemas.find(g => g.x === x && g.y === y);
const parede = (s, x, y) => x < 0 || y < 0 || x >= s.w || y >= s.h || s.paredes.has(x + ',' + y);
const livre = (s, x, y) => !parede(s, x, y) && !charEm(s, x, y);
const vizinhos = p => Object.values(DIRS).map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }));
function espalhar(s, r, n, ok) {
  const pts = [];
  for (let t = 0; t < 3000 && pts.length < n; t++) {
    const p = { x: 1 + Math.floor(r() * (s.w - 2)), y: 1 + Math.floor(r() * (s.h - 2)) };
    if (
      !parede(s, p.x, p.y) &&
      !charEm(s, p.x, p.y) &&
      ok(p, pts) &&
      !pts.some(q => q.x === p.x && q.y === p.y)
    )
      pts.push(p);
  }
  return pts;
}

function criarSim(lv, seed) {
  const r = rng(seed);
  const mapa = lv.gerar ? lv.gerar(r) : lv.mapa;
  const s = {
    w: mapa[0].length,
    h: mapa.length,
    paredes: new Set(),
    heroi: { x: 1, y: 1, dir: 'direita' },
    bandeira: null,
    gemas: [],
    chars: [],
    placas: [],
    guarda: null,
    aleatorios: [],
    frames: [],
    logs: [],
    acoes: 0,
    chamadas: 0,
    falha: null,
    nid: 1,
    limite: lv.limite || 400
  };
  s.nid = 1 + Math.floor(r() * 10);
  mapa.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '#') s.paredes.add(x + ',' + y);
      else if (c === 'H') {
        s.heroi.x = x;
        s.heroi.y = y;
      } else if (c === 'F') s.bandeira = { x, y };
      else if (c === 'G') addGema(s, x, y);
      else if (c === 'O') addChar(s, 'ogro', x, y, lv.ogroVida || 2);
      else if (c === 'A') addChar(s, 'aldeao', x, y);
      else if (c === 'S') {
        s.guarda = addChar(s, 'guarda', x, y, 1);
        s.guarda.esperado = null;
      } else if (c === 'P') s.placas.push({ x, y, texto: '' });
      else if (c === '?') s.aleatorios.push({ x, y });
    })
  );
  if (lv.setup) lv.setup(s, r);
  snap(s);
  return s;
}
function snap(s, o = {}) {
  s.frames.push({
    hx: s.heroi.x,
    hy: s.heroi.y,
    dir: s.heroi.dir,
    gemas: s.gemas.map(g => ({ ...g })),
    chars: s.chars.map(c => ({ ...c })),
    falas: o.falas || [],
    fx: o.fx || null,
    dur: o.dur || 1,
    som: o.som || s.som || null
  });
  s.som = null;
}
function log(tipo, txt) {
  if (gravando && S) S.logs.push({ i: S.frames.length - 1, tipo, txt });
  else escreverConsole(tipo, txt);
}
function erro(msg) {
  throw new Error('JOGO:' + msg);
}
function fim(msg) {
  S.falha = msg;
  throw new Error('JOGO_FIM:' + msg);
}
function acao() {
  S.acoes++;
  if (S.acoes > S.limite)
    fim(
      `O herói cansou: mais de ${S.limite} ações. Seu código pode estar preso num loop que nunca termina.`
    );
}
function chamada() {
  S.chamadas++;
  if (S.chamadas > 20000)
    fim('Perguntas demais ao jogo. Seu código pode estar preso num loop que nunca termina.');
}
const fh = t => ({ x: S.heroi.x, y: S.heroi.y, texto: String(t) });
const dirValida = d => {
  if (!DIRS[d]) erro(`A direção "${d}" não existe. Use "direita", "esquerda", "cima" ou "baixo".`);
  return DIRS[d];
};
function oQue(x, y) {
  if (parede(S, x, y)) return 'parede';
  const c = charEm(S, x, y);
  if (c) return c.tipo === 'ogro' ? 'inimigo' : c.tipo;
  if (gemaEm(S, x, y)) return 'gema';
  if (S.bandeira && S.bandeira.x === x && S.bandeira.y === y) return 'bandeira';
  if (S.placas.some(p => p.x === x && p.y === y)) return 'placa';
  return 'vazio';
}
const NOME_COISA = {
  parede: 'uma parede',
  inimigo: 'um ogro',
  aldeao: 'um aldeão',
  guarda: 'o guarda'
};
function coletar() {
  const g = gemaEm(S, S.heroi.x, S.heroi.y);
  if (g) {
    S.gemas = S.gemas.filter(q => q !== g);
    S.som = 'gema';
    log('bom', 'Gema coletada!');
  }
}
function passo(dx, dy) {
  acao();
  if (dx) S.heroi.dir = dx > 0 ? 'direita' : 'esquerda';
  const nx = S.heroi.x + dx,
    ny = S.heroi.y + dy;
  if (!livre(S, nx, ny)) {
    const o = oQue(nx, ny);
    aviso(
      `O herói bateu em ${NOME_COISA[o] || 'algo'} na posição (${nx}, ${ny}).`,
      'Ai! Tem ' + (NOME_COISA[o] || 'algo') + ' aqui.'
    );
    return false;
  }
  S.heroi.x = nx;
  S.heroi.y = ny;
  S.som = 'passo';
  coletar();
  snap(S);
  return true;
}
function aviso(txt, fala) {
  // avisos repetidos sem nada acontecendo no meio viram um só (evita animações enormes)
  if (S.ultAviso === txt && S.ultFrame === S.frames.length) {
    S.repetidos = (S.repetidos || 0) + 1;
    return;
  }
  log('aviso', txt);
  snap(S, { falas: [fh(fala)], dur: 2, som: 'bate' });
  S.ultAviso = txt;
  S.ultFrame = S.frames.length;
}
function guardaPresente() {
  return S.guarda && S.chars.includes(S.guarda);
}
function guardaFala(t, som) {
  snap(S, { falas: [{ x: S.guarda.x, y: S.guarda.y, texto: t }], dur: 2.4, som: som || 'fala' });
  log('info', `Guarda ${S.guarda.nome}: ${t}`);
}

const API = {
  mover(d, passos) {
    const [dx, dy] = dirValida(d);
    if (!Number.isInteger(passos) || passos < 0)
      erro('O número de passos precisa ser um número inteiro, como 3.');
    for (let i = 0; i < passos; i++) if (!passo(dx, dy)) return;
  },
  mover_para(x, y) {
    if (!Number.isInteger(x) || !Number.isInteger(y))
      erro('mover_para precisa de dois números inteiros: heroi.mover_para(x, y).');
    const h = S.heroi;
    if (h.x === x && h.y === y) return;
    if (parede(S, x, y)) {
      log('aviso', `(${x}, ${y}) é parede ou fica fora do mapa.`);
      snap(S, { falas: [fh(`(${x}, ${y}) é parede!`)], dur: 2 });
      acao();
      return;
    }
    if (charEm(S, x, y)) {
      log('aviso', `Já tem alguém em (${x}, ${y}).`);
      snap(S, { falas: [fh(`Tem alguém em (${x}, ${y}).`)], dur: 2 });
      acao();
      return;
    }
    const k = (a, b) => a + ',' + b,
      prev = new Map([[k(h.x, h.y), null]]),
      fila = [[h.x, h.y]];
    while (fila.length) {
      const [cx, cy] = fila.shift();
      if (cx === x && cy === y) break;
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = cx + dx,
          ny = cy + dy;
        if (!prev.has(k(nx, ny)) && livre(S, nx, ny)) {
          prev.set(k(nx, ny), [cx, cy]);
          fila.push([nx, ny]);
        }
      }
    }
    if (!prev.has(k(x, y))) {
      log('aviso', `Não há caminho livre até (${x}, ${y}).`);
      snap(S, { falas: [fh('Não consigo chegar lá!')], dur: 2 });
      acao();
      return;
    }
    const cam = [];
    let c = [x, y];
    while (c && !(c[0] === h.x && c[1] === h.y)) {
      cam.unshift(c);
      c = prev.get(k(c[0], c[1]));
    }
    for (const [nx, ny] of cam) if (!passo(nx - S.heroi.x, ny - S.heroi.y)) return;
  },
  atacar() {
    acao();
    const viz = vizinhos(S.heroi)
      .map(p => charEm(S, p.x, p.y))
      .filter(Boolean);
    const alvo = viz.find(c => c.tipo === 'ogro') || viz[0];
    if (!alvo) {
      aviso('O herói atacou o ar: não há ninguém encostado nele.', 'Não tem ninguém aqui!');
      return;
    }
    if (alvo.x !== S.heroi.x) S.heroi.dir = alvo.x > S.heroi.x ? 'direita' : 'esquerda';
    if (alvo.tipo !== 'ogro') {
      snap(S, {
        fx: { x: alvo.x, y: alvo.y },
        falas: [{ x: alvo.x, y: alvo.y, texto: 'Ei! Eu sou do bem!' }],
        dur: 2.4,
        som: 'golpe'
      });
      fim(
        alvo.tipo === 'aldeao'
          ? 'Você atacou um aldeão! Heróis nunca atacam aldeões.'
          : 'Você atacou o guarda! Converse com ele usando heroi.dizer().'
      );
    }
    alvo.vida--;
    snap(S, { fx: { x: alvo.x, y: alvo.y }, som: 'golpe' });
    if (alvo.vida <= 0) {
      S.chars = S.chars.filter(c => c !== alvo);
      log('bom', `O ogro ${alvo.nome} foi derrotado!`);
      snap(S, { som: 'derrota' });
    }
  },
  dizer(t) {
    acao();
    log('print', `Herói: ${t}`);
    snap(S, { falas: [fh(t)], dur: 2, som: 'fala' });
    const n = norm(t);
    if (n.includes('comlicenca')) {
      for (const p of vizinhos(S.heroi)) {
        const c = charEm(S, p.x, p.y);
        if (c && c.tipo === 'aldeao') {
          const alvo = [
            [0, -1],
            [0, 1]
          ]
            .map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy }))
            .find(q => livre(S, q.x, q.y) && !(q.x === S.heroi.x && q.y === S.heroi.y));
          if (alvo) {
            c.x = alvo.x;
            c.y = alvo.y;
            snap(S, {
              falas: [{ x: c.x, y: c.y, texto: 'Claro, pode passar!' }],
              dur: 2,
              som: 'fala'
            });
          }
        }
      }
    }
    if (guardaPresente() && S.guarda.esperado != null) {
      if (n === S.guarda.esperado) {
        guardaFala('Correto! Pode passar.', 'certo');
        S.chars = S.chars.filter(c => c !== S.guarda);
        snap(S, { som: 'abre' });
        log('bom', 'O guarda liberou a passagem.');
      } else guardaFala('Não é isso! Pense de novo.', 'errado');
    }
  },
  olhar(d) {
    chamada();
    const [dx, dy] = dirValida(d);
    return oQue(S.heroi.x + dx, S.heroi.y + dy);
  },
  contar_passos(d) {
    chamada();
    const [dx, dy] = dirValida(d);
    let n = 0,
      x = S.heroi.x + dx,
      y = S.heroi.y + dy;
    while (livre(S, x, y)) {
      n++;
      x += dx;
      y += dy;
    }
    return n;
  },
  ha_inimigo() {
    chamada();
    return vizinhos(S.heroi).some(p => {
      const c = charEm(S, p.x, p.y);
      return c && c.tipo === 'ogro';
    });
  },
  na_bandeira() {
    chamada();
    return !!S.bandeira && S.bandeira.x === S.heroi.x && S.bandeira.y === S.heroi.y;
  },
  posicao() {
    chamada();
    return JSON.stringify([S.heroi.x, S.heroi.y]);
  },
  bandeira() {
    chamada();
    if (!S.bandeira) erro('Esta fase não tem bandeira.');
    return JSON.stringify([S.bandeira.x, S.bandeira.y]);
  },
  gemas() {
    chamada();
    return JSON.stringify(S.gemas.map(g => [g.x, g.y]));
  },
  gemas_det() {
    chamada();
    return JSON.stringify(S.gemas.map(g => ({ x: g.x, y: g.y, cor: g.cor })));
  },
  inimigos() {
    chamada();
    return JSON.stringify(
      S.chars
        .filter(c => c.tipo !== 'guarda')
        .map(c => ({ nome: c.nome, tipo: c.tipo, x: c.x, y: c.y, vida: c.vida }))
    );
  },
  perguntar_nome() {
    acao();
    if (!guardaPresente()) erro('Não há guarda nesta fase para perguntar.');
    guardaFala(`Meu nome é ${S.guarda.nome}.`);
    return S.guarda.nome;
  },
  enigma() {
    acao();
    if (!guardaPresente() || S.guarda.num == null) erro('Não há enigma nesta fase.');
    guardaFala(`Meu número é ${S.guarda.num}. Diga o dobro dele mais 10!`);
    return S.guarda.num;
  },
  cor_pedida() {
    acao();
    if (!guardaPresente() || !S.guarda.cor) erro('Ninguém pediu uma cor nesta fase.');
    guardaFala(`Quantas gemas da cor ${S.guarda.cor} existem?`);
    return S.guarda.cor;
  },
  ler_placa() {
    chamada();
    const p = S.placas.find(q => q.x === S.heroi.x && q.y === S.heroi.y);
    if (!p) {
      log('aviso', 'Não há placa onde o herói está.');
      return '';
    }
    log('info', `Placa: "${p.texto}"`);
    return p.texto;
  }
};
