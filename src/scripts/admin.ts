/*
 * Painel da loja (D-057, esboço 32). As alterações ficam guardadas no browser até "Publicar",
 * que as envia todas num só commit (uma só reconstrução do site).
 */

interface Produto {
  slug: string;
  nome: string;
  categoria: string;
  subcategoria: string;
  foto: string;
  etiqueta?: 'Novidade';
  galeria?: string[];
  caracteristicas?: string[];
}
interface Projeto {
  foto: string;
  categoria: string;
}
interface Testemunho {
  texto: string;
  autor: string;
  contexto?: string;
}
interface Textos {
  inicio: { sobretitulo: string; titulo: string; apoio: string };
  horario: { linhas: string[]; notaOrcamentos: string };
}
interface Dados {
  produtos: Produto[];
  projetos: Projeto[];
  testemunhos: Testemunho[];
  textos: Textos;
}
type Secao = keyof Dados;
interface Catalogo {
  categorias: { slug: string; rotulo: string; subcategorias: { slug: string; rotulo: string }[] }[];
  tiposProjeto: { id: string; nome: string }[];
}

const catalogo: Catalogo = JSON.parse(document.getElementById('catalogo')!.textContent!);
const $ = <T extends HTMLElement = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel)!;

let repo = '';
let versao = '';
let dados: Dados;
let fotosRepo: { produtos: Record<string, string[]>; projetos: string[] } = { produtos: {}, projetos: [] };
/** Fotos enviadas mas ainda não publicadas: caminho → { blob, url local para mostrar } */
let fotosNovas = new Map<string, { blob: string; url: string }>();
let alterado = new Set<Secao>();
/** Produtos criados nesta sessão (o endereço ainda acompanha o nome). */
let novos = new Set<Produto>();
let secao: Secao = 'produtos';
let filtroCategoria = '';
let pesquisa = '';
let selecionado: Produto | null = null;
let filtroTipo = '';
/** Ecrã de mudar a palavra-passe (fora das secções de conteúdo). */
let ecraSenha = false;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const rotuloCategoria = (slug: string) => catalogo.categorias.find((c) => c.slug === slug)?.rotulo ?? slug;
const rotuloSub = (cat: string, sub: string) =>
  catalogo.categorias.find((c) => c.slug === cat)?.subcategorias.find((s) => s.slug === sub)?.rotulo ?? sub;

// ---------- Avisos e estado ----------

function aviso(texto: string, tipo: 'info' | 'erro' | 'ok' = 'info') {
  const el = $('[data-aviso]');
  el.textContent = texto;
  el.dataset.tipo = tipo;
  el.hidden = !texto;
  if (texto) el.scrollIntoView({ block: 'nearest' });
}

function marcar(s: Secao) {
  alterado.add(s);
  atualizarTopo();
}

function atualizarTopo() {
  const n = alterado.size;
  $('[data-pendente]').textContent = n ? `Alterações por publicar: ${[...alterado].map((s) => nomeSecao[s]).join(', ')}` : '';
  $<HTMLButtonElement>('[data-publicar]').disabled = !n;
  $('[data-descartar]').hidden = !n;
}

const nomeSecao: Record<Secao, string> = { produtos: 'produtos', projetos: 'projetos', testemunhos: 'testemunhos', textos: 'textos' };

// ---------- Pedidos ----------

