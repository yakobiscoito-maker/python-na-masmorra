/**
 * interface.js — liga tudo: editor, botões, progresso, animação e o Python.
 *
 * - CodeMirror é o editor de código (se não carregar, vira um <textarea> simples).
 * - O progresso (fases feitas e código de cada fase) fica no localStorage.
 * - O Python roda no navegador com o Pyodide (pasta pyodide/). O módulo "jogo"
 *   que o Python importa é o objeto API de simulacao.js.
 * - rodar() executa o código do jogador, grava os quadros e chama animar().
 * - concluir() confere as metas da fase e mostra vitória ou o que faltou.
 */

/* ---------- console ---------- */

const cons = $('#cons');
function limparConsole() {
  cons.innerHTML = '';
}
function escreverConsole(tipo, txt) {
  const v = cons.querySelector('.vazio');
  if (v) v.remove();
  const d = document.createElement('div');
  d.className = tipo;
  d.textContent = txt;
  cons.appendChild(d);
  cons.scrollTop = cons.scrollHeight;
}

/* ---------- animação ---------- */

let vel = 1,
  anim = null;
function pararAnim() {
  if (anim) {
    cancelAnimationFrame(anim.raf);
    anim = null;
  }
}
function animar(frames, logs, aoFim) {
  pararAnim();
  let i = 0,
    li = 0;
  const a = { raf: 0 };
  anim = a;
  const flush = n => {
    while (li < logs.length && logs[li].i <= n) {
      escreverConsole(logs[li].tipo, logs[li].txt);
      li++;
    }
  };
  const prox = () => {
    if (anim !== a) return;
    if (i >= frames.length) {
      flush(Infinity);
      anim = null;
      aoFim();
      return;
    }
    const f = frames[i],
      p = frames[i - 1] || f,
      dur = (230 / vel) * (f.dur || 1),
      mov = 200 / vel,
      t0 = performance.now();
    flush(i);
    if (f.som && i > 0) SOM.efeito(f.som);
    const tick = now => {
      if (anim !== a) return;
      const t = now - t0;
      desenhar(f, p, Math.min(1, t / mov));
      if (t < dur) a.raf = requestAnimationFrame(tick);
      else {
        i++;
        prox();
      }
    };
    a.raf = requestAnimationFrame(tick);
  };
  prox();
}

/* ---------- progresso ---------- */

const CHAVE = 'masmorra-python-v1';
let prog = { feitas: [], codigos: {}, atual: 0 };
try {
  const s = JSON.parse(localStorage.getItem(CHAVE) || 'null');
  if (s && Array.isArray(s.feitas))
    prog = { feitas: s.feitas, codigos: s.codigos || {}, atual: s.atual || 0 };
} catch (e) {}
function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(prog));
  } catch (e) {}
}
const feita = i => prog.feitas.includes(i);
const liberada = i => i === 0 || feita(i) || feita(i - 1);

/* ---------- editor ---------- */

let editor,
  marcaErro = null;
if (window.CodeMirror) {
  editor = CodeMirror($('#edBox'), {
    mode: 'python',
    lineNumbers: true,
    indentUnit: 4,
    tabSize: 4,
    indentWithTabs: false,
    matchBrackets: true,
    viewportMargin: Infinity,
    extraKeys: {
      Tab: cm =>
        cm.somethingSelected() ? cm.indentSelection('add') : cm.replaceSelection('    ', 'end'),
      'Shift-Tab': 'indentLess',
      'Ctrl-Enter': () => rodar(),
      'Cmd-Enter': () => rodar()
    }
  });
  editor.on('change', () => {
    limparErro();
    guardarCodigo();
  });
} else {
  const ta = document.createElement('textarea');
  ta.className = 'plain';
  ta.spellcheck = false;
  $('#edBox').appendChild(ta);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart;
      ta.setRangeText('    ', s, ta.selectionEnd, 'end');
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      rodar();
    }
  });
  ta.addEventListener('input', guardarCodigo);
  editor = {
    getValue: () => ta.value,
    setValue: v => {
      ta.value = v;
    },
    addLineClass() {},
    removeLineClass() {},
    refresh() {}
  };
}
function limparErro() {
  if (marcaErro != null) {
    editor.removeLineClass(marcaErro, 'background', 'linha-erro');
    marcaErro = null;
  }
}
let tGuardar = 0;
function guardarCodigo() {
  clearTimeout(tGuardar);
  tGuardar = setTimeout(() => {
    prog.codigos[atual] = editor.getValue();
    salvar();
  }, 400);
}

