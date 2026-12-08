// Configuração do site. Todo mês, troque só o bloco "cupom".
window.SITE_CONFIG = {
  cupom: {
    codigo: "DEZEMBRO2026",
    mes: "dezembro",
    // Fim da validade (horário de Brasília). Usado na contagem regressiva.
    validoAte: "2026-12-31T23:59:59-03:00",
  },

  perfilUdemy: "https://www.udemy.com/user/rodrigomacedo5/",

  arquivosDeCursos: {
    top: "cursos_udemy_top15.json",
    outros: "cursos_udemy_16_a_55.json",
  },

  // Temas usados nos filtros. Cada curso entra pelo seu "id" da Udemy.
  categorias: [
    {
      chave: "dev",
      nome: "Dev com IA",
      ids: [6930061, 7316685, 7305781, 7340503, 7349275, 6531167, 7165529, 6541035, 6575485],
    },
    {
      chave: "agentes",
      nome: "Agentes & LLMs",
      ids: [
        6783577, 6450637, 7227655, 7255323, 6586827, 7359895, 6557675, 6380351, 7309981, 7340511,
        7340509, 6465285, 6635533, 6434525, 7029815, 6528253, 6528341, 7350813, 6897871,
      ],
    },
    {
      chave: "automacao",
      nome: "Automação & No-code",
      ids: [6516883, 6814103, 6677569, 6718925, 6486511, 6897875, 6767235],
    },
    {
      chave: "python",
      nome: "Python & Dados",
      ids: [6369537, 6066227, 6700905, 4641184, 5389410, 6483045, 5245160, 6117511, 7434667],
    },
    {
      chave: "seguranca",
      nome: "Segurança",
      ids: [4805220, 7294657, 7035657, 7340507],
    },
    {
      chave: "negocios",
      nome: "Negócios & Carreira",
      ids: [6972121, 7080359, 6949949, 6972113, 7036993, 6964205, 7286857],
    },
  ],
};
