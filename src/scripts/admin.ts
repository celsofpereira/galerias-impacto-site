import { blocos } from './textoArtigo';

/*
 * Painel da loja (D-057, esboço 32; artigos do blog: D-061, esboço 33; desenho do esboço 36, D-064).
 * As alterações ficam guardadas no browser até "Publicar",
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
  aviso: { ligado: boolean; texto: string; ligacao: Ligacao | null; ate: string };
  sobre: { titulo: string; paragrafos: string[] };
}
interface Ligacao {
  rotulo: string;
  href: string;
}
/** Pergunta frequente: escrita pela loja, ou automática (feita da morada e do horário). */
interface Pergunta {
  pergunta: string;
  resposta?: string;
  ligacoes?: Ligacao[];
  auto?: 'morada' | 'horario' | 'visita';
}
interface Artigo {
  slug: string;
  titulo: string;
  data: string;
  foto: string;
  resumo: string;
  texto: string;
  produtos?: string[];
  tipo?: 'cliente';
  ficha?: { feito?: string; onde?: string; prazo?: string };
  galeria?: string[];
  testemunho?: { texto: string; autor: string; contexto?: string };
  rascunho?: boolean;
}
interface Dados {
  produtos: Produto[];
  projetos: Projeto[];
  testemunhos: Testemunho[];
  textos: Textos;
  artigos: Artigo[];
  perguntas: { id: string; perguntas: Pergunta[] }[];
}
type Secao = keyof Dados;
interface Catalogo {
  categorias: { slug: string; rotulo: string; subcategorias: { slug: string; rotulo: string }[] }[];
  tiposProjeto: { id: string; nome: string }[];
  paginas: Ligacao[];
  temas: Record<string, string>;
  medida: Ligacao[];
}
interface Serie {
  serie: number[];
  total: number;
  anterior: number;
}
interface Metricas {
  periodo: Periodo;
  rotulos: string[];
  mensal: boolean;
  publicacoes: { resumo: string; data: string }[];
  pedidos: (Serie & { origens: { origem: string; n: number }[] }) | null;
  pedidosErro: boolean;
  visitas: { visitas: Serie; cliques: Serie; paginas: { caminho: string; visitantes: number }[] } | null;
  visitasErro: boolean;
}

const catalogo: Catalogo = JSON.parse(document.getElementById('catalogo')!.textContent!);
const $ = <T extends HTMLElement = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel)!;

let repo = '';
let versao = '';
let dados: Dados;
let fotosRepo: { produtos: Record<string, string[]>; projetos: string[]; artigos: string[] } = { produtos: {}, projetos: [], artigos: [] };
/** Fotos enviadas mas ainda não publicadas: caminho → { blob, url local para mostrar } */
let fotosNovas = new Map<string, { blob: string; url: string }>();
let alterado = new Set<Secao>();
/** Produtos criados nesta sessão (o endereço ainda acompanha o nome). */
let novos = new Set<Produto>();
type Vista = Secao | 'inicio';
let secao: Vista = 'inicio';
/** Produtos e artigos mexidos desde a última publicação (etiqueta "Alterado" nas listas). */
let produtosAlterados = new Set<Produto>();
let artigosAlterados = new Set<Artigo>();
/** Ecrã Início: período escolhido e números já lidos de /api/admin/metricas (por período). */
type Periodo = 7 | 30 | 365;
let periodo: Periodo = 30;
let metricas = new Map<Periodo, Metricas | 'erro'>();
/** Filtro da lista de produtos vindo de "Por completar" no Início. */
let filtroFalta: '' | 'caracteristicas' | 'fotos' = '';
let filtroCategoria = '';
let pesquisa = '';
let selecionado: Produto | null = null;
let filtroTipo = '';
let artigoSel: Artigo | null = null;
/** Artigos criados nesta sessão (o endereço ainda acompanha o título). */
let artigosNovos = new Set<Artigo>();
/** A lista de fotos de projetos fica aberta depois de escolher uma. */
let galeriaAberta = false;
/** Ecrã de mudar a palavra-passe (fora das secções de conteúdo). */
let ecraSenha = false;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const rotuloCategoria = (slug: string) => catalogo.categorias.find((c) => c.slug === slug)?.rotulo ?? slug;
const rotuloSub = (cat: string, sub: string) =>
  catalogo.categorias.find((c) => c.slug === cat)?.subcategorias.find((s) => s.slug === sub)?.rotulo ?? sub;

// ---------- Avisos e estado ----------

/** `extra`: HTML já escapado (lista de erros, ligações). */
function aviso(texto: string, tipo: 'info' | 'erro' | 'ok' = 'info', extra = '') {
  const el = $('[data-aviso]');
  el.textContent = texto;
  if (extra) el.insertAdjacentHTML('beforeend', extra);
  el.dataset.tipo = tipo;
  el.hidden = !texto;
  if (texto) el.scrollIntoView({ block: 'nearest' });
}

function marcar(s: Secao) {
  alterado.add(s);
  if (s === 'produtos' && selecionado) produtosAlterados.add(selecionado);
  if (s === 'artigos' && artigoSel) {
    artigosAlterados.add(artigoSel);
    atualizarPrevisao();
  }
  atualizarTopo();
}

/** Barra de cima (estado e "Publicar") e barra lateral (números e pontos laranja). */
function atualizarTopo() {
  const n = alterado.size;
  const estado = $('[data-pendente]');
  estado.className = `adm-estado ${n ? 'adm-estado--pendente' : 'adm-estado--ok'}`;
  estado.textContent = n ? `Alterações por publicar: ${[...alterado].map((s) => nomeSecao[s]).join(', ')}` : '✓ Tudo publicado';
  $<HTMLButtonElement>('[data-publicar]').disabled = !n;
  $('[data-descartar]').hidden = !n;
  document.querySelectorAll<HTMLElement>('[data-ponto]').forEach((el) => {
    // As perguntas frequentes editam-se no ecrã "Textos do site".
    const s = el.dataset.ponto as Secao;
    el.hidden = !alterado.has(s) && !(s === 'textos' && alterado.has('perguntas'));
  });
  document.querySelectorAll<HTMLElement>('[data-conta]').forEach((el) => {
    const lista = dados[el.dataset.conta as Secao];
    el.textContent = Array.isArray(lista) ? String(lista.length) : '';
  });
}

const nomeSecao: Record<Secao, string> = {
  produtos: 'Produtos',
  projetos: 'Projetos realizados',
  testemunhos: 'Testemunhos',
  textos: 'Textos do site',
  artigos: 'Artigos do blog',
  perguntas: 'Perguntas frequentes',
};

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
  const r = await api<{ email: string; repo: string; versao: string; dados: Dados; fotos: typeof fotosRepo }>('conteudo');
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
  artigosNovos = new Set();
  artigoSel = null;
  produtosAlterados = new Set();
  artigosAlterados = new Set();
  metricas = new Map();
  $('[data-email]').textContent = r.dados.email;
  $('[data-entrada]').hidden = true;
  $('[data-app]').hidden = false;
  atualizarTopo();
  desenhar();
}

function mostrarEntrar() {
  location.reload();
}

/** Muda de ecrã e volta ao topo da página. */
function ir(v: Vista) {
  secao = v;
  if (v !== 'produtos') filtroFalta = '';
  ecraSenha = false;
  aviso('');
  desenhar();
  scrollTo(0, 0);
}

// ---------- Fotos ----------

const caminhoProduto = (cat: string, nome: string) => `src/assets/produtos/${cat}/${nome}.jpg`;
const caminhoProjeto = (nome: string) => `src/assets/projetos/${nome}.jpg`;
const caminhoArtigo = (nome: string) => `src/assets/artigos/${nome}.jpg`;

function urlFoto(caminho: string) {
  return fotosNovas.get(caminho)?.url ?? `https://raw.githubusercontent.com/${repo}/${versao}/${caminho}`;
}

