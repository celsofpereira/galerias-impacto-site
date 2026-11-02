/*
 * Dados da loja — exatamente como na spec §7.3. Não reescrever noutros ficheiros:
 * importar daqui.
 */

export interface Telefone {
  numero: string;
  /** Formato para links tel: */
  tel: string;
  departamento: string;
  /** Aviso legal obrigatório junto ao número. */
  aviso: string;
}

const FIXA = 'Chamada para a rede fixa nacional';
const MOVEL = 'Chamada para a rede móvel nacional';

export const loja = {
  nome: 'Galerias Impacto',
  morada: {
    rua: 'Rua Cidade Lourenço Marques, nº 9',
    zona: 'Quinta de São Nicolau',
    codigoPostal: '2855-134',
    localidade: 'Corroios, Seixal',
    referencia: 'junto à Pastelaria Santa Isabel e ao parque infantil',
  },
  gps: { lat: 38.642084, lng: -9.158079 },
  horario: [
    'Segunda a sábado, 09h–13h e 15h–19h',
    'Domingos e feriados encerrado',
    'Julho e agosto: sábado encerra às 13h',
  ],
  notaOrcamentos: 'Orçamentos de roupeiros e cozinhas: chegue pelo menos 1h antes do fecho.',
  telefones: [
    { numero: '212 588 975', tel: '+351212588975', departamento: 'Geral', aviso: FIXA },
    { numero: '917 041 180', tel: '+351917041180', departamento: 'Roupeiros por medida, colchões, mobiliário em geral', aviso: MOVEL },
    { numero: '913 887 539', tel: '+351913887539', departamento: 'Cozinhas, portas e chão', aviso: MOVEL },
    { numero: '929 143 784', tel: '+351929143784', departamento: 'Coordenação da loja e entregas', aviso: MOVEL },
  ] satisfies Telefone[],
  whatsapp: { numero: '+351 912 470 416', href: 'https://wa.me/351912470416' },
  email: 'galeriasimpacto1@gmail.com',
  comoChegar: 'https://www.google.com/maps/dir/?api=1&destination=38.642084,-9.158079',
} as const;
