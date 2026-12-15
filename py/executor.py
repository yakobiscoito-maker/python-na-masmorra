"""
executor.py — roda o código do jogador com segurança e traduz os erros.

Este arquivo é carregado pelo Pyodide (Python no navegador) em interface.js.
- A classe Heroi é o "heroi" que o jogador usa: cada método chama o módulo
  `jogo` (o objeto API de js/simulacao.js).
- _trace conta as linhas executadas para parar loops infinitos.
- rodar(codigo) executa o programa e devolve um JSON com o erro (se houver),
  já traduzido para português e com o número da linha.
- analisar(codigo) olha a árvore do código (ast) para saber se o jogador usou
  for, while, if, def, class, listas e dicionários (regras de algumas fases).
"""
import jogo, json, sys, ast

ARQ = "<seu código>"

class Heroi:
    def mover_direita(self, passos=1): jogo.mover("direita", passos)
    def mover_esquerda(self, passos=1): jogo.mover("esquerda", passos)
    def mover_cima(self, passos=1): jogo.mover("cima", passos)
    def mover_baixo(self, passos=1): jogo.mover("baixo", passos)
    def mover(self, direcao, passos=1): jogo.mover(direcao, passos)
    def mover_para(self, x, y): jogo.mover_para(x, y)
    def atacar(self): jogo.atacar()
    def dizer(self, texto): jogo.dizer(str(texto))
    def olhar(self, direcao): return str(jogo.olhar(direcao))
    def contar_passos(self, direcao): return int(jogo.contar_passos(direcao))
    def ha_inimigo(self): return bool(jogo.ha_inimigo())
    def na_bandeira(self): return bool(jogo.na_bandeira())
    def posicao(self): return tuple(json.loads(jogo.posicao()))
    def bandeira(self): return tuple(json.loads(jogo.bandeira()))
    def encontrar_gemas(self): return [tuple(p) for p in json.loads(jogo.gemas())]
    def listar_gemas(self): return json.loads(jogo.gemas_det())
    def inimigos(self): return json.loads(jogo.inimigos())
    def perguntar_nome(self): return str(jogo.perguntar_nome())
    def enigma(self): return int(jogo.enigma())
    def cor_pedida(self): return str(jogo.cor_pedida())
    def ler_placa(self): return str(jogo.ler_placa())
    def __repr__(self): return "<o herói>"

_cont = [0]
def _trace(frame, event, arg):
    if frame.f_code.co_filename != ARQ:
        return None
    if event == "line":
        _cont[0] += 1
        if _cont[0] > 300000:
            raise TimeoutError("loop")
    return _trace

def _linha(tb):
    linha = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == ARQ:
            linha = tb.tb_lineno
        tb = tb.tb_next
    return linha

def _traduz(e):
    if isinstance(e, NameError):
        n = getattr(e, "name", None) or "?"
        if n in ("herói", "Heroi", "hero"):
            return f"'{n}' não existe. O nome certo é heroi, tudo minúsculo e sem acento."
        return f"O nome '{n}' não existe. Confira se escreveu certo (sem acentos) ou se criou essa variável antes de usar."
    if isinstance(e, AttributeError):
        n = getattr(e, "name", None)
        if n:
            return f"'{n}' não é um comando conhecido aqui. Confira a escrita ou veja a aba Comandos."
        return "Comando desconhecido: " + str(e)
    if isinstance(e, TypeError):
        s = str(e)
        if "argument" in s:
            return "Quantidade errada de valores dentro dos parênteses. Detalhe: " + s
        return "Tipo de valor errado. Detalhe: " + s
    if isinstance(e, ZeroDivisionError):
        return "Divisão por zero! Nenhum número pode ser dividido por 0."
    if isinstance(e, KeyError):
        return f"A chave {e} não existe nesse dicionário."
    if isinstance(e, IndexError):
        return "Você pediu uma posição que não existe na lista. Lembre que a primeira posição é 0."
    if isinstance(e, ValueError):
        return "Valor inválido. Detalhe: " + str(e)
    if isinstance(e, RecursionError):
        return "Sua função chamou a si mesma vezes demais."
    return type(e).__name__ + ": " + str(e)