const ocupado = (caminho: string) => {
  if (fotosNovas.has(caminho)) return true;
  const m = caminho.match(/^src\/assets\/produtos\/([^/]+)\/(.+)\.jpg$/);
  if (m) return (fotosRepo.produtos[m[1]] ?? []).includes(m[2]);
  const p = caminho.match(/^src\/assets\/projetos\/(.+)\.jpg$/);
  if (p) return fotosRepo.projetos.includes(p[1]);
  const a = caminho.match(/^src\/assets\/artigos\/(.+)\.jpg$/);
  return a ? fotosRepo.artigos.includes(a[1]) : true;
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

/** Os ficheiros escolhidos num <input type="file">, que fica pronto para nova escolha. */
function tirarFicheiros(input: HTMLInputElement) {
  const ficheiros = [...(input.files ?? [])];
  input.value = '';
  return ficheiros;
}

async function receberFotos(ficheiros: File[], nomear: () => string, usar: (nome: string) => void) {
  ficheiros = ficheiros.filter((f) => f.type.startsWith('image/'));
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

/** Arrastar para mudar a ordem: elementos com data-arrastar="<índice>". */
function ligarArrastar(raiz: ParentNode, mover: (de: number, para: number) => void) {
  let de = -1;
  raiz.querySelectorAll<HTMLElement>('[data-arrastar]').forEach((el) => {
    el.draggable = true;
    el.ondragstart = (e) => {
      de = Number(el.dataset.arrastar);
      e.dataTransfer!.effectAllowed = 'move';
      e.dataTransfer!.setData('text/plain', String(de));
      el.classList.add('adm-a-arrastar');
    };
    el.ondragend = () => {
      el.classList.remove('adm-a-arrastar');
      de = -1;
    };
    el.ondragover = (e) => {
      if (de < 0) return;
      e.preventDefault();
      el.classList.add('adm-alvo');
    };
    el.ondragleave = () => el.classList.remove('adm-alvo');
    el.ondrop = (e) => {
      el.classList.remove('adm-alvo');
      if (de < 0) return;
      e.preventDefault();
      const para = Number(el.dataset.arrastar);
      if (de !== para) mover(de, para);
      de = -1;
    };
  });
}

/** Zona onde se largam fotos do computador (além do botão de escolher). */
function ligarLargar(zona: HTMLElement | null, receber: (ficheiros: File[]) => void) {
  if (!zona) return;
  const temFicheiros = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  zona.ondragover = (e) => {
    if (!temFicheiros(e)) return;
    e.preventDefault();
    zona.classList.add('adm-alvo');
  };
  zona.ondragleave = () => zona.classList.remove('adm-alvo');
  zona.ondrop = (e) => {
    if (!temFicheiros(e)) return;
    e.preventDefault();
    zona.classList.remove('adm-alvo');
    receber([...(e.dataTransfer?.files ?? [])]);
  };
}

const moverNaLista = <T,>(lista: T[], de: number, para: number) => {
  const [x] = lista.splice(de, 1);
  lista.splice(para, 0, x);
};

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
/** O que falta aos produtos (Início › Por completar e o filtro da lista). */
const falta = {
  caracteristicas: { rotulo: 'Sem características', teste: (p: Produto) => !p.caracteristicas?.length },
  fotos: { rotulo: 'Só com uma foto', teste: (p: Produto) => fotosDe(p).length <= 1 },
};
const eExemplo = (a: Artigo) => /exemplo/.test(a.slug);
function definirFotos(p: Produto, fotos: string[]) {
  p.foto = fotos[0] ?? '';
  if (fotos.length > 1) p.galeria = fotos.slice(1);
  else delete p.galeria;
}

function desenharProdutos() {
  if (selecionado) return desenharEditorProduto(selecionado);
  const lista = dados.produtos.filter(
    (p) =>
      (!filtroCategoria || p.categoria === filtroCategoria) &&
      (!pesquisa || p.nome.toLowerCase().includes(pesquisa.toLowerCase())) &&
      (!filtroFalta || falta[filtroFalta].teste(p)),
  );
  const filtro = (slug: string, rotulo: string, n: number) =>
    `<button type="button" class="adm-filtro" data-cat="${slug}" aria-pressed="${filtroCategoria === slug}">${esc(rotulo)} (${n})</button>`;
  $('[data-vista]').innerHTML = `
    <div class="adm-tit">
      <h1>Produtos</h1>
      <button type="button" class="adm-btn adm-btn--pri adm-btn--sm" data-novo-produto>+ Novo produto</button>
      <p>Carregue num produto para o mudar. A ordem é a do site.</p>
    </div>
    <div class="adm-filtros">
      ${filtro('', 'Todos', dados.produtos.length)}
      ${catalogo.categorias.map((c) => filtro(c.slug, c.rotulo, dados.produtos.filter((p) => p.categoria === c.slug).length)).join('')}
      ${filtroFalta ? `<button type="button" class="adm-filtro" data-tirar-falta aria-pressed="true" aria-label="Tirar o filtro ${esc(falta[filtroFalta].rotulo)}">${esc(falta[filtroFalta].rotulo)} ✕</button>` : ''}
      <input type="search" class="adm-procura" data-pesquisa placeholder="Procurar pelo nome" value="${esc(pesquisa)}" aria-label="Procurar pelo nome" />
    </div>
    <ul class="adm-linhas">
      ${lista.map((p) => `
        <li><button type="button" class="adm-linha-item" data-produto="${dados.produtos.indexOf(p)}">
          ${p.foto ? `<img src="${esc(urlFoto(caminhoProduto(p.categoria, p.foto)))}" alt="" loading="lazy" />` : '<span class="adm-vazio">Sem foto</span>'}
          <span><b>${esc(p.nome || '(sem nome)')}</b><small>${esc(rotuloCategoria(p.categoria))} › ${esc(rotuloSub(p.categoria, p.subcategoria))}</small></span>
          <span class="adm-tags">${produtosAlterados.has(p) ? '<span class="adm-tag adm-tag--alt">Alterado</span>' : ''}${p.etiqueta ? '<span class="adm-tag adm-tag--novo">Novidade</span>' : ''}</span>
          <span class="adm-abrir">Mudar →</span>
        </button></li>`).join('') || '<li class="adm-ajuda" style="padding:var(--espaco-4);margin:0">Nenhum produto.</li>'}
    </ul>`;
}

function desenharEditorProduto(p: Produto) {
  const cat = catalogo.categorias.find((c) => c.slug === p.categoria)!;
  const fotos = fotosDe(p);
  const bloqueiaCategoria = !novos.has(p) || fotos.length > 0;
  $('[data-vista]').innerHTML = `
    <button type="button" class="adm-ligacao adm-voltar" data-voltar>← Voltar aos produtos</button>
    <div class="adm-tit"><h1>${esc(p.nome || 'Novo produto')}</h1></div>
    <div class="adm-editor" data-editor>
      <div class="adm-editor__campos">
        <section class="adm-cartao">
          <h2>Nome e categoria</h2>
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
          ${novos.has(p) ? '' : `<p class="adm-ajuda">Endereço: /${esc(p.categoria)}/${esc(p.subcategoria)}/${esc(p.slug)}</p>`}
        </section>
        <section class="adm-cartao">
          <h2>Fotos</h2>
          <p class="adm-ajuda">A primeira é a principal. Arraste para mudar a ordem.</p>
          <div class="adm-fotos">
            ${fotos.map((f, i) => `
              <figure class="adm-foto" data-arrastar="${i}">
                ${i === 0 ? '<span class="adm-tag adm-tag--ok adm-foto__princ">Principal</span>' : ''}
                <img src="${esc(urlFoto(caminhoProduto(p.categoria, f)))}" alt="" draggable="false" />
                <div class="adm-foto__acoes">
                  <button type="button" class="adm-mini" data-foto-mover="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Para a esquerda">◀</button>
                  <button type="button" class="adm-ligacao" data-foto-tirar="${i}">Tirar</button>
                  <button type="button" class="adm-mini" data-foto-mover="${i}" data-dir="1" ${i === fotos.length - 1 ? 'disabled' : ''} aria-label="Para a direita">▶</button>
                </div>
              </figure>`).join('')}
            <label class="adm-juntar" data-largar>+ Juntar fotos<small>ou arraste-as para aqui</small><input type="file" accept="image/jpeg,image/png,image/webp" multiple data-fotos-produto hidden /></label>
          </div>
        </section>
        <section class="adm-cartao">
          <h2>Características</h2>
          <label><span class="adm-ajuda">Uma por linha (medidas, materiais, cores).</span>
            <textarea data-campo="caracteristicas" aria-label="Características">${esc((p.caracteristicas ?? []).join('\n'))}</textarea>
          </label>
        </section>
        <section class="adm-cartao">
          <h2>No site</h2>
          <label class="adm-interruptor"><input type="checkbox" role="switch" data-campo="etiqueta" ${p.etiqueta ? 'checked' : ''} /> Mostrar a etiqueta "Novidade"</label>
          <div class="adm-linha">
            <button type="button" class="adm-btn adm-btn--sm" data-ordem="-1">Subir na lista</button>
            <button type="button" class="adm-btn adm-btn--sm" data-ordem="1">Descer na lista</button>
          </div>
        </section>
        <section class="adm-cartao adm-cartao--perigo">
          <h2>Retirar do site</h2>
          <p>O produto sai do catálogo e dos artigos onde aparece.</p>
          <button type="button" class="adm-btn adm-btn--sm adm-btn--perigo" data-retirar>Retirar do site</button>
        </section>
      </div>
      <aside class="adm-cartao adm-ver">
        <h2>Como aparece no site</h2>
        ${p.foto ? `<img src="${esc(urlFoto(caminhoProduto(p.categoria, p.foto)))}" alt="" />` : '<span class="adm-vazio">Sem foto</span>'}
        <b>${esc(p.nome || 'Novo produto')}</b>
        <small>${esc(rotuloSub(p.categoria, p.subcategoria))}</small>
        ${novos.has(p) ? '' : `<a class="adm-ligacao" href="/${esc(p.categoria)}/${esc(p.subcategoria)}/${esc(p.slug)}" target="_blank" rel="noopener" style="justify-self:start">Ver no site ↗</a>`}
      </aside>
    </div>`;
}

function novoProduto() {
  const categoria = filtroCategoria || catalogo.categorias[0].slug;
  const p: Produto = { slug: '', nome: '', categoria, subcategoria: catalogo.categorias.find((c) => c.slug === categoria)!.subcategorias[0].slug, foto: '' };
  dados.produtos.unshift(p);
  novos.add(p);
  selecionado = p;
  marcar('produtos');
  desenhar();
  scrollTo(0, 0);
  $<HTMLInputElement>('[data-campo="nome"]').focus();
}

function ligarProdutos() {
  const vista = $('[data-vista]');
  if (!selecionado) {
    vista.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((b) => {
      b.onclick = () => {
        filtroCategoria = b.dataset.cat!;
        desenhar();
      };
    });
    const caixa = vista.querySelector<HTMLInputElement>('[data-pesquisa]')!;
    caixa.oninput = () => {
      pesquisa = caixa.value;
      desenhar();
      const nova = $<HTMLInputElement>('[data-pesquisa]');
      nova.focus();
      nova.setSelectionRange(nova.value.length, nova.value.length);
    };
    vista.querySelector<HTMLButtonElement>('[data-novo-produto]')!.onclick = novoProduto;
    const tirarFalta = vista.querySelector<HTMLButtonElement>('[data-tirar-falta]');
    if (tirarFalta) tirarFalta.onclick = () => ((filtroFalta = ''), desenhar());
    vista.querySelectorAll<HTMLButtonElement>('[data-produto]').forEach((b) => {
      b.onclick = () => {
        selecionado = dados.produtos[Number(b.dataset.produto)];
        aviso('');
        desenhar();
        scrollTo(0, 0);
      };
    });
    return;
  }
  const p = selecionado;
  const ed = vista;
  const campo = <T extends HTMLElement>(n: string) => ed.querySelector<T>(`[data-campo="${n}"]`)!;
  ed.querySelector<HTMLButtonElement>('[data-voltar]')!.onclick = () => {
    selecionado = null;
    desenhar();
    scrollTo(0, 0);
  };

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
  const mudarFotos = (fotos: string[]) => {
    definirFotos(p, fotos);
    marcar('produtos');
    desenhar();
  };
  ed.querySelectorAll<HTMLButtonElement>('[data-foto-mover]').forEach((b) => {
    b.onclick = () => {
      const fotos = fotosDe(p);
      const i = Number(b.dataset.fotoMover);
      moverNaLista(fotos, i, i + Number(b.dataset.dir));
      mudarFotos(fotos);
    };
  });
  ed.querySelectorAll<HTMLButtonElement>('[data-foto-tirar]').forEach((b) => {
    b.onclick = () => {
      const fotos = fotosDe(p);
      fotos.splice(Number(b.dataset.fotoTirar), 1);
      mudarFotos(fotos);
    };
  });
  ligarArrastar(ed, (de, para) => {
    const fotos = fotosDe(p);
    moverNaLista(fotos, de, para);
    mudarFotos(fotos);
  });
  const juntar = (ficheiros: File[]) => {
    if (!p.nome.trim()) return aviso('Escreva primeiro o nome do produto.', 'erro');
    if (!p.slug) p.slug = slugUnico(slugDe(p.nome), p);
    const base = p.slug;
    receberFotos(
      ficheiros,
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
  const entrada = ed.querySelector<HTMLInputElement>('[data-fotos-produto]')!;
  entrada.onchange = () => juntar(tirarFicheiros(entrada));
  ligarLargar(ed.querySelector('[data-largar]'), juntar);
  ed.querySelectorAll<HTMLButtonElement>('[data-ordem]').forEach((b) => {
    b.onclick = () => {
      // troca com o produto anterior/seguinte da mesma categoria (é a ordem das páginas de categoria)
      const lista = dados.produtos;
      const i = lista.indexOf(p);
      const dir = Number(b.dataset.ordem);
      let j = i + dir;
      while (j >= 0 && j < lista.length && lista[j].categoria !== p.categoria) j += dir;
      if (j < 0 || j >= lista.length) return aviso(dir < 0 ? 'Já é o primeiro da categoria.' : 'Já é o último da categoria.');
      [lista[i], lista[j]] = [lista[j], lista[i]];
      marcar('produtos');
      aviso(dir < 0 ? 'Subiu uma posição na lista.' : 'Desceu uma posição na lista.', 'ok');
    };
  });
  ed.querySelector<HTMLButtonElement>('[data-retirar]')!.onclick = () => {
    if (!confirm(`Retirar "${p.nome || 'este produto'}" do site?`)) return;
    dados.produtos.splice(dados.produtos.indexOf(p), 1);
    novos.delete(p);
    produtosAlterados.delete(p);
    selecionado = null;
    marcar('produtos');
    desenhar();
    scrollTo(0, 0);
  };
}

// ---------- Projetos ----------

function desenharProjetos() {
  const lista = dados.projetos.filter((p) => !filtroTipo || p.categoria === filtroTipo);
  const filtro = (id: string, nome: string, n: number) =>
    `<button type="button" class="adm-filtro" data-tipo-filtro="${id}" aria-pressed="${filtroTipo === id}">${esc(nome)} (${n})</button>`;
  $('[data-vista]').innerHTML = `
    <div class="adm-tit">
      <h1>Projetos realizados</h1>
      <p>A ordem é a do site: as primeiras aparecem primeiro. Arraste para mudar a ordem. Sem nomes de clientes nas fotos.</p>
    </div>
    <div class="adm-filtros">
      ${filtro('', 'Todos', dados.projetos.length)}
      ${catalogo.tiposProjeto.map((t) => filtro(t.id, t.nome, dados.projetos.filter((p) => p.categoria === t.id).length)).join('')}
    </div>
    <label class="adm-juntar adm-juntar--largo" data-largar>+ Juntar fotos<small>ou arraste-as para aqui</small><input type="file" accept="image/jpeg,image/png,image/webp" multiple data-fotos-projeto hidden /></label>
    <div class="adm-grelha">
      ${lista.map((p) => {
        const i = dados.projetos.indexOf(p);
        return `
        <figure class="adm-foto" data-arrastar="${i}">
          <img src="${esc(urlFoto(caminhoProjeto(p.foto)))}" alt="" loading="lazy" draggable="false" />
          <div class="adm-foto__acoes"><select data-tipo="${i}" aria-label="Tipo">${catalogo.tiposProjeto.map((t) => `<option value="${t.id}" ${t.id === p.categoria ? 'selected' : ''}>${esc(t.nome)}</option>`).join('')}</select></div>
          <div class="adm-foto__acoes">
            <button type="button" class="adm-mini" data-projeto-mover="${i}" data-dir="-1" aria-label="Mais para a frente">◀</button>
            <button type="button" class="adm-ligacao" data-projeto-tirar="${i}">Tirar</button>
            <button type="button" class="adm-mini" data-projeto-mover="${i}" data-dir="1" aria-label="Mais para trás">▶</button>
          </div>
        </figure>`;
      }).join('')}
    </div>`;
}

function ligarProjetos() {
  const vista = $('[data-vista]');
  vista.querySelectorAll<HTMLButtonElement>('[data-tipo-filtro]').forEach((b) => {
    b.onclick = () => {
      filtroTipo = b.dataset.tipoFiltro!;
      desenhar();
    };
  });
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
  ligarArrastar(vista, (de, para) => {
    moverNaLista(dados.projetos, de, para);
    marcar('projetos');
    desenhar();
  });
  const juntar = (ficheiros: File[]) =>
    receberFotos(
      ficheiros,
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
  const entrada = vista.querySelector<HTMLInputElement>('[data-fotos-projeto]')!;
  entrada.onchange = () => juntar(tirarFicheiros(entrada));
  ligarLargar(vista.querySelector('[data-largar]'), juntar);
}

// ---------- Testemunhos ----------

function desenharTestemunhos() {
  $('[data-vista]').innerHTML = `
    <div class="adm-tit">
      <h1>Testemunhos</h1>
      <button type="button" class="adm-btn adm-btn--pri adm-btn--sm" data-novo-testemunho>+ Novo testemunho</button>
      <p>Aparecem na página inicial, pela ordem desta lista. Só testemunhos reais, com autorização do cliente.</p>
    </div>
    <div style="display:grid;gap:var(--espaco-4);max-width:820px">
      ${dados.testemunhos.map((t, i) => `
        <section class="adm-cartao">
          <label>Testemunho <textarea data-t="${i}" data-c="texto" maxlength="1500">${esc(t.texto)}</textarea></label>
          <div class="adm-dois">
            <label>Nome <input data-t="${i}" data-c="autor" value="${esc(t.autor)}" maxlength="80" /></label>
            <label>O que comprou <span class="adm-ajuda">(opcional)</span><input data-t="${i}" data-c="contexto" value="${esc(t.contexto ?? '')}" maxlength="80" placeholder="Ex.: Roupeiro por medida" /></label>
          </div>
          <div class="adm-linha">
            <button type="button" class="adm-btn adm-btn--sm" data-t-mover="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>Subir</button>
            <button type="button" class="adm-btn adm-btn--sm" data-t-mover="${i}" data-dir="1" ${i === dados.testemunhos.length - 1 ? 'disabled' : ''}>Descer</button>
            <button type="button" class="adm-ligacao" data-t-tirar="${i}" style="margin-left:auto">Retirar</button>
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

// ---------- Textos (D-058; aviso, Sobre nós e perguntas frequentes: D-066, esboço 38) ----------

/** Pergunta aberta no ecrã de textos ("grupo:índice"), para continuar aberta depois de redesenhar. */
let perguntaAberta = '';

const opcoesPaginas = (atual: string) =>
  `<option value="">Escolher uma página…</option>` +
  catalogo.paginas.map((p) => `<option value="${esc(p.href)}" ${p.href === atual ? 'selected' : ''}>${esc(p.rotulo)}</option>`).join('');

function desenharPergunta(p: Pergunta, g: number, i: number, total: number) {
  const id = `${g}:${i}`;
  const mover = `
    <button type="button" class="adm-btn adm-btn--sm" data-p-mover="${id}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>Subir</button>
    <button type="button" class="adm-btn adm-btn--sm" data-p-mover="${id}" data-dir="1" ${i === total - 1 ? 'disabled' : ''}>Descer</button>`;
  if (p.auto) {
    return `<details class="adm-perg" data-p="${id}" ${perguntaAberta === id ? 'open' : ''}>
      <summary><span>${esc(p.pergunta)}</span><span class="adm-tag">Automática</span></summary>
      <div class="adm-perg-dentro">
        <p class="adm-ajuda">A resposta é feita a partir do horário e da morada, por isso não se escreve aqui. Para a mudar, mude o "Horário da loja".</p>
        <div class="adm-linha">${mover}</div>
      </div>
    </details>`;
  }
  const ligacoes = p.ligacoes ?? [];
  return `<details class="adm-perg" data-p="${id}" ${perguntaAberta === id ? 'open' : ''}>
    <summary><span>${esc(p.pergunta) || '<i>Pergunta nova</i>'}</span></summary>
    <div class="adm-perg-dentro">
      <label>Pergunta <input data-p-campo="pergunta" value="${esc(p.pergunta)}" maxlength="200" /></label>
      <label>Resposta <textarea data-p-campo="resposta" maxlength="1500">${esc(p.resposta)}</textarea></label>
      <div>
        <p class="adm-rotulo">Ligações por baixo da resposta (opcional, até 3)</p>
        <ul class="adm-chips">${ligacoes
          .map((l, k) => `<li>${esc(l.rotulo)} <button type="button" class="adm-ligacao" data-p-tirar-lig="${k}" aria-label="Tirar a ligação ${esc(l.rotulo)}">✕</button></li>`)
          .join('')}</ul>
        ${ligacoes.length < 3 ? `<label class="sr-only" for="lig-${g}-${i}">Juntar ligação</label><select id="lig-${g}-${i}" data-p-juntar-lig>${opcoesPaginas('').replace('Escolher uma página…', '+ Juntar ligação')}</select>` : ''}
        <p class="adm-ajuda">Escolhidas de uma lista de páginas do site.</p>
      </div>
      <div class="adm-linha">${mover}<button type="button" class="adm-ligacao adm-perigo" data-p-tirar="${id}" style="margin-left:auto">Retirar pergunta</button></div>
    </div>
  </details>`;
}

function desenharTextos() {
  const { inicio, horario, aviso: av, sobre } = dados.textos;
  const grupos = dados.perguntas;
  $('[data-vista]').innerHTML = `
    <div class="adm-tit"><h1>Textos do site</h1></div>
    <div style="display:grid;gap:var(--espaco-4);max-width:820px">
      <section class="adm-cartao">
        <h2>Topo da página inicial</h2>
        <label>Sobretítulo <input data-x="inicio.sobretitulo" value="${esc(inicio.sobretitulo)}" maxlength="60" /></label>
        <label>Título <input data-x="inicio.titulo" value="${esc(inicio.titulo)}" maxlength="60" /></label>
        <label>Frase <input data-x="inicio.apoio" value="${esc(inicio.apoio)}" maxlength="160" /></label>
      </section>
      <section class="adm-cartao">
        <h2>Aviso no topo do site</h2>
        <p class="adm-ajuda">Uma frase numa faixa por cima do menu, em todas as páginas. Use para férias, feriados ou uma campanha.</p>
        <label class="adm-interruptor"><input type="checkbox" role="switch" data-x="aviso.ligado" ${av.ligado ? 'checked' : ''} /> Mostrar o aviso</label>
        <label>Texto <span class="adm-ajuda">(até 120 caracteres)</span><input data-x="aviso.texto" value="${esc(av.texto)}" maxlength="120" /></label>
        <div class="adm-dois">
          <label>Ligação <span class="adm-ajuda">(opcional)</span><select data-x="aviso.ligacao">${opcoesPaginas(av.ligacao?.href ?? '').replace('Escolher uma página…', 'Sem ligação')}</select>
            <span class="adm-ajuda">Uma página do site: Contactos, Marcar visita, Pedir orçamento, uma categoria…</span></label>
          <label>Desligar no dia <span class="adm-ajuda">(opcional)</span><input type="date" data-x="aviso.ate" value="${esc(av.ate)}" /></label>
        </div>
      </section>
      <section class="adm-cartao">
        <h2>Horário da loja</h2>
        <p class="adm-ajuda">Aparece no rodapé, nos contactos e na página "Visite-nos". A primeira linha é a principal.</p>
        <label>Horário <span class="adm-ajuda">(uma linha por frase, até 5)</span><textarea data-x="horario.linhas">${esc(horario.linhas.join('\n'))}</textarea></label>
        <label>Nota para orçamentos <textarea data-x="horario.notaOrcamentos" maxlength="300">${esc(horario.notaOrcamentos)}</textarea></label>
      </section>
      <section class="adm-cartao">
        <h2>Sobre nós</h2>
        <p class="adm-ajuda">O texto de apresentação da página "Sobre nós". Deixe uma linha em branco entre parágrafos.</p>
        <label>Título <span class="adm-ajuda">(até 80 caracteres)</span><input data-x="sobre.titulo" value="${esc(sobre.titulo)}" maxlength="80" /></label>
        <label>Texto <span class="adm-ajuda">(até 4 parágrafos)</span><textarea data-x="sobre.paragrafos" rows="10">${esc(sobre.paragrafos.join('\n\n'))}</textarea></label>
        <a class="adm-ligacao" href="/sobre" target="_blank" rel="noopener">Ver a página ↗</a>
      </section>
      <section class="adm-cartao">
        <h2>Perguntas frequentes</h2>
        <p class="adm-ajuda">Carregue numa pergunta para a mudar.</p>
        ${grupos
          .map(
            (gr, g) => `<div class="adm-grupo">
              <h3>${esc(catalogo.temas[gr.id] ?? gr.id)}</h3>
              ${gr.perguntas.map((p, i) => desenharPergunta(p, g, i, gr.perguntas.length)).join('')}
              ${gr.perguntas.length < 20 ? `<button type="button" class="adm-btn adm-btn--sm" data-p-nova="${g}" style="justify-self:start">+ Nova pergunta</button>` : ''}
            </div>`,
          )
          .join('')}
      </section>
    </div>`;
}

function ligarTextos() {
  const vista = $('[data-vista]');
  vista.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-x]').forEach((el) => {
    const mudou = () => {
      const t = dados.textos;
      switch (el.dataset.x) {
        case 'inicio.sobretitulo': t.inicio.sobretitulo = el.value; break;
        case 'inicio.titulo': t.inicio.titulo = el.value; break;
        case 'inicio.apoio': t.inicio.apoio = el.value; break;
        case 'horario.linhas': t.horario.linhas = el.value.split('\n').map((l) => l.trim()).filter(Boolean); break;
        case 'horario.notaOrcamentos': t.horario.notaOrcamentos = el.value; break;
        case 'aviso.ligado': t.aviso.ligado = (el as HTMLInputElement).checked; break;
        case 'aviso.texto': t.aviso.texto = el.value; break;
        case 'aviso.ligacao': {
          const p = catalogo.paginas.find((x) => x.href === el.value);
          t.aviso.ligacao = p ? { rotulo: p.rotulo, href: p.href } : null;
          break;
        }
        case 'aviso.ate': t.aviso.ate = el.value; break;
        case 'sobre.titulo': t.sobre.titulo = el.value; break;
        case 'sobre.paragrafos': t.sobre.paragrafos = el.value.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean); break;
      }
      marcar('textos');
    };
    if (el instanceof HTMLInputElement && el.type === 'checkbox') el.onchange = mudou;
    else if (el instanceof HTMLSelectElement) el.onchange = mudou;
    else el.oninput = mudou;
  });

  const pergunta = (id: string) => {
    const [g, i] = id.split(':').map(Number);
    return { lista: dados.perguntas[g].perguntas, i, p: dados.perguntas[g].perguntas[i] };
  };
  vista.querySelectorAll<HTMLDetailsElement>('[data-p]').forEach((d) => {
    const id = d.dataset.p!;
    d.ontoggle = () => {
      if (d.open) perguntaAberta = id;
      else if (perguntaAberta === id) perguntaAberta = '';
    };
    d.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-p-campo]').forEach((el) => {
      el.oninput = () => {
        const { p } = pergunta(id);
        if (el.dataset.pCampo === 'pergunta') {
          p.pergunta = el.value;
          d.querySelector('summary > span')!.textContent = el.value || 'Pergunta nova';
        } else p.resposta = el.value;
        marcar('perguntas');
      };
    });
    d.querySelectorAll<HTMLButtonElement>('[data-p-tirar-lig]').forEach((b) => {
      b.onclick = () => {
        const { p } = pergunta(id);
        p.ligacoes!.splice(Number(b.dataset.pTirarLig), 1);
        if (!p.ligacoes!.length) delete p.ligacoes;
        marcar('perguntas');
        desenhar();
      };
    });
    const juntar = d.querySelector<HTMLSelectElement>('[data-p-juntar-lig]');
    if (juntar)
      juntar.onchange = () => {
        const pag = catalogo.paginas.find((x) => x.href === juntar.value);
        if (!pag) return;
        const { p } = pergunta(id);
        (p.ligacoes ??= []).push({ rotulo: pag.rotulo, href: pag.href });
        marcar('perguntas');
        desenhar();
      };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-p-mover]').forEach((b) => {
    b.onclick = () => {
      const { lista, i } = pergunta(b.dataset.pMover!);
      const j = i + Number(b.dataset.dir);
      [lista[i], lista[j]] = [lista[j], lista[i]];
      const g = b.dataset.pMover!.split(':')[0];
      if (perguntaAberta === b.dataset.pMover) perguntaAberta = `${g}:${j}`;
      marcar('perguntas');
      desenhar();
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-p-tirar]').forEach((b) => {
    b.onclick = () => {
      if (!confirm('Retirar esta pergunta?')) return;
      const { lista, i } = pergunta(b.dataset.pTirar!);
      lista.splice(i, 1);
      perguntaAberta = '';
      marcar('perguntas');
      desenhar();
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-p-nova]').forEach((b) => {
    b.onclick = () => {
      const g = Number(b.dataset.pNova);
      // Entra antes das automáticas, para não ficar no meio delas.
      const lista = dados.perguntas[g].perguntas;
      const primeiraAuto = lista.findIndex((p) => p.auto);
      const i = primeiraAuto === -1 ? lista.length : primeiraAuto;
      lista.splice(i, 0, { pergunta: '', resposta: '' });
      perguntaAberta = `${g}:${i}`;
      marcar('perguntas');
      desenhar();
      document.querySelector<HTMLInputElement>(`[data-p="${g}:${i}"] [data-p-campo="pergunta"]`)?.focus();
    };
  });
}

