/**
 * testar.js — roda a solução de cada fase e confere se o herói vence.
 *
 * Fases que mudam a cada partida são testadas com várias sementes.
 * Uso (dentro da pasta testes/):
 *   npm install
 *   npm test            (ou: node testar.js 40  para 40 partidas por fase)
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { loadPyodide } = require('pyodide');

const RAIZ = path.join(__dirname, '..');
// monta a página com os scripts do jogo embutidos (sem internet: sem CodeMirror e sem fontes)
let html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
html = html.replace(/<script src="https:[^"]*"><\/script>/g, '').replace('<script src="pyodide/pyodide.js"></script>', '');
html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (m, arq) =>
  '<script>' + fs.readFileSync(path.join(RAIZ, arq), 'utf8') + '</script>');

const dom = new JSDOM(html, { url: 'https://exemplo.test/', runScripts: 'dangerously', pretendToBeVisual: true,
  beforeParse(win) {
    // canvas falso: o teste não desenha nada
    const nada = new Proxy(function () {}, { get: (t, p) => p === 'measureText' ? (() => ({ width: 50 })) : nada, apply: () => undefined, set: () => true });
    win.HTMLCanvasElement.prototype.getContext = () => nada;
    win.loadPyodide = async () => loadPyodide();
    // o jogo busca py/executor.py com fetch
    win.fetch = async u => {
      const arq = path.join(RAIZ, new URL(String(u)).pathname);
      return { text: async () => fs.readFileSync(arq, 'utf8'), json: async () => JSON.parse(fs.readFileSync(arq, 'utf8')) };
    };
  } });
const w = dom.window;
w.addEventListener('error', e => console.error('ERRO DE PAGINA', e.error || e.message));

function venceu(M, lv, S, res, an) {
  const falta = [];
  if (res.erro || res.fim) return [res.erro || res.fim];
  const mt = lv.metas || {};
  if (mt.ogros && S.chars.some(c => c.tipo === 'ogro')) falta.push('ogros');
  if (mt.gemas && S.gemas.length) falta.push('gemas');
  if (S.guarda && S.chars.includes(S.guarda)) falta.push('guarda');
  if (mt.bandeira && !(S.bandeira && S.heroi.x === S.bandeira.x && S.heroi.y === S.bandeira.y)) falta.push('bandeira');
  for (const k of lv.requer || []) if (!an[k]) falta.push('requer ' + k);
  if (lv.maxLinhas && an.linhas > lv.maxLinhas) falta.push('linhas ' + an.linhas);
  return falta;
}

(async () => {
  for (let t = 0; t < 200 && !(w.__masmorra && w.__masmorra.rodarPy('') ); t++) await new Promise(r => setTimeout(r, 100));
  const M = w.__masmorra;
  if (!M) { console.log('sem __masmorra'); process.exit(1); }
  let ok = 0, ruim = 0;
  const N = +process.argv[3] || 25;
  for (let i = 0; i < M.LV.length; i++) {
    const lv = M.LV[i];
    const reps = (lv.gerar || lv.setup) ? N : 1;
    const falhas = [];
    let maxAcoes = 0;
    for (let r = 0; r < reps; r++) {
      const S = M.criarSim(lv, 1000 + r * 7919 + i);
      M.setS(S); M.setGravando(true);
      const an = JSON.parse(M.analisarPy(lv.solucao));
      const res = JSON.parse(M.rodarPy(lv.solucao));
      M.setGravando(false);
      maxAcoes = Math.max(maxAcoes, S.acoes);
      const f = venceu(M, lv, M.getS(), res, an);
      if (f.length) falhas.push(`seed ${r}: ${f.join('; ')}`);
    }
    // o código inicial não deve vencer sozinho (exceto quando é aceitável)
    const S0 = M.criarSim(lv, 42); M.setS(S0); M.setGravando(true);
    const an0 = JSON.parse(M.analisarPy(lv.inicial)); const res0 = JSON.parse(M.rodarPy(lv.inicial)); M.setGravando(false);
    const venceInicial = venceu(M, lv, M.getS(), res0, an0).length === 0;
    if (falhas.length) { ruim++; console.log(`FALHA ${i + 1} ${lv.nome}: ${falhas.slice(0, 3).join(' | ')} (${falhas.length}/${reps})`); }
    else { ok++; console.log(`ok ${i + 1} ${lv.nome} (${reps} partidas, max ações ${maxAcoes})${venceInicial ? ' [AVISO: inicial vence]' : ''}${res0.erro ? ' [inicial erro: ' + res0.erro + ']' : ''}`); }
  }
  console.log(`\n${ok} ok, ${ruim} com falha`);
  process.exit(0);
})();