async function api<T>(caminho: string, corpo?: unknown): Promise<{ ok: boolean; estado: number; dados: T & { erro?: string; detalhes?: string[] } }> {
  const r = await fetch(`/api/admin/${caminho}`, {
    method: corpo === undefined ? 'GET' : 'POST',
    headers: corpo === undefined ? {} : { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    credentials: 'same-origin',
  });
  const d = await r.json().catch(() => ({ erro: 'Resposta inválida do servidor.' }));
  return { ok: r.ok, estado: r.status, dados: d };
}

/** `silencioso`: na abertura da página, sem sessão fica simplesmente o ecrã de entrada. */
async function carregar(silencioso = false) {
  const r = await api<{ repo: string; versao: string; dados: Dados; fotos: typeof fotosRepo }>('conteudo');
  if (r.estado === 401) return silencioso ? undefined : mostrarEntrar();
  if (!r.ok) return aviso(r.dados.erro ?? 'Erro ao carregar.', 'erro');
  repo = r.dados.repo;
  versao = r.dados.versao;
  dados = r.dados.dados;
  fotosRepo = r.dados.fotos;
  fotosNovas = new Map();
  alterado = new Set();
  novos = new Set();
  selecionado = null;
  $('[data-topo]').hidden = false;
  atualizarTopo();
  desenhar();
}

function mostrarEntrar() {
  $('[data-topo]').hidden = true;
  location.reload();
}

// ---------- Fotos ----------

const caminhoProduto = (cat: string, nome: string) => `src/assets/produtos/${cat}/${nome}.jpg`;
const caminhoProjeto = (nome: string) => `src/assets/projetos/${nome}.jpg`;

function urlFoto(caminho: string) {
  return fotosNovas.get(caminho)?.url ?? `https://raw.githubusercontent.com/${repo}/${versao}/${caminho}`;
}

const ocupado = (caminho: string) => {
  if (fotosNovas.has(caminho)) return true;
  const m = caminho.match(/^src\/assets\/produtos\/([^/]+)\/(.+)\.jpg$/);
  if (m) return (fotosRepo.produtos[m[1]] ?? []).includes(m[2]);
  const p = caminho.match(/^src\/assets\/projetos\/(.+)\.jpg$/);
  return p ? fotosRepo.projetos.includes(p[1]) : true;
};

/** Reduz a foto a 1600 px (lado maior) em JPEG e envia-a; devolve o blob do GitHub. */
async function enviarFoto(ficheiro: File): Promise<{ blob: string; url: string }> {
  let imagem: ImageBitmap;
  try {
    imagem = await createImageBitmap(ficheiro, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`${ficheiro.name}: formato não suportado. Use JPEG ou PNG.`);
  }
  const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height));
  const tela = document.createElement('canvas');
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  const ctx = tela.getContext('2d')!;
  ctx.fillStyle = 'white'; // fundo das fotos com transparência (PNG)
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.drawImage(imagem, 0, 0, tela.width, tela.height);
  const jpeg = await new Promise<Blob>((ok) => tela.toBlob((b) => ok(b!), 'image/jpeg', 0.86));
  const base64 = await new Promise<string>((ok) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result).split(',')[1]);
    leitor.readAsDataURL(jpeg);
  });
  const r = await api<{ blob: string }>('foto', { dados: base64 });
  if (r.estado === 401) {
    mostrarEntrar();
    throw new Error('Sessão terminada.');
  }
  if (!r.ok) throw new Error(`${ficheiro.name}: ${r.dados.erro ?? 'erro ao enviar'}`);
  return { blob: r.dados.blob, url: URL.createObjectURL(jpeg) };
}

async function receberFotos(input: HTMLInputElement, nomear: () => string, usar: (nome: string) => void) {
  const ficheiros = [...(input.files ?? [])];
  input.value = '';
  if (!ficheiros.length) return;
  aviso(`A enviar ${ficheiros.length === 1 ? '1 foto' : `${ficheiros.length} fotos`}…`);
  const erros: string[] = [];
  for (const f of ficheiros) {
    try {
      const enviada = await enviarFoto(f);
      const caminho = nomear();
      fotosNovas.set(caminho, enviada);
      usar(caminho.split('/').pop()!.slice(0, -4));
    } catch (e) {
      erros.push((e as Error).message);
    }
  }
  aviso(erros.length ? erros.join('\n') : '', erros.length ? 'erro' : 'info');
  desenhar();
}

// ---------- Produtos ----------

const slugDe = (nome: string) =>
  nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'produto';

function slugUnico(base: string, proprio: Produto) {
  let s = base;
  for (let n = 2; dados.produtos.some((p) => p !== proprio && p.slug === s); n++) s = `${base}-${n}`;
  return s;
}