// ---------- Artigos do blog (D-061, esboço 33) ----------

const hoje = () => new Date().toISOString().slice(0, 10);
const dataCurta = (d: string) => d.split('-').reverse().join('/');

function slugArtigo(a: Artigo) {
  let base = slugDe(a.titulo).replace(/^produto$/, 'artigo');
  if (!/[a-z]/.test(base)) base = `artigo-${base}`; // /blog/2 é a segunda página da lista
  let s = base;
  for (let n = 2; dados.artigos.some((x) => x !== a && x.slug === s); n++) s = `${base}-${n}`;
  return s;
}

/** Nome livre para uma foto nova do artigo: <slug>, <slug>-2, … */
function nomeFotoArtigo(a: Artigo) {
  let n = 1;
  const nome = () => (n === 1 ? a.slug : `${a.slug}-${n}`);
  while (ocupado(caminhoArtigo(nome()))) n++;
  return caminhoArtigo(nome());
}

function previsao(a: Artigo) {
  const corpo = blocos(a.texto)
    .map((b) => {
      if (b.tipo === 'subtitulo') return `<h3>${esc(b.texto)}</h3>`;
      if (b.tipo === 'lista') return `<ul>${b.itens.map((i) => `<li>${i}</li>`).join('')}</ul>`;
      if (b.tipo === 'foto') return `<img src="${esc(urlFoto(caminhoArtigo(b.nome)))}" alt="${esc(b.descricao)}" />`;
      return `<p>${b.html}</p>`;
    })
    .join('');
  return `
    <div class="adm-previsao">
      <p class="adm-ajuda">${esc(dataCurta(a.data))}</p>
      <h2>${esc(a.titulo || '(sem título)')}</h2>
      ${a.foto ? `<img src="${esc(urlFoto(caminhoArtigo(a.foto)))}" alt="" />` : ''}
      ${a.tipo === 'cliente' && a.ficha ? `<dl>${([['O que fizemos', a.ficha.feito], ['Onde', a.ficha.onde], ['Prazo', a.ficha.prazo]] as const).filter(([, v]) => v).map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${corpo || '<p class="adm-ajuda">(sem texto)</p>'}
      ${(a.tipo === 'cliente' ? (a.galeria ?? []) : []).map((f) => `<img src="${esc(urlFoto(`src/assets/projetos/${f}.jpg`))}" alt="" />`).join('')}
      ${a.tipo === 'cliente' && a.testemunho?.texto ? `<blockquote>“${esc(a.testemunho.texto)}”<br /><small>${esc([a.testemunho.autor, a.testemunho.contexto].filter(Boolean).join(' · '))}</small></blockquote>` : ''}
    </div>`;
}

const dataLonga = (d: string) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));

function desenharArtigos() {
  if (artigoSel) return desenharEditorArtigo(artigoSel);
  $('[data-vista]').innerHTML = `
    <div class="adm-tit">
      <h1>Artigos do blog</h1>
      <button type="button" class="adm-btn adm-btn--pri adm-btn--sm" data-novo-artigo>+ Novo artigo</button>
      <p>O blog só aparece no site quando há pelo menos um artigo publicado.</p>
    </div>
    <div class="adm-artigos">
      ${dados.artigos.map((a, i) => `
        <button type="button" class="adm-art" data-artigo="${i}">
          ${a.foto ? `<img src="${esc(urlFoto(caminhoArtigo(a.foto)))}" alt="" loading="lazy" />` : '<span class="adm-vazio">Sem capa</span>'}
          <span class="adm-art__corpo">
            <span class="adm-tags">
              <span class="adm-tag ${a.rascunho ? 'adm-tag--rasc' : 'adm-tag--ok'}">${a.rascunho ? 'Rascunho' : 'Publicado'}</span>
              <span class="adm-tag">${a.tipo === 'cliente' ? 'Casa de cliente' : 'Ideias'}</span>
              ${artigosAlterados.has(a) ? '<span class="adm-tag adm-tag--alt">Alterado</span>' : ''}
            </span>
            <b>${esc(a.titulo || '(sem título)')}</b>
            <small>${esc(dataLonga(a.data))}</small>
          </span>
        </button>`).join('')}
      <button type="button" class="adm-art adm-art--novo" data-novo-artigo>+ Novo artigo<small>Começa como rascunho</small></button>
    </div>`;
}

function desenharEditorArtigo(a: Artigo) {
  const escolhidos = (a.produtos ?? []).map((s) => dados.produtos.find((p) => p.slug === s));
  $('[data-vista]').innerHTML = `
    <button type="button" class="adm-ligacao adm-voltar" data-voltar>← Voltar aos artigos</button>
    <div class="adm-tit">
      <h1>${esc(a.titulo || 'Novo artigo')}</h1>
      ${artigosNovos.has(a) ? '' : `<p>Endereço: /blog/${esc(a.slug)}</p>`}
    </div>
    <div class="adm-editor adm-editor--artigo" data-editor>
      <div class="adm-editor__campos">
        <section class="adm-cartao">
          <h2>Título e estado</h2>
          <label>Título <input data-a="titulo" value="${esc(a.titulo)}" maxlength="120" /></label>
          <div class="adm-dois">
            <label>Data <input type="date" data-a="data" value="${esc(a.data)}" /></label>
            <label>Estado
              <select data-a="estado">
                <option value="rascunho" ${a.rascunho ? 'selected' : ''}>Rascunho (não aparece no site)</option>
                <option value="publicado" ${a.rascunho ? '' : 'selected'}>Publicado</option>
              </select>
            </label>
          </div>
          <label>Tipo de artigo
            <select data-a="tipo">
              <option value="ideias" ${a.tipo === 'cliente' ? '' : 'selected'}>Ideias (conselhos, coleções, como escolher)</option>
              <option value="cliente" ${a.tipo === 'cliente' ? 'selected' : ''}>Casa de cliente (um projeto feito por nós)</option>
            </select>
          </label>
        </section>
        <section class="adm-cartao">
          <h2>Capa e resumo</h2>
          <div class="adm-fotos" style="margin-bottom:var(--espaco-4)">
            ${a.foto ? `<figure class="adm-foto"><img src="${esc(urlFoto(caminhoArtigo(a.foto)))}" alt="" /></figure>` : ''}
            <label class="adm-juntar" data-largar>${a.foto ? 'Trocar a foto de capa' : '+ Escolher foto de capa'}<small>ou arraste-a para aqui</small><input type="file" accept="image/jpeg,image/png,image/webp" data-a-capa hidden /></label>
          </div>
          <label>Resumo <span class="adm-ajuda">(aparece na lista de artigos e no Google; <span data-contador>${a.resumo.length}</span>/160)</span>
            <textarea data-a="resumo" maxlength="160" style="min-height:70px">${esc(a.resumo)}</textarea>
          </label>
        </section>
        <section class="adm-cartao">
          <h2>Texto</h2>
          <div class="adm-linha" style="margin-bottom:6px">
            <button type="button" class="adm-mini" data-formato="subtitulo">Subtítulo</button>
            <button type="button" class="adm-mini" data-formato="negrito"><b>N</b></button>
            <button type="button" class="adm-mini" data-formato="lista">Lista</button>
            <button type="button" class="adm-mini" data-formato="ligacao">Ligação</button>
            <label class="adm-mini" style="margin:0;font-weight:400;display:inline-flex;align-items:center;cursor:pointer">Foto<input type="file" accept="image/jpeg,image/png,image/webp" data-a-foto-texto hidden /></label>
          </div>
          <textarea data-a="texto" style="min-height:360px" aria-label="Texto">${esc(a.texto)}</textarea>
          <p class="adm-ajuda" style="margin-top:var(--espaco-2)">Deixe uma linha em branco entre parágrafos. Subtítulo: linha que começa por "## ". Lista: linhas que começam por "- ". Negrito: **texto**. Ligação: [texto](endereço). Numa foto, pode escrever entre os parênteses retos o que ela mostra.</p>
        </section>
        ${a.tipo === 'cliente' ? blocoCliente(a) : ''}
        <section class="adm-cartao">
          <h2>Produtos deste artigo</h2>
          <p class="adm-ajuda">Opcional, até 4; aparecem no fim do artigo.</p>
          <ul class="adm-escolhidos">
            ${escolhidos.map((p, i) => `<li>${esc(p?.nome ?? `${a.produtos![i]} (já não existe)`)} <button type="button" class="adm-ligacao" data-tirar-produto="${i}">Tirar</button></li>`).join('')}
          </ul>
          ${escolhidos.length < 4 ? `
            <input list="lista-produtos" data-juntar-produto placeholder="Procurar produto pelo nome" aria-label="Juntar produto" />
            <datalist id="lista-produtos">${dados.produtos.map((p) => `<option value="${esc(p.nome)}"></option>`).join('')}</datalist>` : ''}
        </section>
        <section class="adm-cartao adm-cartao--perigo">
          <h2>Apagar artigo</h2>
          <p>O artigo sai do site e do painel.</p>
          <button type="button" class="adm-btn adm-btn--sm adm-btn--perigo" data-apagar-artigo>Apagar artigo</button>
        </section>
      </div>
      <aside class="adm-cartao">
        <h2 style="font:var(--titulo-4);margin-bottom:var(--espaco-3)">Pré-visualização</h2>
        <div data-previsao>${previsao(a)}</div>
      </aside>
    </div>`;
}

function atualizarPrevisao() {
  const el = document.querySelector('[data-previsao]');
  if (el && artigoSel) el.innerHTML = previsao(artigoSel);
}

function novoArtigo() {
  const a: Artigo = { slug: '', titulo: '', data: hoje(), foto: '', resumo: '', texto: '', rascunho: true };
  dados.artigos.unshift(a);
  artigosNovos.add(a);
  artigoSel = a;
  marcar('artigos');
  desenhar();
  scrollTo(0, 0);
  $<HTMLInputElement>('[data-a="titulo"]').focus();
}

/** Casa de cliente (esboço 35, D-063): ficha, fotos de projetos e testemunho. */
function blocoCliente(a: Artigo) {
  const galeria = a.galeria ?? [];
  const t = a.testemunho ?? { texto: '', autor: '' };
  const urlProjeto = (f: string) => esc(urlFoto(`src/assets/projetos/${f}.jpg`));
  return `
    <section class="adm-cartao">
      <h2>Casa de cliente</h2>
      <p class="adm-ajuda">Ficha do projeto: aparece por baixo da foto de capa. Os campos vazios não aparecem.</p>
      <div class="adm-tres">
        <label>O que fizemos <input data-ficha="feito" value="${esc(a.ficha?.feito ?? '')}" maxlength="60" placeholder="Roupeiro por medida" /></label>
        <label>Onde <input data-ficha="onde" value="${esc(a.ficha?.onde ?? '')}" maxlength="60" placeholder="Seixal" /></label>
        <label>Prazo <input data-ficha="prazo" value="${esc(a.ficha?.prazo ?? '')}" maxlength="60" placeholder="3 semanas" /></label>
      </div>
      <label>Fotos do projeto <span class="adm-ajuda">(até 3, das fotos de Projetos; aparecem depois do texto)</span></label>
      <div class="adm-fotos">
        ${galeria.map((f, i) => `<figure class="adm-foto"><img src="${urlProjeto(f)}" alt="" /><div class="adm-foto__acoes" style="justify-content:center"><button type="button" class="adm-ligacao" data-tirar-galeria="${i}">Tirar</button></div></figure>`).join('')}
      </div>
      ${galeria.length < 3 ? `
        <details data-galeria ${galeriaAberta ? 'open' : ''}>
          <summary class="adm-ligacao">Escolher fotos de projetos</summary>
          <div class="adm-grelha adm-grelha--mini">
            ${dados.projetos.filter((p) => !galeria.includes(p.foto)).map((p) => `<button type="button" class="adm-foto adm-foto--botao" data-juntar-galeria="${esc(p.foto)}" aria-label="Juntar ${esc(p.foto)}"><img src="${urlProjeto(p.foto)}" alt="" loading="lazy" /></button>`).join('')}
          </div>
        </details>` : ''}
      <label>Testemunho do cliente <span class="adm-ajuda">(opcional; tem de ser do mesmo cliente das fotos, com autorização)</span></label>
      <select data-copiar-testemunho aria-label="Copiar de um testemunho">
        <option value="">Copiar de um testemunho…</option>
        ${dados.testemunhos.map((x, i) => `<option value="${i}">${esc(x.autor)}${x.contexto ? ` · ${esc(x.contexto)}` : ''}</option>`).join('')}
      </select>
      <textarea data-t="texto" maxlength="1500" style="min-height:90px" aria-label="Texto do testemunho">${esc(t.texto)}</textarea>
      <div class="adm-dois">
        <label>Nome do cliente <input data-t="autor" value="${esc(t.autor)}" maxlength="80" /></label>
        <label>O que comprou <input data-t="contexto" value="${esc(t.contexto ?? '')}" maxlength="80" placeholder="Roupeiro por medida" /></label>
      </div>
    </section>`;
}

function ligarCliente(a: Artigo, ed: HTMLElement) {
  ed.querySelectorAll<HTMLInputElement>('[data-ficha]').forEach((c) => {
    c.oninput = () => {
      const ficha = { ...a.ficha, [c.dataset.ficha!]: c.value };
      for (const k of Object.keys(ficha) as (keyof typeof ficha)[]) if (!ficha[k]?.trim()) delete ficha[k];
      if (Object.keys(ficha).length) a.ficha = ficha;
      else delete a.ficha;
      marcar('artigos');
    };
  });
  const detalhes = ed.querySelector<HTMLDetailsElement>('[data-galeria]');
  if (detalhes) detalhes.ontoggle = () => (galeriaAberta = detalhes.open);
  ed.querySelectorAll<HTMLButtonElement>('[data-juntar-galeria]').forEach((b) => {
    b.onclick = () => {
      a.galeria = [...(a.galeria ?? []), b.dataset.juntarGaleria!].slice(0, 3);
      if (a.galeria.length >= 3) galeriaAberta = false;
      marcar('artigos');
      desenhar();
    };
  });
  ed.querySelectorAll<HTMLButtonElement>('[data-tirar-galeria]').forEach((b) => {
    b.onclick = () => {
      a.galeria!.splice(Number(b.dataset.tirarGaleria), 1);
      if (!a.galeria!.length) delete a.galeria;
      marcar('artigos');
      desenhar();
    };
  });
  const acertarTestemunho = () => {
    const t = a.testemunho;
    if (t && !t.contexto?.trim()) delete t.contexto;
    if (t && !t.texto.trim() && !t.autor.trim()) delete a.testemunho;
    marcar('artigos');
  };
  ed.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-t]').forEach((c) => {
    c.oninput = () => {
      a.testemunho = { texto: '', autor: '', ...a.testemunho, [c.dataset.t!]: c.value };
      acertarTestemunho();
    };
  });
  const copiar = ed.querySelector<HTMLSelectElement>('[data-copiar-testemunho]');
  if (copiar) {
    copiar.onchange = () => {
      const x = dados.testemunhos[Number(copiar.value)];
      if (!copiar.value || !x) return;
      a.testemunho = { texto: x.texto, autor: x.autor, ...(x.contexto ? { contexto: x.contexto } : {}) };
      acertarTestemunho();
      desenhar();
    };
  }
}

function ligarArtigos() {
  const vista = $('[data-vista]');
  if (!artigoSel) {
    vista.querySelectorAll<HTMLButtonElement>('[data-novo-artigo]').forEach((b) => (b.onclick = novoArtigo));
    vista.querySelectorAll<HTMLButtonElement>('[data-artigo]').forEach((b) => {
      b.onclick = () => {
        artigoSel = dados.artigos[Number(b.dataset.artigo)];
        aviso('');
        desenhar();
        scrollTo(0, 0);
      };
    });
    return;
  }
  const a = artigoSel;
  const ed = $('[data-editor]');
  vista.querySelector<HTMLButtonElement>('[data-voltar]')!.onclick = () => {
    artigoSel = null;
    desenhar();
    scrollTo(0, 0);
  };
  const campo = <T extends HTMLElement>(n: string) => ed.querySelector<T>(`[data-a="${n}"]`)!;
  const texto = campo<HTMLTextAreaElement>('texto');

  campo<HTMLInputElement>('titulo').oninput = (e) => {
    a.titulo = (e.target as HTMLInputElement).value;
    if (artigosNovos.has(a)) a.slug = slugArtigo(a);
    marcar('artigos');
  };
  campo<HTMLInputElement>('titulo').onchange = () => desenhar();
  campo<HTMLInputElement>('data').onchange = (e) => {
    a.data = (e.target as HTMLInputElement).value || hoje();
    marcar('artigos');
    desenhar();
  };
  campo<HTMLSelectElement>('estado').onchange = (e) => {
    if ((e.target as HTMLSelectElement).value === 'rascunho') a.rascunho = true;
    else delete a.rascunho;
    marcar('artigos');
    desenhar();
  };
  campo<HTMLSelectElement>('tipo').onchange = (e) => {
    if ((e.target as HTMLSelectElement).value === 'cliente') {
      a.tipo = 'cliente';
      // Estrutura do esboço 35 num artigo ainda sem texto.
      if (!a.texto.trim()) a.texto = '## O pedido\n\n\n\n## A solução\n\n';
    } else {
      if ((a.ficha || a.galeria || a.testemunho) && !confirm('Um artigo "Ideias" não tem ficha, fotos do projeto nem testemunho. Tirá-los deste artigo?')) {
        (e.target as HTMLSelectElement).value = 'cliente';
        return;
      }
      delete a.tipo;
      delete a.ficha;
      delete a.galeria;
      delete a.testemunho;
    }
    marcar('artigos');
    desenhar();
  };
  if (a.tipo === 'cliente') ligarCliente(a, ed);
  campo<HTMLTextAreaElement>('resumo').oninput = (e) => {
    a.resumo = (e.target as HTMLTextAreaElement).value.replace(/\s*\n\s*/g, ' ');
    ed.querySelector('[data-contador]')!.textContent = String(a.resumo.length);
    marcar('artigos');
  };
  texto.oninput = () => {
    a.texto = texto.value;
    marcar('artigos');
  };

  // Botões de formato: mexem no texto à volta da seleção.
  const trocar = (inicio: number, fim: number, novo: string, cursor = inicio + novo.length) => {
    texto.setRangeText(novo, inicio, fim, 'end');
    texto.setSelectionRange(cursor, cursor);
    texto.focus();
    texto.dispatchEvent(new Event('input'));
  };
  ed.querySelectorAll<HTMLButtonElement>('[data-formato]').forEach((b) => {
    b.onclick = () => {
      const { selectionStart: i, selectionEnd: f, value: v } = texto;
      const sel = v.slice(i, f);
      const inicioLinha = v.lastIndexOf('\n', i - 1) + 1;
      switch (b.dataset.formato) {
        case 'negrito':
          return trocar(i, f, `**${sel || 'texto'}**`);
        case 'ligacao':
          return trocar(i, f, `[${sel || 'texto'}](https://)`);
        case 'subtitulo':
          return v.startsWith('## ', inicioLinha) ? undefined : trocar(inicioLinha, inicioLinha, '## ', i + 3);
        case 'lista': {
          const fimLinha = v.indexOf('\n', f) === -1 ? v.length : v.indexOf('\n', f);
          const linhas = v.slice(inicioLinha, fimLinha).split('\n').map((l) => (l.startsWith('- ') ? l : `- ${l}`));
          return trocar(inicioLinha, fimLinha, linhas.join('\n'));
        }
      }
    };
  });

  const precisaTitulo = (entrada: HTMLInputElement) => {
    if (a.titulo.trim()) {
      if (!a.slug) a.slug = slugArtigo(a);
      return false;
    }
    entrada.value = '';
    aviso('Escreva primeiro o título do artigo.', 'erro');
    return true;
  };
  const capa = ed.querySelector<HTMLInputElement>('[data-a-capa]')!;
  const trocarCapa = (ficheiros: File[]) => {
    if (!a.titulo.trim()) return aviso('Escreva primeiro o título do artigo.', 'erro');
    if (!a.slug) a.slug = slugArtigo(a);
    receberFotos(ficheiros.slice(0, 1), () => nomeFotoArtigo(a), (nome) => {
      a.foto = nome;
      marcar('artigos');
    });
  };
  capa.onchange = () => (precisaTitulo(capa) ? undefined : trocarCapa(tirarFicheiros(capa)));
  ligarLargar(ed.querySelector('[data-largar]'), trocarCapa);
  const fotoTexto = ed.querySelector<HTMLInputElement>('[data-a-foto-texto]')!;
  fotoTexto.onchange = () => {
    if (precisaTitulo(fotoTexto)) return;
    const pos = texto.selectionEnd;
    receberFotos(tirarFicheiros(fotoTexto), () => nomeFotoArtigo(a), (nome) => {
      const antes = a.texto.slice(0, pos).replace(/\s*$/, '');
      const depois = a.texto.slice(pos).replace(/^\s*/, '');
      a.texto = `${antes}${antes ? '\n\n' : ''}![](${nome})${depois ? `\n\n${depois}` : ''}`;
      marcar('artigos');
    });
  };

  const juntar = ed.querySelector<HTMLInputElement>('[data-juntar-produto]');
  if (juntar) {
    juntar.onchange = () => {
      const p = dados.produtos.find((x) => x.nome === juntar.value.trim());
      if (!p) return aviso('Escolha um produto da lista.', 'erro');
      if (!(a.produtos ?? []).includes(p.slug)) a.produtos = [...(a.produtos ?? []), p.slug].slice(0, 4);
      aviso('');
      marcar('artigos');
      desenhar();
    };
  }
  ed.querySelectorAll<HTMLButtonElement>('[data-tirar-produto]').forEach((b) => {
    b.onclick = () => {
      a.produtos!.splice(Number(b.dataset.tirarProduto), 1);
      if (!a.produtos!.length) delete a.produtos;
      marcar('artigos');
      desenhar();
    };
  });
  ed.querySelector<HTMLButtonElement>('[data-apagar-artigo]')!.onclick = () => {
    if (!confirm(`Apagar o artigo "${a.titulo || 'sem título'}"?`)) return;
    dados.artigos.splice(dados.artigos.indexOf(a), 1);
    artigosNovos.delete(a);
    artigoSel = null;
    marcar('artigos');
    desenhar();
  };
}

