/*
 * Páginas legais — esboço 22 aprovado (D-038).
 * Privacidade: texto do site atual (/politica-privacidade) com correções AO90 e acrescentos aprovados.
 * Cookies e Termos: propostas aprovadas (não existiam no site atual).
 * Os campos POR_CONFIRMAR esperam pelo cliente (P-50). Texto em HTML simples (só <a>, <b>, <br>).
 */
import { loja } from './loja';

const POR_CONFIRMAR = (o: string) => `<b>[${o} a confirmar]</b>`;
const morada = loja.morada.join(', ');
const email = `<a href="mailto:${loja.email}">${loja.email}</a>`;
const fixo = loja.telefones[0];

export type Bloco = string | { lista: string[] } | { tabela: { cabecalho: string[]; linhas: string[][] } };

export interface Seccao {
  id: string;
  titulo: string;
  /** Rótulo curto para o índice (se diferente do título). */
  indice?: string;
  blocos: Bloco[];
}

export interface PaginaLegal {
  href: string;
  titulo: string;
  descricao: string;
  atualizacao: string;
  intro?: string;
  seccoes: Seccao[];
}

const ATUALIZACAO = 'dezembro de 2026';

export const privacidade: PaginaLegal = {
  href: '/privacidade',
  titulo: 'Política de Privacidade',
  descricao: 'Como a Galerias Impacto trata os dados pessoais recolhidos através do site.',
  atualizacao: ATUALIZACAO,
  intro: 'Esta política de privacidade aplica-se a todos os dados pessoais recolhidos através do site www.galeriasimpacto.com.',
  seccoes: [
    {
      id: 'responsavel',
      titulo: 'Responsável pelo Tratamento de Dados',
      indice: 'Responsável pelo tratamento',
      blocos: [
        `A Galerias Impacto, com sede em ${morada}, com o email ${email}, é a responsável pelo tratamento dos seus dados pessoais.`,
      ],
    },
    {
      id: 'dados',
      titulo: 'Que dados recolhemos',
      blocos: [
        'Recolhemos apenas os dados que nos envia nos formulários do site (pedido de orçamento, marcação de visita e contacto): nome, telefone, email, localidade e a sua mensagem, bem como os produtos que juntar à lista de orçamento.',
        'A lista de orçamento fica guardada apenas no seu navegador até a enviar. Não a recebemos enquanto não carregar em "Enviar".',
      ],
    },
    {
      id: 'finalidades',
      titulo: 'Finalidades do Tratamento',
      indice: 'Finalidades',
      blocos: [
        'Os dados pessoais que tratamos através desta página serão unicamente utilizados para as seguintes finalidades:',
        {
          lista: [
            'Comunicação com clientes e esclarecimento de dúvidas;',
            'Processamento de pedidos de informação;',
            'Comunicações de marketing direto (caso tenha consentido no tratamento dos seus dados pessoais para esta finalidade);',
            'Solicitação de serviços/produtos.',
          ],
        },
        'Para saber como o site é usado, contamos visitas de forma anónima e agregada, sem cookies e sem identificar quem nos visita.',
      ],
    },
    {
      id: 'conservacao',
      titulo: 'Prazo de Conservação',
      indice: 'Prazo de conservação',
      blocos: ['Conservamos os seus dados apenas durante o período que for necessário no âmbito da finalidade para a qual estes foram recolhidos.'],
    },
    {
      id: 'consentimento',
      titulo: 'Consentimento',
      blocos: [
        `Ao consentir nesta política de privacidade, está a dar permissão para processar os seus dados pessoais especificamente para os fins identificados e selecionados. Se o consentimento for legalmente necessário para o tratamento de dados pessoais, o titular dos dados tem o direito de retirar o seu consentimento em qualquer altura, embora esse direito não comprometa a licitude do tratamento efetuado com base no consentimento previamente dado nem o tratamento posterior dos mesmos dados, baseado noutra base legal, como é o caso de uma obrigação legal a que a Galerias Impacto esteja sujeita. Para retirar o seu consentimento, pode contactar-nos através de carta ou do endereço de e-mail ${email}.`,
      ],
    },
    {
      id: 'direitos',
      titulo: 'Direitos dos Utilizadores',
      indice: 'Direitos dos utilizadores',
      blocos: [
        'O utilizador pode exercer a todo o tempo os seus direitos de acesso, retificação, apagamento, limitação, oposição e portabilidade, através de solicitação por qualquer dos seguintes meios:',
        `<b>Correio:</b> ${morada}<br><b>E-mail:</b> ${email}`,
        'O titular poderá ainda apresentar reclamações sobre o tratamento de dados junto da Comissão Nacional de Proteção de Dados (<a href="https://www.cnpd.pt" target="_blank" rel="noopener">www.cnpd.pt</a>).',
      ],
    },
    {
      id: 'transmissao',
      titulo: 'Transmissão de Dados',
      blocos: [
        'O tratamento dos dados dos utilizadores poderá ser realizado por um prestador de serviços idóneo, contratado pela Galerias Impacto. Quando tal sucede, a Galerias Impacto toma as medidas adequadas, de forma a assegurar que as entidades que tenham acesso aos dados oferecem as mais elevadas garantias no que respeita à proteção de dados. Assim, qualquer subcontratado tratará os dados pessoais dos utilizadores, em nome e por conta da Galerias Impacto, cumprindo rigorosamente as normas legais sobre proteção de dados pessoais, segurança da informação e demais normas aplicáveis.',
        'O site está alojado na Vercel e as estatísticas de visitas são feitas pela Plausible Analytics, que não usa cookies nem guarda dados pessoais.',
        'Se aceitar os cookies de publicidade, a Meta Platforms Ireland recebe dados de navegação para medir os anúncios (ver <a href="/cookies">Política de Cookies</a>).',
      ],
    },
    {
      id: 'transferencias',
      titulo: 'Transferências Internacionais de Dados',
      indice: 'Transferências internacionais',
      blocos: [
        'A Galerias Impacto poderá, no âmbito das finalidades descritas, transferir os dados do utilizador para fora do território do Espaço Económico Europeu (EEE). Nestes casos, cumprirá rigorosamente as disposições legais aplicáveis, nomeadamente quanto à determinação da adequabilidade do(s) país(es) de destino no que respeita à proteção de dados pessoais e aos requisitos aplicáveis a tais transferências.',
      ],
    },
    {
      id: 'obrigatorios',
      titulo: 'Carácter obrigatório dos Dados Solicitados',
      indice: 'Dados obrigatórios',
      blocos: [
        'Os dados dos formulários que estejam identificados com um asterisco (*) são de preenchimento obrigatório para cumprir a finalidade estabelecida. Como tal, se o utilizador não facultar os mesmos, a Galerias Impacto não poderá atender ao pedido deste.',
      ],
    },
    {
      id: 'protecao',
      titulo: 'Medidas de proteção dos Dados Pessoais',
      indice: 'Medidas de proteção',
      blocos: ['A Galerias Impacto aplica diversas medidas técnicas e organizativas adequadas para proteger os dados pessoais dos utilizadores.'],
    },
    {
      id: 'cookies',
      titulo: 'Uso de cookies',
      indice: 'Cookies',
      blocos: ['A Política de Cookies encontra-se disponível no website: ver <a href="/cookies">Política de Cookies</a>.'],
    },
    {
      id: 'alteracoes',
      titulo: 'Alterações à Política de Privacidade',
      indice: 'Alterações',
      blocos: [
        'Ocasionalmente, a Galerias Impacto atualizará esta Política de Privacidade. Solicitamos-lhe que reveja periodicamente este documento para se manter atualizado.',
      ],
    },
  ],
};

