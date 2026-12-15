/**
 * som.js — efeitos e música 8-bit gerados na hora com a Web Audio API.
 *
 * Não há arquivos de áudio: cada som é montado com osciladores e ruído.
 * - SOM.efeito('gema')  toca um efeito (passo, bate, gema, golpe, derrota, vitoria...)
 * - SOM.mundo(n)        troca o tema musical para o mundo n
 * - SOM.alternar(...)   liga/desliga 'musica' ou 'efeitos' (fica salvo no navegador)
 *
 * Os temas musicais (TEMAS) são composições originais escritas como graus da escala:
 * 1 = tônica, 2 = segundo grau... e 0 = pausa. Mude os números para criar novas músicas.
 * O navegador só libera o som depois do primeiro clique ou tecla do jogador.
 */

/* ---------- som: efeitos e música 8-bit (gerados no navegador, composições originais) ---------- */

const SOM = (() => {
  const CH = 'masmorra-som-v1';
  let cfg = { musica: true, efeitos: true };
  try {
    const c = JSON.parse(localStorage.getItem(CH) || 'null');
    if (c) cfg = { musica: c.musica !== false, efeitos: c.efeitos !== false };
  } catch (e) {}
  const guardar = () => {
    try {
      localStorage.setItem(CH, JSON.stringify(cfg));
    } catch (e) {}
  };
  let ctx = null,
    mestre,
    busFx,
    busMus,
    ruido,
    mundoAtual = 0,
    seq = null,
    ultimoPasso = 0,
    passoAlt = 0;
  function iniciar() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch (e) {
      return false;
    }
    mestre = ctx.createDynamicsCompressor();
    mestre.threshold.value = -14;
    mestre.ratio.value = 4;
    mestre.connect(ctx.destination);
    busFx = ctx.createGain();
    busFx.gain.value = cfg.efeitos ? 0.5 : 0;
    busFx.connect(mestre);
    busMus = ctx.createGain();
    busMus.gain.value = cfg.musica ? 0.16 : 0;
    busMus.connect(mestre);
    const n = ctx.sampleRate;
    ruido = ctx.createBuffer(1, n, n);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    if (cfg.musica) tocarMusica();
    return true;
  }
  // ---- blocos de síntese ----
  function tom(
    t,
    f,
    dur,
    { tipo = 'square', vol = 0.3, ate = null, ataque = 0.005, bus = busFx } = {}
  ) {
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function chiado(
    t,
    dur,
    { vol = 0.3, filtro = 'bandpass', f = 1200, ate = null, q = 1, bus = busFx } = {}
  ) {
    const s = ctx.createBufferSource(),
      fl = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = ruido;
    fl.type = filtro;
    fl.frequency.setValueAtTime(f, t);
    fl.Q.value = q;
    if (ate) fl.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl);
    fl.connect(g);
    g.connect(bus);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }
  const nota = m => 440 * Math.pow(2, (m - 69) / 12);
  // ---- efeitos ----
  const EF = {
    passo(t) {
      const ag = performance.now();
      if (ag - ultimoPasso < 70) return;
      ultimoPasso = ag;
      passoAlt ^= 1;
      chiado(t, 0.07, { vol: 0.22, filtro: 'lowpass', f: passoAlt ? 700 : 560 });
      tom(t, passoAlt ? 150 : 130, 0.06, { tipo: 'triangle', vol: 0.18 });
    },
    bate(t) {
      tom(t, 110, 0.18, { tipo: 'square', vol: 0.22, ate: 55 });
      chiado(t, 0.12, { vol: 0.3, filtro: 'lowpass', f: 500 });
    },
    gema(t) {
      [88, 92, 95, 100].forEach((m, i) =>
        tom(t + i * 0.055, nota(m), 0.16, { tipo: 'square', vol: 0.13 })
      );
      tom(t + 0.22, nota(107), 0.25, { tipo: 'triangle', vol: 0.12 });
    },
    golpe(t) {
      chiado(t, 0.12, { vol: 0.35, filtro: 'highpass', f: 900, ate: 3500 });
      tom(t + 0.05, 640, 0.12, { tipo: 'square', vol: 0.14, ate: 260 });
      chiado(t + 0.05, 0.08, { vol: 0.3, filtro: 'bandpass', f: 2500, q: 3 });
    },
    derrota(t) {
      tom(t, 420, 0.38, { tipo: 'square', vol: 0.2, ate: 70 });
      chiado(t + 0.05, 0.3, { vol: 0.25, filtro: 'lowpass', f: 900, ate: 150 });
      tom(t + 0.35, nota(76), 0.1, { tipo: 'square', vol: 0.1 });
      tom(t + 0.43, nota(81), 0.16, { tipo: 'square', vol: 0.1 });
    },
    fala(t) {
      for (let i = 0; i < 3; i++)
        tom(t + i * 0.075, 300 + Math.random() * 260, 0.05, { tipo: 'square', vol: 0.08 });
    },
    certo(t) {
      tom(t, nota(79), 0.1, { vol: 0.13 });
      tom(t + 0.1, nota(84), 0.18, { vol: 0.13 });
    },
    errado(t) {
      tom(t, nota(62), 0.14, { vol: 0.13 });
      tom(t + 0.14, nota(58), 0.24, { vol: 0.13 });
    },
    abre(t) {
      [72, 76, 79, 84].forEach((m, i) =>
        tom(t + i * 0.07, nota(m), 0.12, { tipo: 'triangle', vol: 0.2 })
      );
      chiado(t, 0.3, { vol: 0.1, filtro: 'lowpass', f: 300 });
    },
    iniciar(t) {
      tom(t, nota(72), 0.07, { vol: 0.1 });
      tom(t + 0.07, nota(79), 0.09, { vol: 0.1 });
    },
    erro(t) {
      tom(t, 140, 0.12, { tipo: 'sawtooth', vol: 0.14 });
      tom(t + 0.14, 140, 0.2, { tipo: 'sawtooth', vol: 0.14, ate: 100 });
    },
    falha(t) {
      [67, 63, 60].forEach((m, i) =>
        tom(t + i * 0.13, nota(m), 0.16, { tipo: 'square', vol: 0.13 })
      );
      tom(t + 0.39, nota(55), 0.4, { tipo: 'triangle', vol: 0.2 });
    },
    vitoria(t) {
      // fanfarra curta original
      const mel = [
        [72, 0, 0.1],
        [76, 0.1, 0.1],
        [79, 0.2, 0.1],
        [84, 0.3, 0.22],
        [81, 0.55, 0.1],
        [84, 0.65, 0.1],
        [88, 0.75, 0.5]
      ];
      mel.forEach(([m, d, l]) => tom(t + d, nota(m), l + 0.05, { tipo: 'square', vol: 0.14 }));
      [
        [48, 0, 0.3],
        [55, 0.3, 0.25],
        [60, 0.55, 0.7]
      ].forEach(([m, d, l]) => tom(t + d, nota(m), l, { tipo: 'triangle', vol: 0.3 }));
      chiado(t + 0.75, 0.6, { vol: 0.08, filtro: 'highpass', f: 6000 });
    },
    clique(t) {
      tom(t, 1800, 0.025, { tipo: 'square', vol: 0.05 });
    }
  };
  function efeito(nome) {
    if (!cfg.efeitos || !iniciar() || !EF[nome]) return;
    try {
      EF[nome](ctx.currentTime + 0.01);
    } catch (e) {}
  }
  // ---- música: um tema original por mundo (graus da escala, 0 = pausa) ----
  const TEMAS = [
    {
      bpm: 96,
      base: 60,
      esc: [0, 2, 4, 5, 7, 9, 11],
      acordes: [1, 6, 4, 5],
      mel: [
        1, 3, 5, 3, 6, 5, 3, 0, 4, 6, 5, 4, 3, 2, 1, 0, 1, 3, 5, 8, 7, 6, 5, 0, 4, 3, 2, 4, 5, 0, 0,
        0
      ]
    },
    {
      bpm: 104,
      base: 62,
      esc: [0, 2, 3, 5, 7, 9, 10],
      acordes: [1, 4, 1, 7],
      mel: [
        5, 0, 4, 5, 6, 5, 4, 2, 1, 0, 3, 4, 5, 0, 0, 0, 8, 7, 5, 4, 5, 6, 5, 4, 3, 4, 2, 0, 1, 0, 0,
        0
      ]
    },
    {
      bpm: 100,
      base: 57,
      esc: [0, 2, 3, 5, 7, 8, 10],
      acordes: [1, 6, 3, 7],
      mel: [
        1, 0, 3, 1, 5, 0, 4, 3, 6, 5, 4, 3, 2, 0, 0, 0, 3, 4, 5, 6, 7, 0, 6, 5, 4, 2, 3, 7, 1, 0, 0,
        0
      ]
    },
    {
      bpm: 108,
      base: 65,
      esc: [0, 2, 4, 6, 7, 9, 11],
      acordes: [1, 2, 1, 5],
      mel: [
        3, 4, 5, 0, 5, 6, 7, 5, 4, 0, 2, 3, 4, 0, 0, 0, 8, 7, 6, 5, 6, 4, 5, 3, 2, 3, 4, 2, 1, 0, 0,
        0
      ]
    },
    {
      bpm: 112,
      base: 64,
      esc: [0, 2, 3, 5, 7, 8, 11],
      acordes: [1, 4, 6, 5],
      mel: [
        1, 1, 5, 0, 4, 3, 2, 0, 3, 3, 6, 0, 5, 4, 7, 0, 8, 7, 6, 5, 4, 6, 5, 3, 2, 4, 3, 7, 1, 0, 0,
        0
      ]
    }
  ];
  const grau = (T, g, oit = 0) => {
    const i = g - 1;
    return T.base + T.esc[((i % 7) + 7) % 7] + 12 * (Math.floor(i / 7) + oit);
  };
  function tocarMusica() {
    if (!ctx || seq) return;
    let passo = 0,
      prox = ctx.currentTime + 0.1;
    seq = setInterval(() => {
      if (!ctx || document.hidden) {
        prox = ctx ? ctx.currentTime + 0.1 : 0;
        return;
      }
      const T = TEMAS[mundoAtual] || TEMAS[0],
        dt = 60 / T.bpm / 2; // colcheias
      while (prox < ctx.currentTime + 0.25) {
        const p = passo % 32,
          comp = Math.floor(p / 8),
          ac = T.acordes[comp];
        const m = T.mel[p];
        if (m)
          tom(prox, nota(grau(T, m, 1)), dt * 0.9, {
            tipo: 'square',
            vol: 0.07,
            bus: busMus,
            ataque: 0.01
          });
        if (p % 2 === 0) {
          const b = [0, 4, 2, 4][(p / 2) % 4];
          tom(prox, nota(grau(T, ac + b, -1)), dt * 1.7, {
            tipo: 'triangle',
            vol: 0.22,
            bus: busMus
          });
        }
        if (p % 8 === 4)
          chiado(prox, 0.06, { vol: 0.07, filtro: 'highpass', f: 5000, bus: busMus });
        if (p % 4 === 0)
          tom(prox, nota(grau(T, ac, 0)), dt * 0.25, { tipo: 'triangle', vol: 0.05, bus: busMus });
        passo++;
        prox += dt;
      }
    }, 90);
  }
  function pararMusica() {
    if (seq) {
      clearInterval(seq);
      seq = null;
    }
  }
  function mundo(m) {
    mundoAtual = m;
  }
  function alternar(qual) {
    cfg[qual] = !cfg[qual];
    guardar();
    iniciar();
    if (ctx) {
      if (qual === 'musica') {
        busMus.gain.setTargetAtTime(cfg.musica ? 0.16 : 0, ctx.currentTime, 0.05);
        if (cfg.musica) tocarMusica();
        else
          setTimeout(() => {
            if (!cfg.musica) pararMusica();
          }, 300);
      } else busFx.gain.setTargetAtTime(cfg.efeitos ? 0.5 : 0, ctx.currentTime, 0.02);
    }
    if (qual === 'efeitos' && cfg.efeitos) efeito('clique');
    atualizarBotoes();
  }
  function atualizarBotoes() {
    const bm = document.getElementById('btnMusica'),
      be = document.getElementById('btnEfeitos');
    if (bm) bm.setAttribute('aria-pressed', cfg.musica);
    if (be) be.setAttribute('aria-pressed', cfg.efeitos);
  }
  // o navegador só deixa tocar som depois do primeiro clique ou tecla
  const primeiro = () => {
    iniciar();
    window.removeEventListener('pointerdown', primeiro);
    window.removeEventListener('keydown', primeiro);
  };
  window.addEventListener('pointerdown', primeiro);
  window.addEventListener('keydown', primeiro);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
  return { efeito, mundo, alternar, atualizarBotoes };
})();