// ---------- Geral ----------

// ---------- Início (esboço 50, D-087) ----------

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const NOME_PERIODO: Record<Periodo, string> = { 7: '7 dias', 30: '30 dias', 365: '12 meses' };
const num = (n: number) => n.toLocaleString('pt-PT');

/** "17 dez." para um dia, "dez." para um mês (AAAA-MM). */
function rotuloData(r: string) {
  const [, m, d] = r.split('-');
  return d ? `${Number(d)} ${MESES[Number(m) - 1]}` : `${MESES[Number(m) - 1]} ${r.slice(2, 4)}`;
}

function quando(iso: string) {
  const d = new Date(iso);
  const hoje = new Date();
  const dias = Math.round((new Date(hoje.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 864e5);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

/** Linha pequena de tendência dos cartões. */
function tendencia(serie: number[], cor: string) {
  if (serie.length < 2) return '';
  const max = Math.max(...serie, 1);
  const pts = serie.map((v, i) => `${((i / (serie.length - 1)) * 96).toFixed(1)},${(29 - (v / max) * 26).toFixed(1)}`).join(' ');
  return `<svg class="adm-kpi__linha" viewBox="0 0 96 32" aria-hidden="true"><polyline fill="none" stroke="var(${cor})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/></svg>`;
}

/** Etiqueta de variação face ao período anterior: em percentagem ou em número de pedidos. */
function variacao(s: Serie, emNumero = false) {
  const face = `face aos ${NOME_PERIODO[periodo]} anteriores`;
  if (!s.anterior && !s.total) return '';
  if (emNumero) {
    const d = s.total - s.anterior;
    if (!d) return `<span class="adm-var">Igual aos ${NOME_PERIODO[periodo]} anteriores</span>`;
    return `<span class="adm-var adm-var--${d > 0 ? 'sobe' : 'desce'}" title="${face}">${d > 0 ? '↗' : '↘'} ${num(Math.abs(d))} a ${d > 0 ? 'mais' : 'menos'}</span>`;
  }
  if (!s.anterior) return '';
  const p = Math.round(((s.total - s.anterior) / s.anterior) * 100);
  if (!p) return `<span class="adm-var">Igual aos ${NOME_PERIODO[periodo]} anteriores</span>`;
  return `<span class="adm-var adm-var--${p > 0 ? 'sobe' : 'desce'}">${p > 0 ? '↗' : '↘'} ${Math.abs(p)}% ${face}</span>`;
}

/**
 * Uma faixa do gráfico "Visitas e pedidos": área (visitas) ou barras (pedidos), com a sua própria escala.
 * Duas faixas com o mesmo eixo de datas em vez de dois eixos no mesmo gráfico.
 */
function faixa(m: Metricas, serie: number[], tipo: 'area' | 'barras', nome: string) {
  const L = 600;
  const A = 90;
  const n = serie.length;
  const max = Math.max(...serie, 1);
  const passo = L / n;
  const y = (v: number) => A - 4 - (v / max) * (A - 14);
  const x = (i: number) => passo * i + passo / 2;
  const dicas = serie
    .map((v, i) => `<rect x="${(passo * i).toFixed(1)}" y="0" width="${passo.toFixed(1)}" height="${A}" fill="transparent"><title>${rotuloData(m.rotulos[i])}: ${num(v)} ${nome.toLowerCase()}</title></rect>`)
    .join('');
  let marcas = '';
  if (tipo === 'area') {
    const pts = serie.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    marcas = `<path d="M${pts[0]} L${pts.join(' L')} L${x(n - 1).toFixed(1)},${A - 4} L${x(0).toFixed(1)},${A - 4} Z" fill="var(--indigo-suave)"/>
      <polyline fill="none" stroke="var(--indigo)" stroke-width="2" stroke-linejoin="round" points="${pts.join(' ')}"/>`;
  } else {
    const lb = Math.max(2, Math.min(16, passo - 2));
    marcas = serie
      .map((v, i) => (v ? `<rect x="${(x(i) - lb / 2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${lb.toFixed(1)}" height="${(A - 4 - y(v)).toFixed(1)}" fill="var(--laranja)"/>` : ''))
      .join('');
  }
  const maior = serie.indexOf(max);
  return `<div class="adm-faixa">
      <span class="adm-faixa__nome"><i class="adm-faixa__cor adm-faixa__cor--${tipo}"></i>${nome}<small>máximo ${num(serie[maior] ?? 0)}${serie[maior] ? ` (${rotuloData(m.rotulos[maior])})` : ''}</small></span>
      <svg viewBox="0 0 ${L} ${A}" role="img" aria-label="${nome}: ${num(serie.reduce((a, b) => a + b, 0))} nos últimos ${NOME_PERIODO[periodo]}">
        <line x1="0" y1="${A - 4}" x2="${L}" y2="${A - 4}" stroke="var(--linha-forte)"/>${marcas}${dicas}
      </svg>
    </div>`;
}

/** Nome de uma página do site para "Produtos mais vistos" (só produtos, categorias e páginas por medida). */
function nomePagina(caminho: string) {
  const c = caminho.replace(/\/+$/, '');
  const [cat, sub, slug] = c.split('/').slice(1);
  const categoria = catalogo.categorias.find((x) => x.slug === cat);
  if (slug) return dados.produtos.find((p) => p.categoria === cat && p.subcategoria === sub && p.slug === slug)?.nome ?? null;
  if (sub) {
    const s = categoria?.subcategorias.find((x) => x.slug === sub);
    return s ? `${categoria!.rotulo} › ${s.rotulo}` : null;
  }
  return categoria?.rotulo ?? catalogo.medida.find((l) => l.href === c)?.rotulo ?? null;
}

async function lerMetricas(p: Periodo) {
  const r = await api<Metricas>(`metricas?periodo=${p}`);
  if (r.estado === 401) return mostrarEntrar();
  metricas.set(p, r.ok ? r.dados : 'erro');
  if (secao === 'inicio' && !ecraSenha && periodo === p) desenharInicio();
}

function desenharInicio() {
  const hora = new Date().getHours();
  const saudacao = hora < 13 ? 'Bom dia' : hora < 20 ? 'Boa tarde' : 'Boa noite';
  const lido = metricas.get(periodo);
  const m = lido && lido !== 'erro' ? lido : null;
  if (!lido) void lerMetricas(periodo);
  const aCarregar = !lido;
  const ultimos = `Últimos ${NOME_PERIODO[periodo]}`;

  const total = dados.produtos.length;
  const comCaract = dados.produtos.filter((p) => !falta.caracteristicas.teste(p)).length;
  const pct = total ? Math.round((comCaract / total) * 100) : 0;
  const completar = [
    { n: dados.produtos.filter(falta.caracteristicas.teste).length, texto: 'produtos sem características', ver: 'caracteristicas' },
    { n: dados.produtos.filter(falta.fotos.teste).length, texto: 'produtos só com uma foto', ver: 'fotos' },
    { n: dados.artigos.filter(eExemplo).length, texto: 'artigos de exemplo a apagar', ver: 'artigos' },
  ].filter((l) => l.n);

  const semVisitas = '<div class="adm-sem"><b>As visitas aparecem aqui depois do lançamento.</b>Enquanto o site está em testes, não contamos visitas.</div>';
  const aguardar = '<span class="adm-kpi__num adm-kpi__num--espera">…</span>';
  const traco = (sub: string) => `<span class="adm-kpi__num">—</span><span class="adm-kpi__sub">${sub}</span>`;

  const kpiVisitas = aCarregar
    ? aguardar
    : m?.visitas
      ? `<span class="adm-kpi__num">${num(m.visitas.visitas.total)}${tendencia(m.visitas.visitas.serie, '--indigo')}</span>${variacao(m.visitas.visitas)}`
      : traco(m?.visitasErro || lido === 'erro' ? 'Não foi possível ler agora.' : 'Depois do lançamento.');
  const kpiPedidos = aCarregar
    ? aguardar
    : m?.pedidos
      ? `<span class="adm-kpi__num">${num(m.pedidos.total)}${tendencia(m.pedidos.serie, '--laranja')}</span>${variacao(m.pedidos, true)}`
      : traco(m?.pedidosErro || lido === 'erro' ? 'Não foi possível ler agora.' : 'Ainda sem dados.');
  const kpiCliques = aCarregar
    ? aguardar
    : m?.visitas
      ? `<span class="adm-kpi__num">${num(m.visitas.cliques.total)}${tendencia(m.visitas.cliques.serie, '--indigo')}</span>${variacao(m.visitas.cliques)}`
      : traco(m?.visitasErro || lido === 'erro' ? 'Não foi possível ler agora.' : 'Depois do lançamento.');

  let grafico = '<p class="adm-ajuda">A carregar…</p>';
  if (m) {
    const partes = [];
    if (m.visitas) partes.push(faixa(m, m.visitas.visitas.serie, 'area', 'Visitas'));
    if (m.pedidos) partes.push(faixa(m, m.pedidos.serie, 'barras', 'Pedidos pelo site'));
    const n = m.rotulos.length;
    const eixo = partes.length
      ? `<div class="adm-eixo"><span>${rotuloData(m.rotulos[0])}</span><span>${rotuloData(m.rotulos[Math.floor((n - 1) / 2)])}</span><span>${rotuloData(m.rotulos[n - 1])}</span></div>`
      : '';
    grafico = partes.join('') + eixo + (m.visitas ? '' : semVisitas);
  } else if (lido === 'erro') grafico = '<p class="adm-ajuda">Não foi possível ler os números agora.</p>';

  const maxOrigem = Math.max(...(m?.pedidos?.origens.map((o) => o.n) ?? [1]), 1);
  const origens = !m
    ? '<p class="adm-ajuda">A carregar…</p>'
    : !m.pedidos
      ? '<p class="adm-ajuda">Ainda sem dados.</p>'
      : m.pedidos.origens.length
        ? `<ul class="adm-lista">${m.pedidos.origens
            .map((o) => `<li><span>${esc(o.origem)}</span><b>${num(o.n)}</b><span class="adm-lista__barra"><i style="width:${Math.max(2, Math.round((o.n / maxOrigem) * 100))}%"></i></span></li>`)
            .join('')}</ul>`
        : '<p class="adm-ajuda">Nenhum pedido neste período.</p>';

  const paginas = (m?.visitas?.paginas ?? [])
    .map((p) => ({ nome: nomePagina(p.caminho), n: p.visitantes }))
    .filter((p): p is { nome: string; n: number } => !!p.nome)
    .slice(0, 5);
  const maisVistos = !m
    ? '<p class="adm-ajuda">A carregar…</p>'
    : !m.visitas
      ? semVisitas
      : paginas.length
        ? `<ul class="adm-lista">${paginas.map((p) => `<li><span>${esc(p.nome)}</span><small>${num(p.n)} ${p.n === 1 ? 'visita' : 'visitas'}</small></li>`).join('')}</ul>`
        : '<p class="adm-ajuda">Ainda sem visitas neste período.</p>';

  const publicacoes = !m
    ? '<p class="adm-ajuda">A carregar…</p>'
    : m.publicacoes.length
      ? `<ul class="adm-lista">${m.publicacoes.map((p) => `<li><span>${esc(p.resumo)}</span><small>${quando(p.data)}</small></li>`).join('')}</ul>`
      : '<p class="adm-ajuda">Ainda nada publicado pelo painel.</p>';

  $('[data-vista]').innerHTML = `
    <div class="adm-ola">
      <div class="adm-tit"><h1>${saudacao}</h1><p>O que quer mudar hoje?</p></div>
      <div class="adm-periodo" role="group" aria-label="Período dos números">
        ${([7, 30, 365] as Periodo[]).map((p) => `<button type="button" data-periodo="${p}" aria-pressed="${p === periodo}">${NOME_PERIODO[p]}</button>`).join('')}
      </div>
    </div>
    <div class="adm-atalhos">
      <button type="button" class="adm-atalho" data-atalho="produto"><b>+ Juntar um produto</b><span>Nome, categoria, fotos e características.</span></button>
      <button type="button" class="adm-atalho" data-atalho="artigo"><b>+ Escrever um artigo</b><span>Ideias ou uma casa de cliente, para o blog.</span></button>
      <button type="button" class="adm-atalho" data-atalho="horario"><b>Mudar o horário</b><span>Para feriados, férias ou o verão.</span></button>
    </div>
    <div class="adm-kpis" aria-live="polite">
      <div class="adm-kpi"><span class="adm-kpi__rot">Visitas ao site</span>${kpiVisitas}</div>
      <div class="adm-kpi"><span class="adm-kpi__rot">Pedidos pelo site</span>${kpiPedidos}</div>
      <div class="adm-kpi"><span class="adm-kpi__rot">Cliques para ligar ou WhatsApp</span>${kpiCliques}</div>
      <div class="adm-kpi adm-kpi--escuro"><span class="adm-kpi__rot">Catálogo completo</span>
        <span class="adm-kpi__num">${pct}%</span>
        <span class="adm-progresso" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Catálogo completo"><i style="width:${pct}%"></i></span>
        <span class="adm-kpi__sub">${num(comCaract)} de ${num(total)} produtos com características</span></div>
    </div>
    <div class="adm-dupla">
      <section class="adm-cartao"><h2>Visitas e pedidos por ${m?.mensal ? 'mês' : 'dia'}</h2><p class="adm-ajuda">${ultimos}</p>${grafico}</section>
      <section class="adm-cartao"><h2>De onde vêm os pedidos</h2><p class="adm-ajuda">${ultimos}</p>${origens}</section>
    </div>
    <div class="adm-dupla">
      <section class="adm-cartao"><h2>Produtos mais vistos</h2><p class="adm-ajuda">Para saber o que interessa a quem visita o site</p>${maisVistos}</section>
      <section class="adm-cartao">
        <h2>Por completar</h2>
        ${completar.length
          ? `<ul class="adm-lista adm-completar">${completar.map((l) => `<li><span class="adm-completar__n">${num(l.n)}</span><span>${l.texto}</span><button type="button" class="adm-ligacao" data-ver="${l.ver}">Ver</button></li>`).join('')}</ul>`
          : '<p class="adm-ajuda">Está tudo completo.</p>'}
        <h2 class="adm-h2-seg">Últimas publicações</h2>
        ${publicacoes}
      </section>
    </div>`;

  const vista = $('[data-vista]');
  vista.querySelectorAll<HTMLButtonElement>('[data-periodo]').forEach((b) => {
    b.onclick = () => {
      periodo = Number(b.dataset.periodo) as Periodo;
      desenharInicio();
      $<HTMLButtonElement>(`[data-periodo="${periodo}"]`).focus();
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-ver]').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.ver === 'artigos') return ((artigoSel = null), ir('artigos'));
      filtroCategoria = '';
      pesquisa = '';
      selecionado = null;
      ir('produtos');
      filtroFalta = b.dataset.ver as typeof filtroFalta;
      desenhar();
    };
  });
  vista.querySelectorAll<HTMLButtonElement>('[data-atalho]').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.atalho === 'produto') {
        secao = 'produtos';
        filtroCategoria = '';
        novoProduto();
      } else if (b.dataset.atalho === 'artigo') {
        secao = 'artigos';
        novoArtigo();
      } else {
        ir('textos');
        $<HTMLTextAreaElement>('[data-x="horario.linhas"]').focus();
      }
    };
  });
}