const fotosDe = (p: Produto) => (p.foto ? [p.foto, ...(p.galeria ?? [])] : []);
function definirFotos(p: Produto, fotos: string[]) {
  p.foto = fotos[0] ?? '';
  if (fotos.length > 1) p.galeria = fotos.slice(1);
  else delete p.galeria;
}

function desenharProdutos() {
  const lista = dados.produtos.filter(
    (p) => (!filtroCategoria || p.categoria === filtroCategoria) && (!pesquisa || p.nome.toLowerCase().includes(pesquisa.toLowerCase())),
  );
  $('[data-vista]').innerHTML = `
    <div class="adm-cols">
      <section class="adm-caixa">
        <div class="adm-filtros">
          <select data-filtro-categoria aria-label="Categoria">
            <option value="">Todas as categorias (${dados.produtos.length})</option>
            ${catalogo.categorias.map((c) => `<option value="${c.slug}" ${c.slug === filtroCategoria ? 'selected' : ''}>${esc(c.rotulo)} (${dados.produtos.filter((p) => p.categoria === c.slug).length})</option>`).join('')}
          </select>
          <input type="search" data-pesquisa placeholder="Procurar pelo nome" value="${esc(pesquisa)}" aria-label="Procurar" />
          <button type="button" class="adm-btn adm-btn--sec" data-novo-produto>+ Novo produto</button>
        </div>
        <ul class="adm-lista">
          ${lista.map((p) => `<li><button type="button" data-produto="${dados.produtos.indexOf(p)}" aria-current="${p === selecionado}">${esc(p.nome || '(sem nome)')}<small>${esc(rotuloCategoria(p.categoria))} › ${esc(rotuloSub(p.categoria, p.subcategoria))}${p.etiqueta ? ' · Novidade' : ''}</small></button></li>`).join('') || '<li class="adm-ajuda">Nenhum produto.</li>'}
        </ul>
      </section>
      <section class="adm-caixa" data-editor>${selecionado ? editorProduto(selecionado) : '<p class="adm-ajuda">Escolha um produto na lista ou crie um novo.</p>'}</section>
    </div>`;
}

function editorProduto(p: Produto) {
  const cat = catalogo.categorias.find((c) => c.slug === p.categoria)!;
  const fotos = fotosDe(p);
  const bloqueiaCategoria = !novos.has(p) || fotos.length > 0;
  return `
    <h2 class="adm-titulo">${esc(p.nome || 'Novo produto')}</h2>
    ${novos.has(p) ? '' : `<p class="adm-ajuda">Endereço: /${esc(p.categoria)}/${esc(p.subcategoria)}/${esc(p.slug)}</p>`}
    <label>Nome <input data-campo="nome" value="${esc(p.nome)}" maxlength="120" /></label>
    <div class="adm-dois">
      <label>Categoria
        <select data-campo="categoria" ${bloqueiaCategoria ? 'disabled' : ''}>
          ${catalogo.categorias.map((c) => `<option value="${c.slug}" ${c.slug === p.categoria ? 'selected' : ''}>${esc(c.rotulo)}</option>`).join('')}
        </select>
      </label>
      <label>Subcategoria
        <select data-campo="subcategoria">
          ${cat.subcategorias.map((s) => `<option value="${s.slug}" ${s.slug === p.subcategoria ? 'selected' : ''}>${esc(s.rotulo)}</option>`).join('')}
        </select>
      </label>
    </div>
    ${bloqueiaCategoria && novos.has(p) ? '<p class="adm-ajuda">A categoria fica fixa depois de juntar fotos.</p>' : ''}
    <label>Fotos <span class="adm-ajuda">(a primeira é a principal)</span></label>
    <div class="adm-fotos">
      ${fotos.map((f, i) => `
        <figure class="adm-foto" style="margin:0">
          <img src="${esc(urlFoto(caminhoProduto(p.categoria, f)))}" alt="" loading="lazy" />
          ${i === 0 ? '<em>Principal</em>' : ''}
          <div>
            <button type="button" class="adm-mini" data-foto-mover="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Para a esquerda">◀</button>
            <button type="button" class="adm-mini" data-foto-tirar="${i}" aria-label="Tirar foto">✕</button>
            <button type="button" class="adm-mini" data-foto-mover="${i}" data-dir="1" ${i === fotos.length - 1 ? 'disabled' : ''} aria-label="Para a direita">▶</button>
          </div>
        </figure>`).join('')}
    </div>
    <label class="adm-btn adm-btn--sec" style="display:inline-block;font-weight:600">+ Juntar fotos<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-fotos-produto hidden /></label>
    <label>Características <span class="adm-ajuda">(uma por linha)</span>
      <textarea data-campo="caracteristicas">${esc((p.caracteristicas ?? []).join('\n'))}</textarea>
    </label>
    <label class="adm-linha" style="font-weight:400"><input type="checkbox" data-campo="etiqueta" style="width:auto" ${p.etiqueta ? 'checked' : ''} /> Mostrar a etiqueta "Novidade"</label>
    <div class="adm-acoes">
      <button type="button" class="adm-btn adm-btn--sec" data-ordem="-1">Subir na lista</button>
      <button type="button" class="adm-btn adm-btn--sec" data-ordem="1">Descer na lista</button>
      <button type="button" class="adm-btn adm-btn--perigo" data-retirar>Retirar do site</button>
    </div>`;
}

