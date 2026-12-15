/**
 * fases.js — os mundos, as 24 fases e a lista de comandos.
 *
 * Cada fase em LV é um objeto com:
 *   m          índice do mundo (0 a 4)
 *   nome       título da fase
 *   licao      HTML da aba "Lição"
 *   objetivo   frase curta do objetivo
 *   mapa       lista de textos: '#' parede, '.' chão, 'H' herói, 'F' bandeira,
 *              'G' gema, 'O' ogro, 'A' aldeão, 'S' guarda, 'P' placa,
 *              '?' casa sorteada (setup() decide o que vai nela)
 *   gerar(r)   (opcional) cria um mapa diferente a cada partida usando o sorteio r
 *   setup(s,r) (opcional) ajusta o estado depois de montar o mapa (sortear inimigos, gemas...)
 *   metas      o que precisa acontecer: {bandeira, gemas, ogros}
 *   requer     (opcional) conceitos obrigatórios: 'for', 'while', 'if', 'def', 'class', 'dict'...
 *   maxLinhas  (opcional) limite de linhas de código
 *   inicial    código que aparece no editor
 *   dicas      lista de dicas, mostradas uma por vez
 *   solucao    uma solução que funciona (o teste automático roda todas)
 *   aprendeu   frase mostrada na tela de vitória
 *
 * Para criar uma fase nova, copie uma fase parecida, mude o mapa e os textos,
 * e rode o teste (veja o README).
 */

/* ---------- fases ---------- */

const MUNDOS = [
  { nome: 'Primeiros passos', desc: 'Comandos, ordem e argumentos.' },
  { nome: 'Repetição', desc: 'Loops for e while: faça o computador repetir por você.' },
  { nome: 'Variáveis e decisões', desc: 'Guardar valores, fazer contas, textos e if/elif/else.' },
  { nome: 'Funções e listas', desc: 'Criar seus próprios comandos e trabalhar com listas.' },
  { nome: 'Avançado', desc: 'Dicionários, classes e um algoritmo de labirinto.' }
];
const ROTULO_REQ = {
  for: 'um loop for',
  while: 'um loop while',
  if: 'um if',
  def: 'uma função (def)',
  def_param: 'uma função com parâmetro',
  class: 'uma classe (class)',
  var: 'uma variável',
  append: 'o .append() de lista',
  dict: 'um dicionário { }',
  chave: 'um dicionário acessado com ["chave"]'
};

