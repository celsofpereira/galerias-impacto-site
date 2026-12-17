/*
 * Dados da loja — copy do site atual com as revisões aprovadas (D-012),
 * espelho da spec §7.3. Não reescrever noutros ficheiros: importar daqui.
 * O horário edita-se no painel /admin (D-057): vem de src/conteudo/textos.json.
 */
import textos from '../conteudo/textos.json';

export interface Telefone {
  numero: string;
  /** Formato para links tel: */
  tel: string;
  departamentos: string[];
  /** Aviso legal obrigatório junto ao número. */
  aviso: string;
}

const FIXA = '(Custo de chamada para rede fixa nacional)';
const MOVEL = '(Custo de chamada para rede móvel nacional)';
const DESTINO_MAPA = 'Galerias Impacto, Rua Cidade de Lourenço Marques 9, 2855-134 Corroios, Seixal';

export const loja = {
  nome: 'Galerias Impacto',
  // nº e 9 com espaço que não parte, para não ficarem em linhas diferentes
  morada: ['Rua Cidade Lourenço Marques, nº\u00a09', 'Quinta de São Nicolau', '2855-134 Corroios, Seixal'],
  // Coordenadas do marcador da ficha do Google (as do site atual, 38.642084, -9.158079, ficavam ~45 m ao lado).
  gps: { lat: 38.641995, lng: -9.158027, texto: 'GPS: 38.641995, -9.158027' },
  referencia: 'junto à pastelaria Santa Isabel e parque infantil',
  situacao: 'Estamos situados na Quinta de São Nicolau, em Corroios, junto à pastelaria Santa Isabel e parque infantil',
  horario: {
    titulo: 'Horário de funcionamento',
    linhas: textos.horario.linhas,
    notaOrcamentos: textos.horario.notaOrcamentos,
    // Para o Google (dados estruturados, D-067). O horário do painel é texto livre: se a loja o mudar,
    // a LT muda também este. Julho e agosto (sábado até às 13h) ficam para a ficha do Google.
    estruturado: [{ dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], periodos: [['09:00', '13:00'], ['15:00', '19:00']] }],
  },
  telefones: [
    { numero: '212 588 975', tel: '+351212588975', departamentos: ['Geral'], aviso: FIXA }, // D-082 (era "Assistente de direção")
    { numero: '929 143 784', tel: '+351929143784', departamentos: ['Coordenação da loja e equipas de distribuição'], aviso: MOVEL },
    { numero: '917 041 180', tel: '+351917041180', departamentos: ['Roupeiros por medida', 'Colchões e bases de descanso', 'Mobiliário em geral'], aviso: MOVEL },
    { numero: '913 887 539', tel: '+351913887539', departamentos: ['Cozinhas, portas e chão'], aviso: MOVEL },
  ] satisfies Telefone[],
  whatsapp: { numero: '+351 912 470 416', href: 'https://wa.me/351912470416' },
  email: 'galeriasimpacto1@gmail.com',
  redes: [
    { rotulo: 'Instagram', href: 'https://www.instagram.com/galeriasimpacto/', icone: 'instagram' },
    { rotulo: 'Facebook', href: 'https://www.facebook.com/galeriasimpactoo', icone: 'facebook' }, // D-082
  ],
  // Mapas pela morada + nome da loja (não pelas coordenadas GPS do site atual, que caem
  // ~45 m ao lado, na Praceta Cidade do Lobito). No site escreve-se "Rua Cidade Lourenço Marques" (D-082);
  // o destino do mapa usa "de", como o Google.
  // Ficha oficial da loja no Google (link enviado pelo Celso, P-34); o cid é o da ficha.
  fichaGoogle: 'https://maps.google.com/?cid=17077925761342185118',
  comoChegar: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(DESTINO_MAPA)}`,
  mapaEmbed: `https://www.google.com/maps?q=${encodeURIComponent(DESTINO_MAPA)}&z=17&output=embed`,
} as const;

/** Faixa de serviços (ícones do site atual). */
/** Telefone do departamento certo para cada categoria (cozinhas, portas e chão → 913; resto → 917). */
export const telefoneDaCategoria = (categoria: string) =>
  ['cozinhas-por-medida', 'portas-e-chao'].includes(categoria) ? loja.telefones[3] : loja.telefones[2];

export const servicos = [
  'Orçamentos gratuitos',
  'Assistência técnica ao cliente',
  'Transporte em viaturas próprias',
  'Promoções vantajosas',
];