function ligarProdutos() {
  const vista = $('[data-vista]');
  vista.querySelector<HTMLSelectElement>('[data-filtro-categoria]')!.onchange = (e) => {
    filtroCategoria = (e.target as HTMLSelectElement).value;
    desenhar();
  };
  const caixa = vista.querySelector<HTMLInputElement>('[data-pesquisa]')!;
  caixa.oninput = () => {
    pesquisa = caixa.value;
    desenhar();
    const nova = $<HTMLInputElement>('[data-pesquisa]');
    nova.focus();
    nova.setSelectionRange(nova.value.length, nova.value.length);
  };
  vista.querySelector<HTMLButtonElement>('[data-novo-produto]')!.onclick = () => {
    const categoria = filtroCategoria || catalogo.categorias[0].slug;
    const p: Produto = { slug: '', nome: '', categoria, subcategoria: catalogo.categorias.find((c) => c.slug === categoria)!.subcategorias[0].slug, foto: '' };
    dados.produtos.unshift(p);
    novos.add(p);
    selecionado = p;
    marcar('produtos');
    desenhar();
    $<HTMLInputElement>('[data-campo="nome"]').focus();
  };
  vista.querySelectorAll<HTMLButtonElement>('[data-produto]').forEach((b) => {
    b.onclick = () => {
      selecionado = dados.produtos[Number(b.dataset.produto)];
      desenhar();
    };
  });
  if (!selecionado) return;
  const p = selecionado;
  const ed = $('[data-editor]');
  const campo = <T extends HTMLElement>(n: string) => ed.querySelector<T>(`[data-campo="${n}"]`)!;

  campo<HTMLInputElement>('nome').oninput = (e) => {
    p.nome = (e.target as HTMLInputElement).value;
    if (novos.has(p)) p.slug = slugUnico(slugDe(p.nome), p);
    marcar('produtos');
  };
  campo<HTMLInputElement>('nome').onchange = () => desenhar();
  campo<HTMLSelectElement>('categoria').onchange = (e) => {
    p.categoria = (e.target as HTMLSelectElement).value;
    p.subcategoria = catalogo.categorias.find((c) => c.slug === p.categoria)!.subcategorias[0].slug;
    marcar('produtos');
    desenhar();
  };
  campo<HTMLSelectElement>('subcategoria').onchange = (e) => {
    p.subcategoria = (e.target as HTMLSelectElement).value;
    marcar('produtos');
    desenhar();
  };
  campo<HTMLTextAreaElement>('caracteristicas').oninput = (e) => {
    const linhas = (e.target as HTMLTextAreaElement).value.split('\n').map((l) => l.trim()).filter(Boolean);
    if (linhas.length) p.caracteristicas = linhas;
    else delete p.caracteristicas;
    marcar('produtos');
  };
  campo<HTMLInputElement>('etiqueta').onchange = (e) => {
    if ((e.target as HTMLInputElement).checked) p.etiqueta = 'Novidade';
    else delete p.etiqueta;
    marcar('produtos');
    desenhar();
  };
  ed.querySelectorAll<HTMLButtonElement>('[data-foto-mover]').forEach((b) => {
    b.onclick = () => {
      const fotos = fotosDe(p);
      const i = Number(b.dataset.fotoMover);
      const j = i + Number(b.dataset.dir);
      [fotos[i], fotos[j]] = [fotos[j], fotos[i]];
      definirFotos(p, fotos);
      marcar('produtos');
      desenhar();
    };
  });
  ed.querySelectorAll<HTMLButtonElement>('[data-foto-tirar]').forEach((b) => {
    b.onclick = () => {
      const fotos = fotosDe(p);
      fotos.splice(Number(b.dataset.fotoTirar), 1);
      definirFotos(p, fotos);
      marcar('produtos');
      desenhar();
    };
  });
  const entrada = ed.querySelector<HTMLInputElement>('[data-fotos-produto]')!;
  entrada.onchange = () => {
    if (!p.nome.trim()) {
      entrada.value = '';
      return aviso('Escreva primeiro o nome do produto.', 'erro');
    }
    if (!p.slug) p.slug = slugUnico(slugDe(p.nome), p);
    const base = p.slug;
    receberFotos(
      entrada,
      () => {
        let n = 1;
        const nome = () => (n === 1 ? base : `${base}-${n}`);
        while (ocupado(caminhoProduto(p.categoria, nome()))) n++;
        return caminhoProduto(p.categoria, nome());
      },
      (nome) => {
        definirFotos(p, [...fotosDe(p), nome]);
        marcar('produtos');
      },
    );
  };
  ed.querySelectorAll<HTMLButtonElement>('[data-ordem]').forEach((b) => {
    b.onclick = () => {
      // troca com o produto anterior/seguinte da mesma categoria (é a ordem das páginas de categoria)
      const lista = dados.produtos;
      const i = lista.indexOf(p);
      const dir = Number(b.dataset.ordem);
      let j = i + dir;
      while (j >= 0 && j < lista.length && lista[j].categoria !== p.categoria) j += dir;
      if (j < 0 || j >= lista.length) return;
      [lista[i], lista[j]] = [lista[j], lista[i]];
      marcar('produtos');
      desenhar();
    };
  });
  ed.querySelector<HTMLButtonElement>('[data-retirar]')!.onclick = () => {
    if (!confirm(`Retirar "${p.nome || 'este produto'}" do site?`)) return;
    dados.produtos.splice(dados.produtos.indexOf(p), 1);
    novos.delete(p);
    selecionado = null;
    marcar('produtos');
    desenhar();
  };
}

