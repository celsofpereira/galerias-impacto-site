# Recolhe o texto do site atual (galeriasimpacto.com, Wix) para design/site-atual/<pagina>.md.
# Uso: python scripts/recolher-site-atual.py design/site-atual /rota1 /rota2 ... (no Git Bash: MSYS_NO_PATHCONV=1)
# Usa o Edge headless porque o Wix responde 429 a pedidos diretos. Salta as páginas que já existem.
import re, html, sys, urllib.request, datetime, os, time, subprocess
rotas = ['/'] + sys.argv[2:]
dest = sys.argv[1]
hoje = datetime.date.today().isoformat()
for r in rotas:
    url = 'https://www.galeriasimpacto.com' + r
    nome = r.strip('/') or 'inicio'
    if os.path.exists(os.path.join(dest, nome + '.md')): continue
    s = None
    for espera in (3, 20, 60):
        time.sleep(espera)
        try:
            s = subprocess.run([r'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '--headless=new', '--disable-gpu', '--virtual-time-budget=8000', '--dump-dom', url], capture_output=True, timeout=90).stdout.decode('utf-8', 'ignore')
            if '<title>' in s and len(s) > 50000: break
            print('tentar de novo', r, len(s), flush=True); s = None
        except Exception as e:
            print('tentar de novo', r, e, flush=True); s = None
    if s is None:
        print('ERRO', r); continue
    t = re.search(r'(?is)<title>(.*?)</title>', s)
    s = re.sub(r'(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>', '', s)
    s = re.sub(r'(?i)<h([1-6])[^>]*>', lambda m: '\n' + '#' * int(m.group(1)) + ' ', s)
    s = re.sub(r'(?i)<li[^>]*>', '\n- ', s)
    s = re.sub(r'(?i)<br\s*/?>|</(p|h[1-6]|li|div|span)>', '\n', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = html.unescape(s).replace('\u200b', '').replace('\xa0', ' ')
    linhas = [l.strip() for l in s.splitlines()]
    linhas = [l for l in linhas if l and l not in ('-', '#')]
    out = [];
    for l in linhas:
        if not out or out[-1] != l: out.append(l)
    nome = r.strip('/') or 'inicio'
    with open(os.path.join(dest, nome + '.md'), 'w', encoding='utf-8') as f:
        f.write(f'<!-- {url} · recolhido em {hoje} · {html.unescape(t.group(1)) if t else ""} -->\n\n' + '\n'.join(out) + '\n')
    print('OK', r, len(out))