export const cookies: PaginaLegal = {
  href: '/cookies',
  titulo: 'Política de Cookies',
  descricao: 'Que cookies e armazenamento usa o site da Galerias Impacto e como os pode gerir.',
  atualizacao: ATUALIZACAO,
  seccoes: [
    {
      id: 'o-que-sao',
      titulo: 'O que são cookies',
      blocos: ['Cookies são pequenos ficheiros que um site guarda no seu computador ou telemóvel para se lembrar de informações sobre a sua visita.'],
    },
    {
      id: 'que-usamos',
      titulo: 'Cookies que usamos',
      blocos: [
        'O site da Galerias Impacto só guarda cookies de publicidade se aceitar na barra de cookies. As estatísticas não usam cookies.',
        {
          tabela: {
            cabecalho: ['O quê', 'Para quê', 'Quando'],
            linhas: [
              ['Mapa do Google', 'Mostrar onde fica a loja', 'Só depois de carregar em "Mostrar mapa" ou de aceitar os cookies. O Google pode então guardar cookies próprios.'],
              ['Lista de orçamento (armazenamento local)', 'Lembrar os produtos que juntou ao orçamento', 'Quando carrega em "Adicionar ao orçamento". Fica só no seu navegador.'],
              ['Estatísticas (Plausible)', 'Contar visitas de forma anónima', 'Sem cookies e sem dados pessoais.'],
              ['Meta Pixel (Facebook e Instagram)', 'Medir os nossos anúncios e mostrá-los a quem já visitou o site', 'Só depois de carregar em "Aceitar". Guarda os cookies _fbp e fr durante até 3 meses.'],
            ],
          },
        },
      ],
    },
    {
      id: 'mapa',
      titulo: 'Mapa do Google',
      blocos: [
        'Nas páginas Contactos e Visite-nos, o mapa só aparece quando carrega em "Mostrar mapa" ou, se aceitou os cookies, logo ao abrir a página. A partir desse momento aplica-se a <a href="https://policies.google.com/privacy?hl=pt-PT" target="_blank" rel="noopener">política de privacidade da Google</a>.',
      ],
    },
    {
      id: 'lista',
      titulo: 'Lista de orçamento',
      blocos: [
        'Os produtos que junta à lista ficam guardados no seu navegador para não se perderem quando muda de página. Pode apagá-los a qualquer momento na página <a href="/orcamento">Orçamento</a> ou limpando os dados do navegador.',
      ],
    },
    {
      id: 'estatisticas',
      titulo: 'Estatísticas',
      blocos: [
        'Usamos a Plausible Analytics para saber quantas pessoas visitam o site e que páginas veem. Não usa cookies, não identifica visitantes e os dados ficam na União Europeia.',
      ],
    },
    {
      id: 'publicidade',
      titulo: 'Publicidade (Meta)',
      blocos: [
        'Se aceitar, o site avisa a Meta Platforms Ireland das páginas que vê e de quando nos envia um pedido ou carrega no WhatsApp ou num telefone, para medirmos os anúncios no Facebook e no Instagram. Não enviamos o seu nome, email ou telefone. Aplica-se a <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener">política de privacidade da Meta</a>.',
      ],
    },
    {
      id: 'gerir',
      titulo: 'Como gerir',
      blocos: [
        'Pode bloquear ou apagar cookies nas definições do seu navegador. O site continua a funcionar; só o mapa deixa de aparecer.',
        'Pode mudar a sua escolha em qualquer momento em "Preferências de cookies", no fundo de qualquer página.',
      ],
    },
  ],
};