// ---------- Projetos ----------

function desenharProjetos() {
  const lista = dados.projetos.filter((p) => !filtroTipo || p.categoria === filtroTipo);
  $('[data-vista]').innerHTML = `
    <section class="adm-caixa">
      <div class="adm-linha" style="margin-bottom:var(--espaco-4)">
        <select data-filtro-tipo aria-label="Tipo" style="width:auto">
          <option value="">Todos os tipos (${dados.projetos.length})</option>
          ${catalogo.tiposProjeto.map((t) => `<option value="${t.id}" ${t.id === filtroTipo ? 'selected' : ''}>${esc(t.nome)} (${dados.projetos.filter((p) => p.categoria === t.id).length})</option>`).join('')}
        </select>
        <label class="adm-btn adm-btn--sec" style="margin:0">+ Juntar fotos<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-fotos-projeto hidden /></label>
      </div>
      <p class="adm-ajuda">A ordem é a do site: as primeiras aparecem primeiro. Sem nomes de clientes nas fotos.</p>
      <div class="adm-grelha">
        ${lista.map((p) => {
          const i = dados.projetos.indexOf(p);
          return `
          <figure class="adm-foto" style="margin:0">
            <img src="${esc(urlFoto(caminhoProjeto(p.foto)))}" alt="" loading="lazy" />
            <div><select data-tipo="${i}" aria-label="Tipo">${catalogo.tiposProjeto.map((t) => `<option value="${t.id}" ${t.id === p.categoria ? 'selected' : ''}>${esc(t.nome)}</option>`).join('')}</select></div>
            <div>
              <button type="button" class="adm-mini" data-projeto-mover="${i}" data-dir="-1" aria-label="Mais para a frente">◀</button>
              <button type="button" class="adm-mini" data-projeto-tirar="${i}" aria-label="Retirar">✕</button>
              <button type="button" class="adm-mini" data-projeto-mover="${i}" data-dir="1" aria-label="Mais para trás">▶</button>
            </div>
          </figure>`;
        }).join('')}
      </div>
    </section>`;
}