const LV = [
  /* ===== Mundo 1 ===== */
  {
    m: 0,
    nome: 'Acorde, herói',
    mapa: ['#########', '#H.....F#', '#########'],
    metas: { bandeira: 1 },
    licao: `<p>Você controla o herói escrevendo <b>comandos</b> em Python. Cada linha é uma ordem, e o Python lê de cima para baixo.</p>
<pre>heroi.mover_direita()</pre>
<p><code>heroi</code> é o personagem. O ponto <code>.</code> chama uma ação dele. Os parênteses <code>()</code> dizem "faça agora": sem eles, nada acontece.</p>
<p>Linhas que começam com <code>#</code> são <b>comentários</b>: o Python ignora, servem só para você.</p>`,
    objetivo: 'Leve o herói até a bandeira.',
    inicial: `# Cada linha é um comando para o herói.
# Ele anda 1 quadrado por comando.
heroi.mover_direita()
heroi.mover_direita()
`,
    dicas: [
      'Conte os quadrados entre o herói e a bandeira.',
      'São 6 quadrados. Escreva heroi.mover_direita() seis vezes, uma por linha.'
    ],
    solucao: `heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()`,
    aprendeu:
      'Você deu seus primeiros comandos em Python. O computador faz exatamente o que você escreve, na ordem em que escreve.'
  },

  {
    m: 0,
    nome: 'Virando a esquina',
    mapa: ['#########', '#H..#####', '###.#####', '###....F#', '#########'],
    metas: { bandeira: 1 },
    licao: `<p>O herói anda em quatro direções:</p>
<pre>heroi.mover_direita()
heroi.mover_esquerda()
heroi.mover_cima()
heroi.mover_baixo()</pre>
<p>Repare: em código não usamos acento nem espaço nos nomes. Por isso é <code>heroi</code> e <code>mover_baixo</code>, com sublinhado no lugar do espaço.</p>`,
    objetivo: 'Faça a curva e chegue até a bandeira.',
    inicial: `heroi.mover_direita()
`,
    dicas: [
      'Primeiro vá para a direita até a abertura, depois desça, depois siga para a direita.',
      'Direita 2 vezes, baixo 2 vezes, direita 4 vezes.'
    ],
    solucao: `heroi.mover_direita()
heroi.mover_direita()
heroi.mover_baixo()
heroi.mover_baixo()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()`,
    aprendeu:
      'Combinar direções diferentes forma um caminho. A ordem das linhas é a ordem dos passos.'
  },

  {
    m: 0,
    nome: 'Brilho no escuro',
    mapa: ['#########', '#H.G.####', '####.####', '##G..G.F#', '#########'],
    metas: { bandeira: 1, gemas: 1 },
    licao: `<p>Gemas são pegas automaticamente quando o herói passa por cima delas.</p>
<p>Planeje o caminho antes de escrever: às vezes é preciso ir numa direção, voltar um pouco e seguir de novo.</p>`,
    objetivo: 'Pegue as 3 gemas e termine na bandeira.',
    inicial: `heroi.mover_direita()
`,
    dicas: [
      'A gema de baixo à esquerda exige que você ande para a esquerda antes de seguir para a bandeira.',
      'Direita 3, baixo 2, esquerda 2, direita 5.'
    ],
    solucao: `heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_baixo()
heroi.mover_baixo()
heroi.mover_esquerda()
heroi.mover_esquerda()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()
heroi.mover_direita()`,
    aprendeu: 'Planejar o caminho antes de escrever o código economiza muitas tentativas.'
  },

  {
    m: 0,
    nome: 'Passos largos',
    mapa: ['############', '#H.........#', '##########.#', '#F.........#', '############'],
    metas: { bandeira: 1 },
    maxLinhas: 3,
    licao: `<p>Os comandos de movimento aceitam um número dentro dos parênteses: quantos passos dar.</p>
<pre>heroi.mover_direita(4)   # anda 4 quadrados</pre>
<p>Esse valor dentro dos parênteses se chama <b>argumento</b>. Sem argumento, o herói anda 1 passo.</p>`,
    objetivo: 'Chegue à bandeira usando no máximo 3 linhas de código.',
    inicial: `heroi.mover_direita(9)
`,
    dicas: ['Uma linha para cada trecho reto do caminho.', 'Direita 9, baixo 2, esquerda 9.'],
    solucao: `heroi.mover_direita(9)
heroi.mover_baixo(2)
heroi.mover_esquerda(9)`,
    aprendeu: 'Argumentos deixam um comando mais poderoso: mover_direita(9) vale por nove linhas.'
  },

  {
    m: 0,
    nome: 'O primeiro ogro',
    mapa: ['#########', '#H..O..F#', '#########'],
    metas: { bandeira: 1, ogros: 1 },
    licao: `<p>Um ogro bloqueia o corredor. Fique ao lado dele e ataque:</p>
<pre>heroi.atacar()</pre>
<p>Cada ataque tira 1 de vida. A barrinha vermelha em cima do ogro mostra quanto falta. Este aqui tem 2 de vida.</p>`,
    objetivo: 'Derrote o ogro e chegue à bandeira.',
    inicial: `heroi.mover_direita(2)
`,
    dicas: [
      'Depois de chegar ao lado do ogro, ataque duas vezes.',
      'mover_direita(2), atacar() duas vezes, mover_direita(4).'
    ],
    solucao: `heroi.mover_direita(2)
heroi.atacar()
heroi.atacar()
heroi.mover_direita(4)`,
    aprendeu:
      'Às vezes o mesmo comando precisa ser repetido. No próximo mundo você vai aprender a repetir sem copiar.'
  },

  /* ===== Mundo 2 ===== */
  {
    m: 1,
    nome: 'O loop for',
    mapa: ['###########', '#H.......F#', '#G.G.G.G..#', '###########'],
    metas: { bandeira: 1, gemas: 1 },
    requer: ['for'],
    maxLinhas: 5,
    licao: `<p>Quando um padrão se repete, use um <b>loop</b>:</p>
<pre>for i in range(3):
    heroi.mover_direita()
    heroi.mover_baixo()</pre>
<p><code>range(3)</code> quer dizer "3 vezes". As linhas com <b>4 espaços no começo</b> ficam dentro do loop e se repetem. Isso se chama <b>indentação</b> (recuo).</p>
<p>Não esqueça os dois-pontos <code>:</code> no fim da linha do <code>for</code>.</p>`,
    objetivo: 'Pegue as 4 gemas e chegue à bandeira com no máximo 5 linhas.',
    inicial: `for i in range(4):
    heroi.mover_baixo()
    # complete o padrão aqui (com 4 espaços no começo)
`,
    dicas: [
      'O padrão é: baixo, direita, cima, direita.',
      'Dentro do for: mover_baixo(), mover_direita(), mover_cima(), mover_direita().'
    ],
    solucao: `for i in range(4):
    heroi.mover_baixo()
    heroi.mover_direita()
    heroi.mover_cima()
    heroi.mover_direita()`,
    aprendeu:
      'O for repete um bloco de código quantas vezes você quiser. A indentação diz o que fica dentro dele.'
  },

  {
    m: 1,
    nome: 'Fila de ogros',
    mapa: ['###########', '#H.O.O.O.F#', '###########'],
    metas: { bandeira: 1, ogros: 1 },
    requer: ['for'],
    maxLinhas: 6,
    licao: `<p>Dentro de um loop cabe qualquer comando, inclusive ataques. Pense no que se repete para <b>um</b> ogro e coloque isso no loop.</p>
<pre>for i in range(2):
    heroi.atacar()</pre>
<p>Depois do loop, as linhas <b>sem</b> recuo rodam uma vez só.</p>`,
    objetivo: 'Derrote os 3 ogros e chegue à bandeira com no máximo 6 linhas.',
    inicial: `for i in range(3):
    heroi.mover_direita()
`,
    dicas: [
      'Para cada ogro: andar 1, atacar 2 vezes, andar mais 1.',
      'Depois do loop ainda faltam 2 passos até a bandeira: heroi.mover_direita(2) sem recuo.'
    ],
    solucao: `for i in range(3):
    heroi.mover_direita()
    heroi.atacar()
    heroi.atacar()
    heroi.mover_direita()
heroi.mover_direita(2)`,
    aprendeu:
      'Encontrar o padrão que se repete é uma das habilidades mais importantes de quem programa.'
  },

  {
    m: 1,
    nome: 'Enquanto não chegar',
    gerar: r => {
      const fx = int(r, 5, 12);
      return [
        '###############',
        '#H' + '.'.repeat(fx - 2) + 'F' + '.'.repeat(13 - fx) + '#',
        '###############'
      ];
    },
    metas: { bandeira: 1 },
    requer: ['while'],
    maxLinhas: 3,
    licao: `<p>Aqui a bandeira muda de lugar a cada vez que você roda. Você não sabe quantos passos são!</p>
<p>O <code>while</code> repete <b>enquanto</b> uma condição for verdadeira:</p>
<pre>while not heroi.na_bandeira():
    heroi.mover_direita()</pre>
<p><code>heroi.na_bandeira()</code> responde <code>True</code> (verdadeiro) ou <code>False</code> (falso). O <code>not</code> inverte a resposta.</p>`,
    objetivo: 'Chegue à bandeira, esteja ela onde estiver. Rode mais de uma vez para testar.',
    inicial: `# use while aqui
`,
    dicas: ['A lição mostra exatamente o formato. Lembre do recuo na segunda linha.'],
    solucao: `while not heroi.na_bandeira():
    heroi.mover_direita()`,
    aprendeu:
      'Use for quando você sabe quantas vezes repetir, e while quando depende de alguma coisa acontecer.'
  },

  {
    m: 1,
    nome: 'Ogros teimosos',
    mapa: ['###########', '#H.O.O.O.F#', '###########'],
    metas: { bandeira: 1, ogros: 1 },
    requer: ['while'],
    setup: (s, r) =>
      s.chars.forEach(c => {
        c.vida = c.vidaMax = int(r, 1, 5);
      }),
    licao: `<p>Cada ogro agora tem uma vida diferente, sorteada a cada partida. Atacar 2 vezes nem sempre basta.</p>
<pre>while heroi.ha_inimigo():
    heroi.atacar()</pre>
<p><code>heroi.ha_inimigo()</code> responde <code>True</code> se houver um ogro encostado no herói. Dá para colocar um <code>while</code> <b>dentro</b> de um <code>for</code>: basta aumentar o recuo para 8 espaços.</p>`,
    objetivo: 'Derrote os 3 ogros, que têm vida sorteada, e chegue à bandeira.',
    inicial: `for i in range(3):
    heroi.mover_direita()
    # ataque enquanto houver inimigo
    heroi.mover_direita()
heroi.mover_direita(2)
`,
    dicas: [
      'Troque o comentário por um while com heroi.ha_inimigo().',
      'As linhas dentro do while ficam com 8 espaços de recuo.'
    ],
    solucao: `for i in range(3):
    heroi.mover_direita()
    while heroi.ha_inimigo():
        heroi.atacar()
    heroi.mover_direita()
heroi.mover_direita(2)`,
    aprendeu: 'Loops podem ficar um dentro do outro. A indentação mostra quem está dentro de quem.'
  },

  /* ===== Mundo 3 ===== */
  {
    m: 2,
    nome: 'Caixas com nome',
    gerar: r => {
      const L = int(r, 4, 10),
        W = 13;
      return [
        '#'.repeat(W),
        '#H' + '.'.repeat(L - 1) + '#'.repeat(12 - L),
        '#'.repeat(L) + '.' + '#'.repeat(W - L - 1),
        '#F' + '.'.repeat(L - 1) + '#'.repeat(12 - L),
        '#'.repeat(W)
      ];
    },
    metas: { bandeira: 1 },
    requer: ['var'],
    licao: `<p>Uma <b>variável</b> é uma caixa com nome que guarda um valor:</p>
<pre>passos = heroi.contar_passos("direita")
heroi.mover_direita(passos)</pre>
<p>O <code>=</code> guarda o valor da direita dentro do nome da esquerda. Depois, é só usar o nome. <code>heroi.contar_passos("direita")</code> conta quantos quadrados livres existem naquela direção.</p>`,
    objetivo: 'O corredor muda de tamanho a cada partida. Desça e volte até a bandeira.',
    inicial: `passos = heroi.contar_passos("direita")
`,
    dicas: [
      'Os dois corredores têm o mesmo tamanho. Use a mesma variável para ir e para voltar.',
      'Depois de ir para a direita, desça 2 e volte para a esquerda o mesmo número de passos.'
    ],
    solucao: `passos = heroi.contar_passos("direita")
heroi.mover_direita(passos)
heroi.mover_baixo(2)
heroi.mover_esquerda(passos)`,
    aprendeu:
      'Variáveis guardam informações para usar depois. Elas deixam o código funcionar mesmo quando o mundo muda.'
  },

  {
    m: 2,
    nome: 'O guarda matemático',
    mapa: ['########', '#H.S..F#', '########'],
    metas: { bandeira: 1 },
    requer: ['var'],
    setup: (s, r) => {
      const n = int(r, 3, 20);
      s.guarda.num = n;
      s.guarda.esperado = norm(String(n * 2 + 10));
    },
    licao: `<p>Python faz contas:</p>
<pre>a = 7 + 3     # soma: 10
b = 7 * 3     # multiplicação: 21
c = 7 / 2     # divisão: 3.5
d = 7 // 2    # divisão inteira: 3
e = 7 % 2     # resto da divisão: 1
f = 2 ** 3    # potência: 8</pre>
<p>Para falar, use <code>heroi.dizer(valor)</code>. O guarda só sai da frente com a resposta certa.</p>`,
    objetivo:
      'Descubra o número do guarda com heroi.enigma(), responda o dobro dele mais 10 e chegue à bandeira.',
    inicial: `numero = heroi.enigma()
`,
    dicas: [
      'O dobro é numero * 2. Depois some 10.',
      'resposta = numero * 2 + 10, depois heroi.dizer(resposta) e mover_direita(5).'
    ],
    solucao: `numero = heroi.enigma()
resposta = numero * 2 + 10
heroi.dizer(resposta)
heroi.mover_direita(5)`,
    aprendeu:
      'Variáveis podem guardar o resultado de contas, que é o que a maioria dos programas faz o tempo todo.'
  },

  {
    m: 2,
    nome: 'Olá, guarda',
    mapa: ['########', '#H.S..F#', '########'],
    metas: { bandeira: 1 },
    requer: ['var'],
    setup: (s, r) => {
      const n = pick(r, NOMES_GUARDA);
      s.guarda.nome = n;
      s.guarda.esperado = norm('Olá, ' + n + '!');
    },
    licao: `<p>Texto em Python fica entre aspas e se chama <b>string</b>:</p>
<pre>nome = "Ana"
heroi.dizer("Oi, " + nome)       # junta textos com +
heroi.dizer(f"Oi, {nome}!")      # f-string: o valor entra nas chaves</pre>
<p>A <b>f-string</b> (com <code>f</code> antes das aspas) é o jeito mais prático de montar frases com variáveis.</p>`,
    objetivo: 'O guarda muda a cada partida. Pergunte o nome dele e diga "Olá, NOME!" para passar.',
    inicial: `nome = heroi.perguntar_nome()
`,
    dicas: [
      'Use uma f-string: f"Olá, {nome}!"',
      'heroi.dizer(f"Olá, {nome}!") e depois mover_direita(5).'
    ],
    solucao: `nome = heroi.perguntar_nome()
heroi.dizer(f"Olá, {nome}!")
heroi.mover_direita(5)`,
    aprendeu: 'Strings guardam texto, e f-strings montam frases com valores de variáveis.'
  },

  {
    m: 2,
    nome: 'Ogro ou gema?',
    mapa: ['#######', '#H.?.F#', '#######'],
    metas: { bandeira: 1, ogros: 1, gemas: 1 },
    requer: ['if'],
    setup: (s, r) => {
      const p = s.aleatorios[0];
      if (r() < 0.5) addChar(s, 'ogro', p.x, p.y, 2);
      else addGema(s, p.x, p.y);
    },
    licao: `<p>O <code>if</code> toma decisões:</p>
<pre>if heroi.olhar("direita") == "inimigo":
    heroi.atacar()
else:
    heroi.dizer("Caminho livre!")</pre>
<p><code>==</code> compara dois valores (dois sinais de igual). Um <code>=</code> sozinho guarda valor, não compara.</p>
<p><code>heroi.olhar(direcao)</code> responde: <code>"parede"</code>, <code>"inimigo"</code>, <code>"aldeao"</code>, <code>"guarda"</code>, <code>"gema"</code>, <code>"bandeira"</code>, <code>"placa"</code> ou <code>"vazio"</code>.</p>`,
    objetivo:
      'A cada partida aparece um ogro ou uma gema. Resolva os dois casos e chegue à bandeira.',
    inicial: `heroi.mover_direita()
`,
    dicas: [
      'Depois do primeiro passo, olhe para a direita. Só ataque se for "inimigo".',
      'Se for inimigo, ataque 2 vezes. Em qualquer caso, termine com mover_direita(3).'
    ],
    solucao: `heroi.mover_direita()
if heroi.olhar("direita") == "inimigo":
    heroi.atacar()
    heroi.atacar()
heroi.mover_direita(3)`,
    aprendeu:
      'Com if, o mesmo código serve para situações diferentes. É o programa pensando por você.'
  },

  {
    m: 2,
    nome: 'Caminho imprevisível',
    mapa: ['##########', '#........#', '#H??????F#', '##########'],
    metas: { bandeira: 1, ogros: 1, gemas: 1 },
    requer: ['if'],
    setup: (s, r) => {
      const tipos = embaralhar(r, [
        'ogro',
        'aldeao',
        'gema',
        pick(r, ['ogro', 'gema', 'vazio']),
        pick(r, ['ogro', 'aldeao', 'vazio']),
        pick(r, ['gema', 'vazio'])
      ]);
      s.aleatorios.forEach((p, i) => {
        const t = tipos[i];
        if (t === 'ogro') addChar(s, 'ogro', p.x, p.y, 2);
        else if (t === 'aldeao') addChar(s, 'aldeao', p.x, p.y);
        else if (t === 'gema') addGema(s, p.x, p.y);
      });
    },
    licao: `<p>Quando há mais de duas opções, use <code>elif</code> ("senão, se"):</p>
<pre>coisa = heroi.olhar("direita")
if coisa == "inimigo":
    heroi.atacar()
elif coisa == "aldeao":
    heroi.dizer("Com licença!")
else:
    heroi.dizer("Nada aqui")</pre>
<p>Aldeões são amigos: nunca ataque um! Se você disser "Com licença!", ele sai da frente.</p>`,
    objetivo:
      'O corredor muda a cada partida. Derrote os ogros, peça licença aos aldeões e chegue à bandeira.',
    inicial: `for i in range(7):
    coisa = heroi.olhar("direita")
    # decida o que fazer aqui
    heroi.mover_direita()
`,
    dicas: [
      'Dentro do for: if para "inimigo" (atacar 2 vezes) e elif para "aldeao" (dizer "Com licença!").',
      'O mover_direita() fica fora do if, mas dentro do for: 4 espaços de recuo.'
    ],
    solucao: `for i in range(7):
    coisa = heroi.olhar("direita")
    if coisa == "inimigo":
        heroi.atacar()
        heroi.atacar()
    elif coisa == "aldeao":
        heroi.dizer("Com licença!")
    heroi.mover_direita()`,
    aprendeu: 'if, elif e else juntos cobrem quantos casos você precisar.'
  },

  {
    m: 2,
    nome: 'Contador de gemas',
    mapa: ['############', '#H??????.SF#', '############'],
    metas: { bandeira: 1, gemas: 1 },
    requer: ['var', 'if'],
    setup: (s, r) => {
      let n = 0;
      s.aleatorios.forEach(p => {
        if (r() < 0.5) {
          addGema(s, p.x, p.y);
          n++;
        }
      });
      if (!n) {
        const p = s.aleatorios[int(r, 0, 5)];
        addGema(s, p.x, p.y);
        n = 1;
      }
      s.guarda.esperado = norm(String(n));
      s.guarda.pede = 'Quantas gemas você pegou?';
    },
    licao: `<p>Uma variável pode servir de <b>contador</b>:</p>
<pre>total = 0
total = total + 1   # agora vale 1
total += 1          # atalho: agora vale 2</pre>
<p>Comece com zero antes do loop e some 1 cada vez que algo acontecer.</p>`,
    objetivo:
      'Pegue as gemas (a quantidade muda a cada partida), diga ao guarda quantas pegou e chegue à bandeira.',
    inicial: `total = 0
for i in range(6):
    # se tiver gema à direita, some 1 no total
    heroi.mover_direita()
`,
    dicas: [
      'Dentro do for: if heroi.olhar("direita") == "gema": total += 1',
      'Depois do loop: um passo até ficar ao lado do guarda, heroi.dizer(total) e mais 2 passos até a bandeira.'
    ],
    solucao: `total = 0
for i in range(6):
    if heroi.olhar("direita") == "gema":
        total += 1
    heroi.mover_direita()
heroi.mover_direita()
heroi.dizer(total)
heroi.mover_direita(2)`,
    aprendeu: 'Contadores aparecem em todo lugar: pontos num jogo, curtidas, itens num carrinho.'
  },

  /* ===== Mundo 4 ===== */
  {
    m: 3,
    nome: 'Seu próprio comando',
    mapa: ['##############', '#H.O..O.O...F#', '##############'],
    ogroVida: 3,
    metas: { bandeira: 1, ogros: 1 },
    requer: ['def'],
    licao: `<p>Você pode criar seus próprios comandos com <code>def</code>. Isso se chama <b>função</b>:</p>
<pre>def golpe_triplo():
    heroi.atacar()
    heroi.atacar()
    heroi.atacar()

golpe_triplo()   # usa a função</pre>
<p>A função só roda quando você a chama pelo nome, com os parênteses. Defina primeiro, use depois.</p>`,
    objetivo:
      'Os ogros têm 3 de vida e estão em distâncias diferentes. Crie uma função para derrotá-los.',
    inicial: `def derrotar():
    heroi.atacar()

heroi.mover_direita()
derrotar()
`,
    dicas: [
      'A função precisa atacar 3 vezes.',
      'Distâncias: andar 1, derrotar, andar 3, derrotar, andar 2, derrotar, andar 5.'
    ],
    solucao: `def derrotar():
    heroi.atacar()
    heroi.atacar()
    heroi.atacar()

heroi.mover_direita()
derrotar()
heroi.mover_direita(3)
derrotar()
heroi.mover_direita(2)
derrotar()
heroi.mover_direita(5)`,
    aprendeu: 'Funções dão nome a um pedaço de código e evitam repetição.'
  },

  {
    m: 3,
    nome: 'Poços de gemas',
    mapa: [
      '############',
      '#H........F#',
      '##G#.#.#.###',
      '####G#.#.###',
      '######G#.###',
      '########G###',
      '############'
    ],
    metas: { bandeira: 1, gemas: 1 },
    requer: ['def_param'],
    licao: `<p>Funções podem receber valores, chamados <b>parâmetros</b>:</p>
<pre>def descer_e_subir(n):
    heroi.mover_baixo(n)
    heroi.mover_cima(n)

descer_e_subir(2)</pre>
<p>Também dá para o <code>range</code> começar de outro número: <code>range(1, 5)</code> gera 1, 2, 3, 4.</p>`,
    objetivo: 'Cada poço é mais fundo que o anterior. Pegue as 4 gemas e chegue à bandeira.',
    inicial: `def poco(profundidade):
    pass  # troque pelo seu código

`,
    dicas: [
      'Poços de profundidade 1, 2, 3 e 4, um a cada 2 quadrados.',
      'for n in range(1, 5): direita, poco(n), direita. Depois mais um passo para a bandeira.'
    ],
    solucao: `def poco(profundidade):
    heroi.mover_baixo(profundidade)
    heroi.mover_cima(profundidade)

for n in range(1, 5):
    heroi.mover_direita()
    poco(n)
    heroi.mover_direita()
heroi.mover_direita()`,
    aprendeu: 'Parâmetros tornam uma função flexível: o mesmo código serve para valores diferentes.'
  },

  {
    m: 3,
    nome: 'Lista de tesouros',
    gerar: r => {
      const m = sala(11, 7);
      por(m, 1, 1, 'H');
      por(m, 9, 5, 'F');
      return m;
    },
    metas: { bandeira: 1, gemas: 1 },
    requer: ['for'],
    maxLinhas: 6,
    setup: (s, r) => {
      const n = int(r, 4, 5);
      espalhar(
        s,
        r,
        n,
        p =>
          !(p.x === 1 && p.y === 1) &&
          !(p.x === 9 && p.y === 5) &&
          !s.gemas.some(g => g.x === p.x && g.y === p.y)
      ).forEach(p => addGema(s, p.x, p.y));
    },
    licao: `<p>Uma <b>lista</b> guarda vários valores em ordem, entre colchetes:</p>
<pre>numeros = [10, 20, 30]
print(numeros[0])    # primeiro item: 10
print(len(numeros))  # tamanho: 3
for n in numeros:
    print(n)</pre>
<p><code>heroi.encontrar_gemas()</code> devolve uma lista de posições <code>(x, y)</code>. O <code>x</code> cresce para a direita e o <code>y</code> para baixo (os números aparecem nas bordas). <code>heroi.mover_para(x, y)</code> leva o herói até lá.</p>
<pre>x, y = (3, 5)   # separa os dois valores</pre>`,
    objetivo: 'As gemas mudam de lugar a cada partida. Pegue todas e vá até a bandeira, em (9, 5).',
    inicial: `gemas = heroi.encontrar_gemas()
print(gemas)
`,
    dicas: [
      'Percorra a lista com for gema in gemas: e separe x, y = gema.',
      'Depois do loop: heroi.mover_para(9, 5).'
    ],
    solucao: `gemas = heroi.encontrar_gemas()
for gema in gemas:
    x, y = gema
    heroi.mover_para(x, y)
heroi.mover_para(9, 5)`,
    aprendeu:
      'Listas e for formam a dupla mais usada do Python: para cada item da lista, faça algo.'
  },

  {
    m: 3,
    nome: 'A mensagem secreta',
    mapa: ['##############', '#H.P.P.P.PS.F#', '##############'],
    metas: { bandeira: 1 },
    requer: ['append'],
    setup: (s, r) => {
      const f = pick(r, [
        'o python é divertido',
        'eu sei usar listas',
        'código limpo vence ogros',
        'cada fase me fortalece',
        'loops economizam muito trabalho'
      ]);
      f.split(' ').forEach((w, i) => {
        s.placas[i].texto = w;
      });
      s.guarda.esperado = norm(f);
      s.guarda.pede = 'Qual é a mensagem das placas?';
    },
    licao: `<p>Listas podem crescer com <code>.append()</code>:</p>
<pre>palavras = []             # lista vazia
palavras.append("oi")
palavras.append("mundo")
frase = " ".join(palavras)  # "oi mundo"</pre>
<p><code>" ".join(lista)</code> junta os textos colocando um espaço entre eles. <code>heroi.ler_placa()</code> lê a placa em que o herói está pisando.</p>`,
    objetivo: 'Leia as 4 placas, junte as palavras numa frase, diga ao guarda e chegue à bandeira.',
    inicial: `palavras = []
for i in range(4):
    heroi.mover_direita(2)
    # leia a placa e guarde a palavra
`,
    dicas: [
      'Dentro do for: palavras.append(heroi.ler_placa())',
      'Depois: frase = " ".join(palavras), heroi.dizer(frase) e mover_direita(3).'
    ],
    solucao: `palavras = []
for i in range(4):
    heroi.mover_direita(2)
    palavras.append(heroi.ler_placa())
frase = " ".join(palavras)
heroi.dizer(frase)
heroi.mover_direita(3)`,
    aprendeu: 'Começar com uma lista vazia e ir adicionando itens é um padrão muito comum.'
  },

  /* ===== Mundo 5 ===== */
  {
    m: 4,
    nome: 'Ogros e aldeões',
    gerar: r => {
      const m = sala(13, 9);
      por(m, 1, 1, 'H');
      por(m, 11, 7, 'F');
      return m;
    },
    metas: { bandeira: 1, ogros: 1 },
    requer: ['chave'],
    setup: (s, r) => {
      const fl = s.bandeira,
        h = s.heroi,
        oc = [];
      const ok = p =>
        p.x >= 3 && cheb(p, h) >= 3 && cheb(p, fl) >= 2 && oc.every(q => cheb(p, q) >= 3);
      for (let i = 0; i < 6; i++) {
        const p = espalhar(s, r, 1, ok)[0];
        if (!p) break;
        oc.push(p);
        addChar(s, i < 3 ? 'ogro' : 'aldeao', p.x, p.y, 2);
      }
    },
    licao: `<p>Um <b>dicionário</b> guarda pares de <b>chave</b> e <b>valor</b>, entre chaves:</p>
<pre>ogro = {"nome": "Grug", "tipo": "ogro", "x": 4, "y": 2}
print(ogro["nome"])   # Grug
print(ogro["x"])      # 4</pre>
<p><code>heroi.inimigos()</code> devolve uma lista de dicionários, um para cada personagem, com as chaves <code>"nome"</code>, <code>"tipo"</code>, <code>"x"</code>, <code>"y"</code> e <code>"vida"</code>. O tipo é <code>"ogro"</code> ou <code>"aldeao"</code>.</p>
<p>Atenção: <code>heroi.atacar()</code> acerta quem estiver encostado. Se for um aldeão, você perde!</p>`,
    objetivo:
      'Derrote só os ogros (as posições mudam a cada partida) e chegue à bandeira em (11, 7).',
    inicial: `for alvo in heroi.inimigos():
    print(alvo)
`,
    dicas: [
      'Use if alvo["tipo"] == "ogro": antes de ir atrás dele.',
      'Vá para o lado esquerdo do ogro: heroi.mover_para(alvo["x"] - 1, alvo["y"]), depois while heroi.ha_inimigo(): heroi.atacar().'
    ],
    solucao: `for alvo in heroi.inimigos():
    if alvo["tipo"] == "ogro":
        heroi.mover_para(alvo["x"] - 1, alvo["y"])
        while heroi.ha_inimigo():
            heroi.atacar()
heroi.mover_para(11, 7)`,
    aprendeu: 'Dicionários descrevem coisas com várias informações, como fichas de personagens.'
  },

  {
    m: 4,
    nome: 'Contando cores',
    mapa: [
      '############',
      '#H.........#',
      '#..........#',
      '#..........#',
      '##########S#',
      '##########F#',
      '############'
    ],
    metas: { bandeira: 1 },
    requer: ['dict'],
    setup: (s, r) => {
      const cores = ['vermelha', 'azul', 'verde'],
        cont = {};
      const livres = [];
      for (let y = 1; y <= 3; y++)
        for (let x = 1; x <= 10; x++) if (!(x === 1 && y === 1)) livres.push({ x, y });
      embaralhar(r, livres);
      let k = 0;
      cores.forEach(c => {
        cont[c] = int(r, 1, 3);
        for (let i = 0; i < cont[c]; i++) {
          const p = livres[k++];
          addGema(s, p.x, p.y, c);
        }
      });
      const c = pick(r, cores);
      s.guarda.cor = c;
      s.guarda.esperado = norm(String(cont[c]));
    },
    licao: `<p>Dicionários são ótimos para <b>contar</b> coisas:</p>
<pre>contagem = {}
for fruta in ["maçã", "uva", "maçã"]:
    contagem[fruta] = contagem.get(fruta, 0) + 1
print(contagem)   # {'maçã': 2, 'uva': 1}</pre>
<p><code>.get(chave, 0)</code> devolve o valor da chave, ou 0 se ela ainda não existir. <code>heroi.listar_gemas()</code> devolve dicionários com <code>"x"</code>, <code>"y"</code> e <code>"cor"</code>. <code>heroi.cor_pedida()</code> diz qual cor o guarda quer.</p>`,
    objetivo:
      'Conte as gemas de cada cor, responda ao guarda quantas existem da cor pedida e chegue à bandeira em (10, 5).',
    inicial: `contagem = {}
for gema in heroi.listar_gemas():
    print(gema["cor"])
`,
    dicas: [
      'Dentro do for: contagem[gema["cor"]] = contagem.get(gema["cor"], 0) + 1',
      'Depois: cor = heroi.cor_pedida(), heroi.dizer(contagem[cor]) e heroi.mover_para(10, 5).'
    ],
    solucao: `contagem = {}
for gema in heroi.listar_gemas():
    cor = gema["cor"]
    contagem[cor] = contagem.get(cor, 0) + 1
cor = heroi.cor_pedida()
heroi.dizer(contagem[cor])
heroi.mover_para(10, 5)`,
    aprendeu:
      'Contar com dicionário é um truque clássico, usado em estatísticas, jogos e análise de dados.'
  },

  {
    m: 4,
    nome: 'Classe de caçador',
    mapa: ['#############', '#H??????.S.F#', '#############'],
    metas: { bandeira: 1, ogros: 1 },
    requer: ['class'],
    setup: (s, r) => {
      const idx = embaralhar(r, [0, 1, 2, 3, 4, 5]).slice(0, int(r, 2, 4));
      idx.forEach(i => {
        const p = s.aleatorios[i];
        addChar(s, 'ogro', p.x, p.y, int(r, 1, 4));
      });
      s.guarda.esperado = norm(String(idx.length));
      s.guarda.pede = 'Quantos ogros você derrotou?';
    },
    licao: `<p>Uma <b>classe</b> é um molde que junta dados e funções. As funções dentro dela se chamam <b>métodos</b>:</p>
<pre>class Contador:
    def __init__(self):
        self.valor = 0      # dado guardado no objeto

    def somar(self):
        self.valor += 1

c = Contador()   # cria um objeto
c.somar()
print(c.valor)   # 1</pre>
<p><code>__init__</code> roda quando o objeto é criado. <code>self</code> é o próprio objeto: é por ele que os métodos acessam os dados.</p>`,
    objetivo:
      'Crie uma classe Cacador que derrota ogros e conta quantos derrotou. Diga a conta ao guarda e chegue à bandeira.',
    inicial: `class Cacador:
    def __init__(self):
        self.abates = 0

    def cacar(self):
        pass  # ataque enquanto houver inimigo e some 1 em self.abates

cacador = Cacador()
for i in range(6):
    if heroi.olhar("direita") == "inimigo":
        cacador.cacar()
    heroi.mover_direita()
`,
    dicas: [
      'Em cacar: while heroi.ha_inimigo(): heroi.atacar() e depois self.abates += 1.',
      'No fim: heroi.mover_direita(), heroi.dizer(cacador.abates) e heroi.mover_direita(3).'
    ],
    solucao: `class Cacador:
    def __init__(self):
        self.abates = 0

    def cacar(self):
        while heroi.ha_inimigo():
            heroi.atacar()
        self.abates += 1

cacador = Cacador()
for i in range(6):
    if heroi.olhar("direita") == "inimigo":
        cacador.cacar()
    heroi.mover_direita()
heroi.mover_direita()
heroi.dizer(cacador.abates)
heroi.mover_direita(3)`,
    aprendeu: 'Classes organizam programas grandes: cada objeto cuida dos próprios dados.'
  },

  {
    m: 4,
    nome: 'O labirinto',
    limite: 900,
    gerar: r => {
      const W = 13,
        H = 9,
        g = Array.from({ length: H }, () => Array(W).fill('#'));
      const st = [[1, 1]];
      g[1][1] = '.';
      while (st.length) {
        const [x, y] = st[st.length - 1];
        const op = [
          [2, 0],
          [-2, 0],
          [0, 2],
          [0, -2]
        ].filter(([dx, dy]) => {
          const nx = x + dx,
            ny = y + dy;
          return nx > 0 && ny > 0 && nx < W - 1 && ny < H - 1 && g[ny][nx] === '#';
        });
        if (!op.length) {
          st.pop();
          continue;
        }
        const [dx, dy] = op[Math.floor(r() * op.length)];
        g[y + dy / 2][x + dx / 2] = '.';
        g[y + dy][x + dx] = '.';
        st.push([x + dx, y + dy]);
      }
      g[1][1] = 'H';
      g[H - 2][W - 2] = 'F';
      return g.map(l => l.join(''));
    },
    metas: { bandeira: 1 },
    requer: ['while'],
    licao: `<p>O labirinto é diferente a cada partida, então você precisa de um <b>algoritmo</b>: uma receita que funciona sempre.</p>
<p>A <b>regra da mão direita</b>: imagine encostar a mão direita na parede e nunca soltar. A cada passo:</p>
<ul><li>se dá para virar à direita, vire e ande;</li><li>senão, se dá para seguir em frente, ande;</li><li>senão, vire à esquerda (sem andar).</li></ul>
<p>Guarde as direções numa lista e use o resto da divisão <code>%</code> para girar sem sair dela:</p>
<pre>ordem = ["cima", "direita", "baixo", "esquerda"]
d = 1                    # olhando para a "direita"
direita_dele = ordem[(d + 1) % 4]
heroi.mover(ordem[d])    # anda na direção atual</pre>`,
    objetivo:
      'Saia de qualquer labirinto e chegue à bandeira. Rode várias vezes para testar labirintos diferentes.',
    inicial: `ordem = ["cima", "direita", "baixo", "esquerda"]
d = 1

while not heroi.na_bandeira():
    direita_dele = ordem[(d + 1) % 4]
    # aplique a regra da mão direita aqui
`,
    dicas: [
      'Use heroi.olhar(direcao) != "parede" para saber se dá para ir.',
      'if olhar(direita_dele) não é parede: d = (d + 1) % 4 e mover. elif olhar(ordem[d]) não é parede: mover. else: d = (d - 1) % 4.'
    ],
    solucao: `ordem = ["cima", "direita", "baixo", "esquerda"]
d = 1

while not heroi.na_bandeira():
    direita_dele = ordem[(d + 1) % 4]
    if heroi.olhar(direita_dele) != "parede":
        d = (d + 1) % 4
        heroi.mover(ordem[d])
    elif heroi.olhar(ordem[d]) != "parede":
        heroi.mover(ordem[d])
    else:
        d = (d - 1) % 4`,
    aprendeu:
      'Você escreveu um algoritmo de verdade: uma regra simples que resolve qualquer labirinto desse tipo.'
  },

  {
    m: 4,
    nome: 'O chefão',
    ogroVida: 3,
    gerar: r => {
      const m = sala(14, 9);
      por(m, 1, 1, 'H');
      por(m, 12, 7, 'F');
      return m;
    },
    metas: { bandeira: 1, ogros: 1, gemas: 1 },
    requer: ['def'],
    setup: (s, r) => {
      const fl = s.bandeira,
        h = s.heroi,
        oc = [];
      const ok = p =>
        p.x >= 3 && cheb(p, h) >= 3 && cheb(p, fl) >= 2 && oc.every(q => cheb(p, q) >= 3);
      for (let i = 0; i < 5; i++) {
        const p = espalhar(s, r, 1, ok)[0];
        if (!p) break;
        oc.push(p);
        addChar(s, i < 3 ? 'ogro' : 'aldeao', p.x, p.y, 3);
      }
      espalhar(
        s,
        r,
        5,
        p =>
          !(p.x === h.x && p.y === h.y) &&
          !(p.x === fl.x && p.y === fl.y) &&
          !charEm(s, p.x, p.y) &&
          !s.gemas.some(g => g.x === p.x && g.y === p.y)
      ).forEach(p => addGema(s, p.x, p.y));
    },
    licao: `<p>Hora de usar tudo junto: funções, listas, dicionários, loops e decisões.</p>
<p>Ferramentas úteis aqui:</p>
<ul><li><code>heroi.inimigos()</code>: lista de dicionários dos personagens</li><li><code>heroi.encontrar_gemas()</code>: lista de posições (x, y)</li><li><code>heroi.bandeira()</code>: posição (x, y) da bandeira</li><li><code>heroi.mover_para(x, y)</code>: caminha até lá desviando dos obstáculos</li></ul>
<p>Dica de profissional: divida o problema em funções pequenas, como <code>derrotar(ogro)</code> e <code>coletar_tudo()</code>.</p>`,
    objetivo:
      'Derrote todos os ogros (3 de vida), poupe os aldeões, pegue todas as gemas e termine na bandeira.',
    inicial: `def derrotar(ogro):
    pass  # vá até o lado do ogro e ataque até ele cair

`,
    dicas: [
      'derrotar: heroi.mover_para(ogro["x"] - 1, ogro["y"]) e while heroi.ha_inimigo(): heroi.atacar().',
      'Depois: um for nos inimigos (só tipo "ogro"), um for nas gemas e, no fim, x, y = heroi.bandeira() e heroi.mover_para(x, y).'
    ],
    solucao: `def derrotar(ogro):
    heroi.mover_para(ogro["x"] - 1, ogro["y"])
    while heroi.ha_inimigo():
        heroi.atacar()

for alvo in heroi.inimigos():
    if alvo["tipo"] == "ogro":
        derrotar(alvo)

for x, y in heroi.encontrar_gemas():
    heroi.mover_para(x, y)

x, y = heroi.bandeira()
heroi.mover_para(x, y)`,
    aprendeu:
      'Você venceu a masmorra! Juntou funções, listas, dicionários, loops e decisões num programa completo.'
  }
];