/* ---------- interface ---------- */

let atual = Math.min(prog.atual || 0, LV.length - 1),
  tentativas = 0,
  dicaN = 0,
  py = null,
  fnRodar = null,
  fnAnalisar = null,
  rodando = false;
if (!liberada(atual)) atual = 0;

function mostrarAba(qual) {
  $('#abaLicao').setAttribute('aria-selected', qual === 'licao');
  $('#abaCmd').setAttribute('aria-selected', qual === 'cmd');
  $('#licao').hidden = qual !== 'licao';
  $('#cmds').hidden = qual !== 'cmd';
}
$('#abaLicao').onclick = () => mostrarAba('licao');
$('#abaCmd').onclick = () => mostrarAba('cmd');

function renderComandos() {
  const m = LV[atual].m;
  $('#cmds').innerHTML =
    '<p>Comandos que você já pode usar até este mundo:</p>' +
    COMANDOS.filter(c => c[2] <= m)
      .map(c => `<div class="cmd-item"><code>${esc(c[0])}</code><small>${esc(c[1])}</small></div>`)
      .join('');
}
function atualizarProgresso() {
  const n = prog.feitas.length;
  $('#progTxt').textContent = `${n} de ${LV.length}`;
  $('#progBar').style.width = (n / LV.length) * 100 + '%';
}

function carregarFase(i) {
  pararAnim();
  atual = i;
  prog.atual = i;
  salvar();
  const lv = LV[i],
    nm = LV.slice(0, i + 1).filter(l => l.m === lv.m).length;
  $('#mundoNome').textContent = `Mundo ${lv.m + 1} · ${MUNDOS[lv.m].nome}`;
  SOM.mundo(lv.m);
  $('#faseNome').textContent = `Fase ${i + 1}: ${lv.nome}`;
  $('#licao').innerHTML = lv.licao;
  const req = [
    ...(lv.requer || []).map(k => 'use ' + ROTULO_REQ[k]),
    lv.maxLinhas ? `no máximo ${lv.maxLinhas} linhas` : ''
  ].filter(Boolean);
  $('#obj').innerHTML =
    `<b>Objetivo:</b> ${esc(lv.objetivo)}${req.length ? `<span class="req">Regra da fase: ${esc(req.join(', '))}.</span>` : ''}`;
  editor.setValue(prog.codigos[i] != null ? prog.codigos[i] : lv.inicial);
  limparErro();
  tentativas = 0;
  dicaN = 0;
  $('#dica').className = 'dica';
  $('#dica').innerHTML = '';
  $('#btnSol').hidden = true;
  $('#btnDica span').textContent = 'Ver dica';
  renderComandos();
  mostrarAba('licao');
  atualizarProgresso();
  S = criarSim(lv, Date.now() | 0);
  prepararCanvas();
  desenhar(S.frames[0]);
  limparConsole();
  escreverConsole(
    'vazio',
    nm === 1
      ? `Bem-vindo ao mundo ${lv.m + 1}: ${MUNDOS[lv.m].desc}`
      : 'Escreva seu código e clique em Rodar código.'
  );
  setTimeout(() => editor.refresh(), 0);
}

function rodar() {
  if (!fnRodar || rodando) return;
  const lv = LV[atual],
    codigo = editor.getValue();
  prog.codigos[atual] = codigo;
  salvar();
  limparErro();
  S = criarSim(lv, (Date.now() ^ (Math.random() * 1e9)) | 0);
  prepararCanvas();
  limparConsole();
  let an = {};
  try {
    an = JSON.parse(fnAnalisar(codigo));
  } catch (e) {}
  gravando = true;
  let res;
  try {
    res = JSON.parse(fnRodar(codigo));
  } catch (e) {
    res = { erro: 'Erro inesperado: ' + e.message };
  }
  gravando = false;
  SOM.efeito('iniciar');
  rodando = true;
  $('#btnRodar').disabled = true;
  $('#btnRodar span').textContent = 'Rodando…';
  animar(S.frames, S.logs, () => {
    rodando = false;
    $('#btnRodar').disabled = false;
    $('#btnRodar span').textContent = 'Rodar código';
    concluir(lv, res, an);
  });
}