function ligarProjetos() {
  const vista = $('[data-vista]');
  vista.querySelector<HTMLSelectElement>('[data-filtro-tipo]')!.onchange = (e) => {
    filtroTipo = (e.target as HTMLSelectElement).value;
    desenhar();
  };
  vista.querySelectorAll<HTMLSelectElement>('[data-tipo]').forEach((s) => {
    s.onchange = () => {
      dados.projetos[Number(s.dataset.tipo)].categoria = s.value;
      marcar('projetos');
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-projeto-mover]').forEach((b) => {
    b.onclick = () => {
      const lista = dados.projetos;
      const i = Number(b.dataset.projetoMover);
      const dir = Number(b.dataset.dir);
      let j = i + dir;
      while (filtroTipo && j >= 0 && j < lista.length && lista[j].categoria !== filtroTipo) j += dir;
      if (j < 0 || j >= lista.length) return;
      [lista[i], lista[j]] = [lista[j], lista[i]];
      marcar('projetos');
      desenhar();
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-projeto-tirar]').forEach((b) => {
    b.onclick = () => {
      if (!confirm('Retirar esta foto dos projetos?')) return;
      dados.projetos.splice(Number(b.dataset.projetoTirar), 1);
      marcar('projetos');
      desenhar();
    };
  });
  const entrada = vista.querySelector<HTMLInputElement>('[data-fotos-projeto]')!;
  entrada.onchange = () =>
    receberFotos(
      entrada,
      () => {
        let n = 1;
        const nome = () => `projeto-${String(n).padStart(2, '0')}`;
        while (ocupado(caminhoProjeto(nome()))) n++;
        return caminhoProjeto(nome());
      },
      (nome) => {
        dados.projetos.unshift({ foto: nome, categoria: filtroTipo || catalogo.tiposProjeto[0].id });
        marcar('projetos');
      },
    );
}

// ---------- Testemunhos ----------

function desenharTestemunhos() {
  $('[data-vista]').innerHTML = `
    <div style="max-width:760px">
      <button type="button" class="adm-btn adm-btn--sec" data-novo-testemunho style="margin-bottom:var(--espaco-4)">+ Novo testemunho</button>
      ${dados.testemunhos.map((t, i) => `
        <section class="adm-cartao">
          <label>Testemunho <textarea data-t="${i}" data-c="texto" maxlength="1500">${esc(t.texto)}</textarea></label>
          <div class="adm-dois">
            <label>Nome <input data-t="${i}" data-c="autor" value="${esc(t.autor)}" maxlength="80" /></label>
            <label>O que comprou <span class="adm-ajuda">(opcional)</span><input data-t="${i}" data-c="contexto" value="${esc(t.contexto ?? '')}" maxlength="80" placeholder="Ex.: Roupeiro por medida" /></label>
          </div>
          <div class="adm-linha">
            <button type="button" class="adm-mini" data-t-mover="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>Subir</button>
            <button type="button" class="adm-mini" data-t-mover="${i}" data-dir="1" ${i === dados.testemunhos.length - 1 ? 'disabled' : ''}>Descer</button>
            <button type="button" class="adm-ligacao" data-t-tirar="${i}">Retirar</button>
          </div>
        </section>`).join('')}
    </div>`;
}

