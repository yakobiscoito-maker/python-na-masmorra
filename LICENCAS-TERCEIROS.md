# Licenças de terceiros

O conteúdo próprio do Python na Masmorra (código, fases, imagens e sons) está em domínio público (CC0 1.0). As partes abaixo **não são** deste projeto e continuam com as licenças dos seus autores.

## Incluídos nesta pasta

### Pyodide 0.26.4 (pasta `pyodide/`)
Python compilado para rodar no navegador.
- Licença: Mozilla Public License 2.0 (MPL-2.0) — https://www.mozilla.org/MPL/2.0/
- Código-fonte: https://github.com/pyodide/pyodide (versão 0.26.4)
- Os arquivos foram usados sem modificações. A única diferença é que a biblioteca padrão do Python (`python_stdlib.zip`) foi guardada em base64 dentro de `python_stdlib.json`, e o jogo a converte de volta ao carregar.

### Biblioteca padrão do Python (dentro de `pyodide/`)
- Licença: Python Software Foundation License (PSF-2.0) — https://docs.python.org/3/license.html

## Carregados da internet (não estão nesta pasta)

### CodeMirror 5.65.16
Editor de código, carregado de `cdnjs.cloudflare.com`.
- Licença: MIT — https://github.com/codemirror/codemirror5/blob/master/LICENSE

### Fontes do Google Fonts
Pixelify Sans, Nunito e JetBrains Mono, carregadas de `fonts.googleapis.com`.
- Licença: SIL Open Font License 1.1 — https://openfontlicense.org