const COMANDOS = [
  [
    'heroi.mover_direita(passos)',
    'Anda para a direita. Também existem mover_esquerda, mover_cima e mover_baixo. Sem número, anda 1.',
    0
  ],
  ['heroi.atacar()', 'Ataca quem estiver encostado no herói. Nunca use perto de aldeões!', 0],
  ['heroi.na_bandeira()', 'True se o herói está em cima da bandeira.', 1],
  ['heroi.ha_inimigo()', 'True se há um ogro encostado no herói.', 1],
  ['heroi.contar_passos(direcao)', 'Quantos quadrados livres existem naquela direção.', 2],
  ['heroi.dizer(texto)', 'O herói fala. Guardas e aldeões escutam.', 2],
  ['heroi.enigma()', 'O guarda diz um número.', 2],
  ['heroi.perguntar_nome()', 'O guarda diz o nome dele.', 2],
  [
    'heroi.olhar(direcao)',
    'O que há ao lado: "parede", "inimigo", "aldeao", "guarda", "gema", "bandeira", "placa" ou "vazio".',
    2
  ],
  ['heroi.encontrar_gemas()', 'Lista com a posição (x, y) de cada gema.', 3],
  ['heroi.mover_para(x, y)', 'Caminha até a posição, desviando de paredes e personagens.', 3],
  ['heroi.ler_placa()', 'Texto da placa onde o herói está.', 3],
  ['heroi.posicao()', 'Posição (x, y) do herói.', 3],
  ['heroi.bandeira()', 'Posição (x, y) da bandeira.', 3],
  ['heroi.inimigos()', 'Lista de dicionários com "nome", "tipo", "x", "y" e "vida".', 4],
  ['heroi.listar_gemas()', 'Lista de dicionários com "x", "y" e "cor".', 4],
  ['heroi.cor_pedida()', 'A cor de gema que o guarda quer saber.', 4],
  [
    'heroi.mover(direcao, passos)',
    'Anda na direção escrita: "cima", "direita", "baixo" ou "esquerda".',
    4
  ],
  ['print(valor)', 'Mostra qualquer valor no console, embaixo do mapa. Ótimo para investigar.', 0]
];