function desenharSenha() {
  $('[data-vista]').innerHTML = `
    <div class="adm-tit"><h1>Mudar a palavra-passe</h1></div>
    <form class="adm-cartao" style="max-width:480px" data-form-senha>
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
    if (!ecraSenha && b.dataset.secao === secao) {
      b.setAttribute('aria-current', 'page');
      // No telemóvel a navegação rola na horizontal: manter a secção aberta à vista.
      b.parentElement?.scrollTo?.({ left: b.offsetLeft - 16 });
    } else b.removeAttribute('aria-current');
  });
  if (ecraSenha) return desenharSenha();
  if (secao === 'inicio') desenharInicio();
  if (secao === 'produtos') (desenharProdutos(), ligarProdutos());
  if (secao === 'projetos') (desenharProjetos(), ligarProjetos());
  if (secao === 'testemunhos') (desenharTestemunhos(), ligarTestemunhos());
  if (secao === 'textos') (desenharTextos(), ligarTextos());
  if (secao === 'artigos') (desenharArtigos(), ligarArtigos());
}

/** Lista de erros do servidor, cada um com uma ligação ao produto ou artigo de que fala (quando se encontra). */
function listaErros(detalhes: string[]) {
  const itens = detalhes.map((d) => {
    const produto = dados.produtos.filter((p) => p.nome && d.startsWith(p.nome)).sort((x, y) => y.nome.length - x.nome.length)[0];
    const artigo = dados.artigos.filter((a) => a.titulo && d.startsWith(a.titulo)).sort((x, y) => y.titulo.length - x.titulo.length)[0];
    const ligacao = artigo && (!produto || artigo.titulo.length >= produto.nome.length)
      ? ` — <button type="button" class="adm-ligacao" data-erro-artigo="${dados.artigos.indexOf(artigo)}">ir para o artigo</button>`
      : produto
        ? ` — <button type="button" class="adm-ligacao" data-erro-produto="${dados.produtos.indexOf(produto)}">ir para o produto</button>`
        : '';
    return `<li>${esc(d)}${ligacao}</li>`;
  });
  return `<ul>${itens.join('')}</ul>`;
}

function ligarErros() {
  const el = $('[data-aviso]');
  el.querySelectorAll<HTMLButtonElement>('[data-erro-produto]').forEach((b) => {
    b.onclick = () => {
      secao = 'produtos';
      ecraSenha = false;
      selecionado = dados.produtos[Number(b.dataset.erroProduto)];
      desenhar();
      scrollTo(0, 0);
    };
  });
  el.querySelectorAll<HTMLButtonElement>('[data-erro-artigo]').forEach((b) => {
    b.onclick = () => {
      secao = 'artigos';
      ecraSenha = false;
      artigoSel = dados.artigos[Number(b.dataset.erroArtigo)];
      desenhar();
      scrollTo(0, 0);
    };
  });
}

async function publicar() {
  const botao = $<HTMLButtonElement>('[data-publicar]');
  botao.disabled = true;
  botao.textContent = 'A publicar…';
  aviso('A publicar…');
  const alteracoes: Partial<Dados> = {};
  for (const s of alterado) (alteracoes as Record<string, unknown>)[s] = dados[s];
  const fotos = [...fotosNovas].map(([caminho, f]) => ({ caminho, blob: f.blob }));
  const r = await api<{ versao: string; semAlteracoes?: boolean }>('publicar', { versao, alteracoes, fotos });
  botao.textContent = 'Publicar';
  if (r.estado === 401) return mostrarEntrar();
  if (!r.ok) {
    botao.disabled = false;
    const detalhes = r.dados.detalhes ?? [];
    aviso(r.dados.erro ?? 'Não foi possível publicar.', 'erro', detalhes.length ? listaErros(detalhes) : '');
    return ligarErros();
  }
  // As fotos novas passam a existir no repositório.
  for (const caminho of fotosNovas.keys()) {
    const m = caminho.match(/^src\/assets\/produtos\/([^/]+)\/(.+)\.jpg$/);
    if (m) (fotosRepo.produtos[m[1]] ??= []).push(m[2]);
    const p = caminho.match(/^src\/assets\/projetos\/(.+)\.jpg$/);
    if (p) fotosRepo.projetos.push(p[1]);
    const a = caminho.match(/^src\/assets\/artigos\/(.+)\.jpg$/);
    if (a) fotosRepo.artigos.push(a[1]);
  }
  versao = r.dados.versao;
  fotosNovas = new Map();
  alterado = new Set();
  novos = new Set();
  artigosNovos = new Set();
  produtosAlterados = new Set();
  artigosAlterados = new Set();
  if (!r.dados.semAlteracoes) metricas = new Map();
  atualizarTopo();
  desenhar();
  if (r.dados.semAlteracoes) aviso('Não havia nada para mudar.', 'ok');
  else aviso('✓ Publicado. O site fica atualizado dentro de 2 minutos. ', 'ok', '<a href="/" target="_blank" rel="noopener">Ver o site ↗</a>');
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
  const mostrar = $<HTMLButtonElement>('[data-mostrar]');
  mostrar.onclick = () => {
    const senha = form.querySelector<HTMLInputElement>('[name="senha"]')!;
    const ver = senha.type === 'password';
    senha.type = ver ? 'text' : 'password';
    mostrar.textContent = ver ? 'Esconder' : 'Mostrar';
    mostrar.setAttribute('aria-pressed', String(ver));
  };
  document.querySelectorAll<HTMLButtonElement>('[data-secao]').forEach((b) => {
    b.onclick = () => {
      // Voltar a carregar na secção leva sempre à lista.
      if (b.dataset.secao === 'produtos') selecionado = null;
      if (b.dataset.secao === 'artigos') artigoSel = null;
      ir(b.dataset.secao as Vista);
    };
  });
  $<HTMLButtonElement>('[data-publicar]').onclick = publicar;
  $<HTMLButtonElement>('[data-mudar-senha]').onclick = () => {
    ecraSenha = true;
    aviso('');
    desenhar();
    scrollTo(0, 0);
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
  ligarRecuperar(form);
  // Ligação do email para escolher nova palavra-passe (#recuperar=…), ou, se já houver sessão, entra direto.
  const codigo = location.hash.startsWith('#recuperar=') ? decodeURIComponent(location.hash.slice(11)) : '';
  if (codigo) {
    history.replaceState(null, '', location.pathname); // o código não fica no endereço nem no histórico
    abrirRepor(codigo);
  } else carregar(true);
}

// ---------- Recuperar a palavra-passe (esboço 37, D-065) ----------

/** Mostra um dos três formulários do ecrã de entrada. */
function mostrarFormEntrada(qual: 'entrar' | 'recuperar' | 'repor') {
  for (const f of ['entrar', 'recuperar', 'repor']) $(`[data-${f}]`).hidden = f !== qual;
}

const mostrarTodos = (seletor: string, ver: boolean) =>
  document.querySelectorAll<HTMLElement>(seletor).forEach((el) => (el.hidden = !ver));

function ligarRecuperar(entrar: HTMLFormElement) {
  const pedir = $<HTMLFormElement>('[data-recuperar]');
  const erro = $('[data-erro-recuperar]');
  const ok = $('[data-ok-recuperar]');
  $<HTMLButtonElement>('[data-esqueci]').onclick = () => {
    const email = entrar.querySelector<HTMLInputElement>('[name="email"]')!.value;
    pedir.querySelector<HTMLInputElement>('[name="email"]')!.value = email;
    erro.hidden = ok.hidden = true;
    mostrarTodos('[data-recuperar-pedir]', true);
    mostrarFormEntrada('recuperar');
  };
  $<HTMLButtonElement>('[data-voltar-entrada]').onclick = () => mostrarFormEntrada('entrar');
  pedir.onsubmit = async (e) => {
    e.preventDefault();
    erro.hidden = true;
    const botao = pedir.querySelector<HTMLButtonElement>('[type="submit"]')!;
    botao.disabled = true;
    const r = await api('recuperar', { email: new FormData(pedir).get('email') });
    botao.disabled = false;
    if (!r.ok) {
      erro.textContent = r.dados.erro ?? 'Não foi possível enviar a ligação.';
      erro.hidden = false;
      return;
    }
    mostrarTodos('[data-recuperar-pedir]', false);
    ok.hidden = false;
  };
  $<HTMLButtonElement>('[data-pedir-outra]').onclick = () => {
    erro.hidden = ok.hidden = true;
    mostrarTodos('[data-recuperar-pedir]', true);
    mostrarFormEntrada('recuperar');
  };
}

async function abrirRepor(codigo: string) {
  const form = $<HTMLFormElement>('[data-repor]');
  const erro = $('[data-erro-repor]');
  mostrarFormEntrada('repor');
  const foraDePrazo = (texto: string) => {
    mostrarTodos('[data-repor-campos]', false);
    $('[data-pedir-outra]').hidden = false;
    erro.textContent = texto;
    erro.hidden = false;
  };
  mostrarTodos('[data-repor-campos]', false);
  const r = await api<{ email: string }>('recuperar', { ligacao: codigo });
  if (!r.ok) return foraDePrazo(r.dados.erro ?? 'Esta ligação já não funciona.');
  $('[data-repor-conta]').textContent = r.dados.email;
  form.querySelector<HTMLInputElement>('[name="email"]')!.value = r.dados.email;
  mostrarTodos('[data-repor-campos]', true);
  form.onsubmit = async (e) => {
    e.preventDefault();
    erro.hidden = true;
    const d = new FormData(form);
    if (d.get('nova') !== d.get('repetir')) {
      erro.textContent = 'A nova palavra-passe e a repetição não são iguais.';
      erro.hidden = false;
      return;
    }
    const botao = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
    botao.disabled = true;
    const g = await api<{ foraDePrazo?: boolean }>('recuperar', { ligacao: codigo, nova: d.get('nova') });
    botao.disabled = false;
    if (!g.ok) {
      if (g.dados.foraDePrazo) return foraDePrazo(g.dados.erro ?? '');
      erro.textContent = g.dados.erro ?? 'Não foi possível guardar.';
      erro.hidden = false;
      return;
    }
    carregar();
  };
}