function falhou(msgs) {
  tentativas++;
  msgs.forEach(m => escreverConsole('ruim', m));
  if (tentativas >= 2) $('#btnSol').hidden = false;
}
function concluir(lv, res, an) {
  if (res.erro) {
    SOM.efeito('erro');
    if (res.linha) {
      marcaErro = res.linha - 1;
      editor.addLineClass(marcaErro, 'background', 'linha-erro');
    }
    falhou([`Erro${res.linha ? ' na linha ' + res.linha : ''}: ${res.erro}`]);
    return;
  }
  if (res.fim) {
    SOM.efeito('falha');
    falhou([res.fim]);
    return;
  }
  const falta = [],
    mt = lv.metas || {};
  const ogros = S.chars.filter(c => c.tipo === 'ogro').length;
  if (mt.ogros && ogros)
    falta.push(`Ainda ${ogros === 1 ? 'há 1 ogro' : 'há ' + ogros + ' ogros'} de pé.`);
  if (mt.gemas && S.gemas.length)
    falta.push(
      `Ainda ${S.gemas.length === 1 ? 'falta 1 gema' : 'faltam ' + S.gemas.length + ' gemas'}.`
    );
  if (guardaPresente())
    falta.push('O guarda ainda está bloqueando a passagem. Ele precisa ouvir a resposta certa.');
  if (mt.bandeira && !(S.bandeira && S.heroi.x === S.bandeira.x && S.heroi.y === S.bandeira.y))
    falta.push('O herói não terminou em cima da bandeira.');
  if (!falta.length) {
    const fr = (lv.requer || []).filter(k => !an[k]);
    if (fr.length)
      falta.push(
        `Você chegou! Mas a regra desta fase pede que você use ${fr.map(k => ROTULO_REQ[k]).join(' e ')}.`
      );
    if (lv.maxLinhas && an.linhas > lv.maxLinhas)
      falta.push(
        `Funcionou! Mas tente com no máximo ${lv.maxLinhas} linhas de código (você usou ${an.linhas}).`
      );
  }
  if (falta.length) {
    SOM.efeito('falha');
    falhou(falta);
    return;
  }
  escreverConsole('bom', 'Fase concluída!');
  SOM.efeito('vitoria');
  if (!feita(atual)) {
    prog.feitas.push(atual);
    salvar();
  }
  atualizarProgresso();
  $('#vitTxt').textContent =
    lv.aprendeu +
    (lv.gerar || lv.setup
      ? ' Esta fase muda a cada partida, então seu código funciona em qualquer versão dela.'
      : '');
  $('#btnProx').hidden = atual >= LV.length - 1;
  if (atual >= LV.length - 1)
    $('#vitTxt').textContent += ' Parabéns: você completou todas as fases!';
  $('#mVit').hidden = false;
  $('#btnProx').focus();
}

$('#btnRodar').onclick = rodar;
$('#btnReset').onclick = () => {
  if (rodando) {
    pararAnim();
    rodando = false;
    $('#btnRodar').disabled = !fnRodar;
    $('#btnRodar span').textContent = 'Rodar código';
  }
  S = criarSim(LV[atual], Date.now() | 0);
  prepararCanvas();
  desenhar(S.frames[0]);
  limparConsole();
  escreverConsole('vazio', 'Fase reiniciada. Seu código continua no editor.');
};
$('#btnDica').onclick = () => {
  const lv = LV[atual];
  if (dicaN < lv.dicas.length) dicaN++;
  $('#dica').className = 'dica on';
  $('#dica').innerHTML = lv.dicas
    .slice(0, dicaN)
    .map((d, i) => `<p style="margin:0 0 6px"><b>Dica ${i + 1}:</b> ${esc(d)}</p>`)
    .join('');
  $('#btnDica span').textContent = dicaN < lv.dicas.length ? 'Mais uma dica' : 'Sem mais dicas';
};
$('#btnSol').onclick = () => {
  const lv = LV[atual];
  $('#dica').className = 'dica on';
  $('#dica').innerHTML =
    `<b>Uma solução possível</b><p style="margin:6px 0 0">Leia linha por linha e tente entender antes de usar.</p><pre>${esc(lv.solucao)}</pre><button class="btn" id="usarSol">Colocar no editor</button>`;
  $('#usarSol').onclick = () => editor.setValue(lv.solucao);
};
document.querySelectorAll('.vel button').forEach(
  b =>
    (b.onclick = () => {
      vel = +b.dataset.v;
      document
        .querySelectorAll('.vel button')
        .forEach(x => x.setAttribute('aria-pressed', x === b));
    })
);

