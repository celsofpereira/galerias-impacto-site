"""
Recorte das fotos de produto com fundo branco (esboço 29, D-048).

Tira o fundo branco às fotos de produto com o rembg (modelo isnet-general-use) e grava o
recorte em src/assets/recortes/<impressão>.webp, com fundo transparente. A <impressão> são os
primeiros 16 caracteres do SHA-1 do JPG original: o site (src/data/fotos.ts) só usa o recorte
enquanto a foto original for a mesma, venha ela de src/assets/produtos/ ou do Sanity.

Só corre neste computador (a Vercel não o executa): `npm run recortar`.
Precisa de Python com rembg[cpu], Pillow e numpy < 2.3 (o numpy 2.3+ é bloqueado pelo
Controlo Inteligente de Aplicações do Windows).

Opções: --rever gera uma folha de contacto em %TEMP% com os recortes novos, para rever à mão.
As fotos em que o recorte falha vão para EXCLUIDAS (nome do ficheiro sem extensão) e ficam
com o fundo branco.
"""
import hashlib, sys, os, glob, tempfile
from PIL import Image
import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESTINO = os.path.join(RAIZ, 'src', 'assets', 'recortes')
MAXIMO = 1600

# Recortes que falham (o produto perde partes ou fica com manchas): ficam com fundo branco.
EXCLUIDAS = {
    'base-wood-25-sapateira',
    'almofada-allerban-kids',
    'almofada-brasilia',
    'colchao-eternity-multi',
    'colchao-eternity-pocket',
    'protetor-comfort',
    'protetor-tencel-essential',
    'protetor-tencel-kids',
    'cabide-joe-moldura-reta-brilhante',
    'cabides-34',
    'consola-e-moldura-oceano-consola-e-moldura-invicta',
    'consolas-33',
    'consolas-37',
    'quarto-casal-verona',
    'estante-invicto-iii',
    'sala-de-estar-oriental',
    'aparador-ref-r-541810z-e',
    'aparador-ref-r-580688r-e',
    'sala-de-jantar-invicto',
    'sala-de-jantar-mango',
    'sofa-luna-canto-3-lugares-banqueta-5',
}


def impressao(caminho):
    with open(caminho, 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:16]


def fundo_branco(im):
    """True se a moldura de 3 px da foto é quase toda branca."""
    a = np.asarray(im.convert('RGB'))
    moldura = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)])
    return (moldura.min(1) >= 238).mean() >= 0.85


def main():
    rever = '--rever' in sys.argv
    fontes = sorted(glob.glob(os.path.join(RAIZ, 'src', 'assets', 'produtos', '*', '*.jpg')))
    fontes += sorted(glob.glob(os.path.join(RAIZ, 'src', 'assets', 'sanity', '*.jpg')))
    fontes = [f for f in fontes if not os.path.basename(f).startswith('_')]
    os.makedirs(DESTINO, exist_ok=True)

    novos, vistos = [], set()
    sessao = None
    for f in fontes:
        nome = os.path.splitext(os.path.basename(f))[0]
        if nome in EXCLUIDAS:
            continue
        h = impressao(f)
        if h in vistos:
            continue
        vistos.add(h)
        saida = os.path.join(DESTINO, h + '.webp')
        if os.path.exists(saida):
            continue
        im = Image.open(f).convert('RGB')
        if not fundo_branco(im):
            continue
        if sessao is None:
            from rembg import new_session
            sessao = new_session('isnet-general-use')
        from rembg import remove
        im.thumbnail((MAXIMO, MAXIMO))
        recorte = remove(im, session=sessao)
        # Grava num temporário e só depois dá o nome final: um build a correr nunca lê um .webp a meio.
        recorte.save(saida + '.tmp', 'WEBP', quality=88, method=6)
        os.replace(saida + '.tmp', saida)
        novos.append((nome, saida))
        print(f'{len(novos):4d}  {nome}', flush=True)

    print(f'{len(novos)} recortes novos em src/assets/recortes/')
    if rever and novos:
        folha(novos)


def folha(novos):
    """Folha de contacto com os recortes sobre o fundo índigo suave (--indigo-suave)."""
    L, A, cols = 240, 180, 8
    novos = [(n, c) for n, c in novos if os.path.exists(c)]  # sem os apagados entretanto
    fundo = (0xEC, 0xEC, 0xF6)
    for p in range(0, len(novos), 64):
        parte = novos[p:p + 64]
        linhas = (len(parte) + cols - 1) // cols
        folha = Image.new('RGB', (cols * (L + 6) + 6, linhas * (A + 6) + 6), (90, 90, 90))
        for i, (nome, caminho) in enumerate(parte):
            r = Image.open(caminho)
            b = Image.new('RGB', r.size, fundo)
            b.paste(r, (0, 0), r)
            b.thumbnail((L, A))
            folha.paste(b, (6 + (i % cols) * (L + 6), 6 + (i // cols) * (A + 6)))
        destino = os.path.join(tempfile.gettempdir(), f'recortes-{p // 64 + 1}.jpg')
        folha.save(destino, quality=85)
        print('Folha de contacto:', destino)


if __name__ == '__main__':
    main()