function ligarTestemunhos() {
  const vista = $('[data-vista]');
  vista.querySelector<HTMLButtonElement>('[data-novo-testemunho]')!.onclick = () => {
    dados.testemunhos.unshift({ texto: '', autor: '' });
    marcar('testemunhos');
    desenhar();
  };
  vista.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-t]').forEach((el) => {
    el.oninput = () => {
      const t = dados.testemunhos[Number(el.dataset.t)];
      const c = el.dataset.c as 'texto' | 'autor' | 'contexto';
      if (c === 'contexto' && !el.value.trim()) delete t.contexto;
      else t[c] = el.value;
      marcar('testemunhos');
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-t-mover]').forEach((b) => {
    b.onclick = () => {
      const i = Number(b.dataset.tMover);
      const j = i + Number(b.dataset.dir);
      const l = dados.testemunhos;
      [l[i], l[j]] = [l[j], l[i]];
      marcar('testemunhos');
      desenhar();
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-t-tirar]').forEach((b) => {
    b.onclick = () => {
      if (!confirm('Retirar este testemunho?')) return;
      dados.testemunhos.splice(Number(b.dataset.tTirar), 1);
      marcar('testemunhos');
      desenhar();
    };
  });
}

// ---------- Textos ----------

function desenharTextos() {
  const { inicio, horario } = dados.textos;
  $('[data-vista]').innerHTML = `
    <div style="max-width:760px">
      <section class="adm-cartao">
        <h2 class="adm-titulo">Topo da página inicial</h2>
        <label>Sobretítulo <input data-x="inicio.sobretitulo" value="${esc(inicio.sobretitulo)}" maxlength="60" /></label>
        <label>Título <input data-x="inicio.titulo" value="${esc(inicio.titulo)}" maxlength="60" /></label>
        <label>Frase <input data-x="inicio.apoio" value="${esc(inicio.apoio)}" maxlength="160" /></label>
      </section>
      <section class="adm-cartao">
        <h2 class="adm-titulo">Horário da loja</h2>
        <p class="adm-ajuda">Aparece no rodapé, nos contactos e na página "Visite-nos". A primeira linha é a principal.</p>
        <label>Horário <span class="adm-ajuda">(uma linha por frase, até 5)</span><textarea data-x="horario.linhas">${esc(horario.linhas.join('\n'))}</textarea></label>
        <label>Nota para orçamentos <textarea data-x="horario.notaOrcamentos" maxlength="300">${esc(horario.notaOrcamentos)}</textarea></label>
      </section>
    </div>`;
}

function ligarTextos() {
  $('[data-vista]').querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-x]').forEach((el) => {
    el.oninput = () => {
      const t = dados.textos;
      switch (el.dataset.x) {
        case 'inicio.sobretitulo': t.inicio.sobretitulo = el.value; break;
        case 'inicio.titulo': t.inicio.titulo = el.value; break;
        case 'inicio.apoio': t.inicio.apoio = el.value; break;
        case 'horario.linhas': t.horario.linhas = el.value.split('\n').map((l) => l.trim()).filter(Boolean); break;
        case 'horario.notaOrcamentos': t.horario.notaOrcamentos = el.value; break;
      }
      marcar('textos');
    };
  });
}

// ---------- Geral ----------

function desenharSenha() {
  $('[data-vista]').innerHTML = `
    <form class="adm-cartao" style="max-width:420px" data-form-senha>
      <h2 class="adm-titulo">Mudar a palavra-passe</h2>
      <label>Palavra-passe atual <input type="password" name="atual" autocomplete="current-password" required /></label>
      <label>Nova palavra-passe <span class="adm-ajuda">(pelo menos 12 caracteres)</span><input type="password" name="nova" autocomplete="new-password" minlength="12" required /></label>
      <label>Repetir a nova <input type="password" name="repetir" autocomplete="new-password" minlength="12" required /></label>
      <p class="adm-ajuda">As sessões abertas noutros computadores terminam.</p>
      <button type="submit" class="adm-btn adm-btn--pri">Mudar</button>
    </form>`;
  const form = $<HTMLFormElement>('[data-form-senha]');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const d = new FormData(form);
    if (d.get('nova') !== d.get('repetir')) return aviso('A nova palavra-passe e a repetição não são iguais.', 'erro');
    const r = await api('senha', { atual: d.get('atual'), nova: d.get('nova') });
    if (r.estado === 401) return mostrarEntrar();
    if (!r.ok) return aviso(r.dados.erro ?? 'Não foi possível mudar a palavra-passe.', 'erro');
    form.reset();
    aviso('Palavra-passe mudada.', 'ok');
  };
}