def _sintaxe(e):
    msg = e.msg or ""
    if isinstance(e, IndentationError):
        if "expected an indented block" in msg:
            return "Faltou o recuo: as linhas dentro de um for, while, if, def ou class precisam de 4 espaços no começo."
        if "unexpected indent" in msg:
            return "Recuo inesperado: esta linha tem espaços a mais no começo."
        if "unindent" in msg:
            return "O recuo desta linha não combina com as linhas de cima. Use sempre múltiplos de 4 espaços."
        return "Problema de recuo (os espaços no começo da linha): " + msg
    if "expected ':'" in msg:
        return "Faltou o dois-pontos (:) no fim da linha."
    if "never closed" in msg or "unexpected EOF" in msg or "unmatched" in msg:
        return "Algum parêntese, colchete ou chave abriu e não fechou (ou fechou sobrando)."
    if "unterminated string" in msg:
        return "Faltou fechar as aspas do texto."
    if "invalid character" in msg:
        return "Tem um caractere estranho nesta linha. Cuidado com aspas curvas ao copiar texto."
    if "Maybe you meant '=='" in msg or "cannot assign" in msg:
        return "Para comparar use == (dois sinais de igual). Um = sozinho serve para guardar valor."
    if "Perhaps you forgot a comma" in msg:
        return "Parece que faltou uma vírgula ou um parêntese."
    return "Erro de escrita (sintaxe): " + msg

def rodar(codigo):
    _cont[0] = 0
    g = {"heroi": Heroi(), "__name__": "__main__"}
    try:
        comp = compile(codigo, ARQ, "exec")
    except SyntaxError as e:
        return json.dumps({"erro": _sintaxe(e), "linha": e.lineno})
    sys.settrace(_trace)
    try:
        exec(comp, g)
        res = {"ok": True}
    except TimeoutError as e:
        res = {"erro": "Seu código rodou tempo demais. Provavelmente é um loop que nunca termina (um while cuja condição nunca fica falsa).", "linha": _linha(e.__traceback__)}
    except BaseException as e:
        s = str(e)
        if "JOGO_FIM:" in s:
            res = {"fim": s.split("JOGO_FIM:", 1)[1].split("\n")[0]}
        elif "JOGO:" in s:
            res = {"erro": s.split("JOGO:", 1)[1].split("\n")[0], "linha": _linha(e.__traceback__)}
        else:
            res = {"erro": _traduz(e), "linha": _linha(e.__traceback__)}
    finally:
        sys.settrace(None)
    return json.dumps(res)

def analisar(codigo):
    r = {"linhas": 0}
    for l in codigo.splitlines():
        s = l.strip()
        if s and not s.startswith("#"):
            r["linhas"] += 1
    try:
        arv = ast.parse(codigo)
    except SyntaxError:
        return json.dumps(r)
    for n in ast.walk(arv):
        if isinstance(n, ast.For): r["for"] = True
        elif isinstance(n, ast.While): r["while"] = True
        elif isinstance(n, ast.If): r["if"] = True
        elif isinstance(n, ast.FunctionDef):
            r["def"] = True
            if n.args.args: r["def_param"] = True
        elif isinstance(n, ast.ClassDef): r["class"] = True
        elif isinstance(n, (ast.Assign, ast.AugAssign)): r["var"] = True
        elif isinstance(n, ast.Dict): r["dict"] = True
        elif isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "dict": r["dict"] = True
        elif isinstance(n, ast.Subscript) and isinstance(n.slice, ast.Constant) and isinstance(n.slice.value, str): r["chave"] = True
        elif isinstance(n, ast.Attribute) and n.attr == "append": r["append"] = True
    return json.dumps(r)