export const termos: PaginaLegal = {
  href: '/termos',
  titulo: 'Termos e Condições',
  descricao: 'Termos e condições de utilização do site da Galerias Impacto, loja de móveis em Corroios, Seixal.',
  atualizacao: ATUALIZACAO,
  seccoes: [
    {
      id: 'quem-somos',
      titulo: 'Quem somos',
      blocos: [
        `Este site pertence à Galerias Impacto ${POR_CONFIRMAR('nome legal')}, NIPC ${POR_CONFIRMAR('número')}, com sede na ${morada}. Email: ${email} · Telefone: <a href="tel:${fixo.tel}">${fixo.numero}</a> ${fixo.aviso.toLowerCase()}.`,
      ],
    },
    {
      id: 'site',
      titulo: 'Sobre este site',
      blocos: [
        'Este site serve para conhecer os nossos produtos e serviços e para nos pedir orçamentos, marcar visitas e contactar-nos. Não é possível comprar nem pagar no site: todas as vendas são feitas na loja, com orçamento.',
      ],
    },
    {
      id: 'precos',
      titulo: 'Preços e orçamentos',
      blocos: [
        'Os preços são sob consulta, porque dependem das medidas, cores e acabamentos de cada móvel. Os orçamentos são gratuitos e sem compromisso. Um pedido de orçamento feito no site não é uma encomenda.',
      ],
    },
    {
      id: 'fotografias',
      titulo: 'Fotografias e cores',
      blocos: [
        'As fotografias são ilustrativas. As cores e os acabamentos podem variar um pouco em relação ao que vê no ecrã. Recomendamos que veja as amostras na loja.',
      ],
    },
    {
      id: 'propriedade',
      titulo: 'Propriedade intelectual',
      blocos: ['Os textos, fotografias e logótipos deste site pertencem à Galerias Impacto ou aos seus fornecedores e não podem ser copiados sem autorização.'],
    },
    {
      id: 'reclamacoes',
      titulo: 'Livro de Reclamações',
      blocos: [
        'Pode apresentar uma reclamação no Livro de Reclamações na loja ou no <a href="https://www.livroreclamacoes.pt/Inicio/" target="_blank" rel="noopener">Livro de Reclamações Eletrónico</a>.',
      ],
    },
    {
      id: 'litigios',
      titulo: 'Resolução alternativa de litígios',
      blocos: [
        `Em caso de litígio de consumo, pode recorrer a uma entidade de resolução alternativa de litígios: ${POR_CONFIRMAR('entidade')}. Mais informação no <a href="https://www.consumidor.gov.pt" target="_blank" rel="noopener">Portal do Consumidor</a>.`,
      ],
    },
    {
      id: 'lei',
      titulo: 'Lei aplicável',
      blocos: ['Estes termos regem-se pela lei portuguesa.'],
    },
  ],
};

export const paginasLegais = [termos, privacidade, cookies];