function desenhar() {
  document.querySelectorAll<HTMLButtonElement>('[data-secao]').forEach((b) => {
    if (!ecraSenha && b.dataset.secao === secao) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  if (ecraSenha) return desenharSenha();
  if (secao === 'produtos') (desenharProdutos(), ligarProdutos());
  if (secao === 'projetos') (desenharProjetos(), ligarProjetos());
  if (secao === 'testemunhos') (desenharTestemunhos(), ligarTestemunhos());
  if (secao === 'textos') (desenharTextos(), ligarTextos());
}

async function publicar() {
  const botao = $<HTMLButtonElement>('[data-publicar]');
  botao.disabled = true;
  aviso('A publicar…');
  const alteracoes: Partial<Dados> = {};
  for (const s of alterado) (alteracoes as Record<string, unknown>)[s] = dados[s];
  const fotos = [...fotosNovas].map(([caminho, f]) => ({ caminho, blob: f.blob }));
  const r = await api<{ versao: string; semAlteracoes?: boolean }>('publicar', { versao, alteracoes, fotos });
  if (r.estado === 401) return mostrarEntrar();
  if (!r.ok) {
    botao.disabled = false;
    return aviso([r.dados.erro ?? 'Não foi possível publicar.', ...(r.dados.detalhes ?? [])].join('\n'), 'erro');
  }
  // As fotos novas passam a existir no repositório.
  for (const caminho of fotosNovas.keys()) {
    const m = caminho.match(/^src\/assets\/produtos\/([^/]+)\/(.+)\.jpg$/);
    if (m) (fotosRepo.produtos[m[1]] ??= []).push(m[2]);
    const p = caminho.match(/^src\/assets\/projetos\/(.+)\.jpg$/);
    if (p) fotosRepo.projetos.push(p[1]);
  }
  versao = r.dados.versao;
  fotosNovas = new Map();
  alterado = new Set();
  novos = new Set();
  atualizarTopo();
  desenhar();
  aviso(r.dados.semAlteracoes ? 'Não havia nada para mudar.' : 'Publicado. O site fica atualizado dentro de 2 minutos.', 'ok');
}

export function iniciarPainel() {
  const form = $<HTMLFormElement>('[data-entrar]');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const erro = $('[data-erro-entrar]');
    erro.hidden = true;
    const d = new FormData(form);
    const r = await api('entrar', { email: d.get('email'), senha: d.get('senha') });
    if (!r.ok) {
      erro.textContent = r.dados.erro ?? 'Não foi possível entrar.';
      erro.hidden = false;
      return;
    }
    carregar();
  };
  document.querySelectorAll<HTMLButtonElement>('[data-secao]').forEach((b) => {
    b.onclick = () => {
      secao = b.dataset.secao as Secao;
      ecraSenha = false;
      aviso('');
      desenhar();
    };
  });
  $<HTMLButtonElement>('[data-publicar]').onclick = publicar;
  $<HTMLButtonElement>('[data-mudar-senha]').onclick = () => {
    ecraSenha = true;
    aviso('');
    desenhar();
  };
  $<HTMLButtonElement>('[data-descartar]').onclick = () => {
    if (confirm('Descartar todas as alterações por publicar?')) carregar();
  };
  $<HTMLButtonElement>('[data-sair]').onclick = async () => {
    if (alterado.size && !confirm('Há alterações por publicar. Sair na mesma?')) return;
    alterado = new Set();
    await api('sair', {});
    location.reload();
  };
  addEventListener('beforeunload', (e) => {
    if (alterado.size) e.preventDefault();
  });
  // Se já houver sessão, entra direto.
  carregar(true);
}
