# Python na Masmorra

Um jogo para aprender **Python de verdade** jogando. Você escreve código para guiar um cavaleiro por uma masmorra: anda, derrota ogros, coleta gemas, conversa com guardas e chega à bandeira.

São **24 fases em 5 mundos**, do primeiro comando até dicionários, classes e um algoritmo de labirinto. Tudo em português e tudo roda no navegador, sem instalar nada.

| Mundo | Assunto |
|---|---|
| 1 · Primeiros passos | comandos, ordem e argumentos |
| 2 · Repetição | `for` e `while` |
| 3 · Variáveis e decisões | variáveis, contas, textos e `if/elif/else` |
| 4 · Funções e listas | `def`, parâmetros e listas |
| 5 · Avançado | dicionários, classes e um labirinto |

Tempo médio para terminar: de 5 a 10 horas para quem está começando.

## Como jogar no seu computador

O jogo é feito só de arquivos estáticos (HTML, CSS, JavaScript e imagens), mas precisa ser aberto por um servidor local, porque o navegador não carrega o Python direto de um arquivo.

Com o Python instalado, dentro da pasta do projeto:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

Para publicar na internet, basta enviar a pasta para qualquer hospedagem de site estático, como o **GitHub Pages** (Settings → Pages → Deploy from a branch) ou o **itch.io** (como projeto HTML, com `index.html` na raiz do zip).

## Como o projeto está organizado

```
index.html          estrutura da página
css/estilo.css      visual da página
js/util.js          funções pequenas (sorteio, textos, montagem de mapa)
js/fases.js         os 5 mundos, as 24 fases e a lista de comandos
js/simulacao.js     as regras do jogo (andar, atacar, coletar...), sem desenhar
js/desenho.js       desenha o mapa, os personagens e as animações no <canvas>
js/som.js           efeitos e música 8-bit gerados no navegador
js/interface.js     editor, botões, progresso, animação e carregamento do Python
py/executor.py      roda o código do jogador e traduz os erros para português
pyodide/            o Python que roda no navegador (Pyodide 0.26.4)
sprites/            imagens dos personagens e do cenário (renderizadas em 3D no Blender)
testes/             teste automático das 24 fases
```

### O caminho do código do jogador

1. O jogador clica em **Rodar código**.
2. `interface.js` cria uma partida nova com `criarSim()` e entrega o código ao Python (Pyodide).
3. `py/executor.py` executa o código. Cada `heroi.algo()` chama o objeto `API` de `simulacao.js`.
4. Cada ação muda o estado do jogo e grava um **quadro** com `snap()`: posição, falas, efeito e som.
5. Quando o Python termina, `animar()` toca os quadros um a um, desenhando com `desenho.js` e tocando os sons de `som.js`.
6. `concluir()` confere as metas da fase e mostra a vitória ou o que faltou.

Como tudo é gravado antes de ser mostrado, o jogo consegue parar loops infinitos e mostrar a animação na velocidade que o jogador escolher.

## Como criar sua própria fase

As fases ficam em `js/fases.js`, na lista `LV`. O comentário no topo do arquivo explica cada campo. Um exemplo mínimo:

```js
{
  m: 0,                                   // mundo (0 = Primeiros passos)
  nome: 'Meu corredor',
  licao: '<p>Explique aqui o que o jogador vai aprender.</p>',
  objetivo: 'Pegue a gema e chegue à bandeira.',
  mapa: [
    '#######',
    '#H.G.F#',                            // H herói, G gema, F bandeira
    '#######'
  ],
  metas: { gemas: true, bandeira: true },
  inicial: 'heroi.mover_direita()\n',
  dicas: ['A gema está a 2 passos. A bandeira, a 4.'],
  solucao: 'heroi.mover_direita(4)\n',
  aprendeu: 'Você aprendeu a usar o número de passos!'
}
```

Letras do mapa: `#` parede, `.` chão, `H` herói, `F` bandeira, `G` gema, `O` ogro, `A` aldeão, `S` guarda, `P` placa e `?` casa sorteada (preenchida pela função `setup`).

Para fases que mudam a cada partida, use `gerar(r)` para criar o mapa ou `setup(s, r)` para sortear o que vai nas casas `?`. O `r` é um sorteio com semente, então o teste consegue repetir a mesma partida.

Depois de criar, rode o teste para garantir que a sua `solucao` vence.

## Teste automático

O teste roda a solução de todas as fases. As fases aleatórias são jogadas 25 vezes cada, com sorteios diferentes. Precisa do [Node.js](https://nodejs.org).

```bash
cd testes
npm install
npm test
```

Ao final deve aparecer `24 ok, 0 com falha`.

## Comandos do herói

| Comando | O que faz |
|---|---|
| `heroi.mover_direita(passos)` | também `mover_esquerda`, `mover_cima` e `mover_baixo` |
| `heroi.mover(direcao, passos)` | anda numa direção: `"direita"`, `"esquerda"`, `"cima"` ou `"baixo"` |
| `heroi.mover_para(x, y)` | encontra o caminho até a posição |
| `heroi.atacar()` | ataca quem estiver encostado |
| `heroi.dizer(texto)` | fala algo (os guardas escutam) |
| `heroi.olhar(direcao)` | diz o que há na casa ao lado |
| `heroi.contar_passos(direcao)` | quantas casas livres há em linha reta |
| `heroi.ha_inimigo()` / `heroi.na_bandeira()` | respostas `True` ou `False` |
| `heroi.posicao()` / `heroi.bandeira()` | posições `(x, y)` |
| `heroi.encontrar_gemas()` / `heroi.listar_gemas()` | onde estão as gemas |
| `heroi.inimigos()` | lista de quem está no mapa, como dicionários |
| `heroi.ler_placa()`, `heroi.enigma()`, `heroi.perguntar_nome()`, `heroi.cor_pedida()` | usados em fases específicas |

## Créditos

Feito com a ajuda do Claude (IA da Anthropic), que escreveu o código, modelou os personagens no Blender e compôs os sons. O projeto é aberto e sem fins lucrativos, feito para quem quer aprender a programar.

## Licença

O código, as fases, as imagens e os sons deste projeto estão em **domínio público**, sob a licença [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br). Use, copie e modifique à vontade, inclusive em outros projetos.

A pasta `pyodide/` e as bibliotecas carregadas da internet têm licenças próprias. Veja [LICENCAS-TERCEIROS.md](LICENCAS-TERCEIROS.md).