function abrirMapa() {
  $('#listaMundos').innerHTML = MUNDOS.map(
    (m, mi) =>
      `<div class="mundo"><h3>Mundo ${mi + 1}: ${esc(m.nome)}</h3><p>${esc(m.desc)}</p><div class="fases">${LV.map((l, i) => (l.m !== mi ? '' : `<button data-i="${i}" class="${feita(i) ? 'feita' : ''} ${i === atual ? 'atual' : ''}" ${liberada(i) ? '' : 'disabled'} title="${esc(l.nome)}">${i + 1}</button>`)).join('')}</div></div>`
  ).join('');
  $('#listaMundos')
    .querySelectorAll('button[data-i]')
    .forEach(
      b =>
        (b.onclick = () => {
          $('#mMapa').hidden = true;
          carregarFase(+b.dataset.i);
        })
    );
  $('#mMapa').hidden = false;
  $('#mMapa .caixa').scrollTop = 0;
  $('#fecharMapa').focus({ preventScroll: true });
}
$('#btnMusica').onclick = () => SOM.alternar('musica');
$('#btnEfeitos').onclick = () => SOM.alternar('efeitos');
SOM.atualizarBotoes();
$('#btnMapa').onclick = abrirMapa;
$('#fecharMapa').onclick = () => {
  $('#mMapa').hidden = true;
};
$('#btnProx').onclick = () => {
  $('#mVit').hidden = true;
  carregarFase(Math.min(atual + 1, LV.length - 1));
};
$('#btnFicar').onclick = () => {
  $('#mVit').hidden = true;
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    $('#mMapa').hidden = true;
    $('#mVit').hidden = true;
  }
});

carregarFase(atual);
requestAnimationFrame(vida);

/* ---------- Python ---------- */

(async () => {
  try {
    if (typeof loadPyodide !== 'function') throw new Error('sem pyodide');
    // a biblioteca padrão do Python vem em base64 (o servidor não entrega arquivos .zip)
    const fetchOriginal = window.fetch.bind(window);
    window.fetch = async (u, o) => {
      const s = String((u && u.url) || u);
      if (s.endsWith('python_stdlib.zip')) {
        const j = await (
          await fetchOriginal(new URL('pyodide/python_stdlib.json', location.href).href)
        ).json();
        const bin = atob(j.b64),
          b = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
        return new Response(b, {
          status: 200,
          headers: { 'Content-Type': 'application/octet-stream' }
        });
      }
      return fetchOriginal(u, o);
    };
    py = await loadPyodide({ indexURL: new URL('pyodide/', location.href).href });
    py.registerJsModule('jogo', API);
    py.setStdout({ batched: s => log('print', s) });
    py.setStderr({ batched: s => log('ruim', s) });
    // o código que executa o programa do jogador fica em py/executor.py
    const PY = await (await fetchOriginal(new URL('py/executor.py', location.href).href)).text();
    py.runPython(PY);
    fnRodar = py.globals.get('rodar');
    fnAnalisar = py.globals.get('analisar');
    $('#status').hidden = true;
    $('#btnRodar').disabled = false;
  } catch (e) {
    $('#status').textContent =
      'Não consegui carregar o Python. Confira sua internet e recarregue a página.';
  }
})();

window.__masmorra = {
  carregar: i => carregarFase(i),
  LV,
  criarSim,
  API,
  getS: () => S,
  setS: s => {
    S = s;
  },
  setGravando: v => {
    gravando = v;
  },
  rodarPy: c => fnRodar && fnRodar(c),
  analisarPy: c => fnAnalisar && fnAnalisar(c)
};
