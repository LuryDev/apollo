/* ==========================================================================
   ACADEMIA APOLLO  |  TODO o conteúdo editável do site fica neste arquivo.
   Menu, rodapé, mapa, botões, JSON-LD (SEO) e FAQ leem daqui. Mudou aqui, mudou em tudo.

   Itens marcados com [CONFIRMAR] ainda precisam da confirmação da academia.
   Campo vazio ("" ou []) = o site esconde o bloco ou mostra "chame no WhatsApp".
   ========================================================================== */

const SITE = {
  nome: "Academia Apollo",
  frase: "A melhor academia da Baixada",          // editável
  url: "https://www.academiaapollo.com.br",        // [CONFIRMAR] endereço real do site (canonical, sitemap, Open Graph)
  logo: "",                                        // quando houver: "img/logo.png" (versão sem enfeite de Natal)
  instagram: "academiaapollo.oficial",

  whatsapp: {                                      // [CONFIRMAR] é o número do link do Instagram
    numero: "5513997361789",                       // só dígitos, com 55 + DDD
    exibir: "(13) 99736-1789",
    mensagem: "Olá! Vim pelo site da Apollo e quero saber mais."
  },
  telefoneFixo: { numero: "", exibir: "" },        // [CONFIRMAR] ex.: { numero: "551332000000", exibir: "(13) 3200-0000" }

  endereco: {                                      // TotalPass e Wellhub grafam "Av. dos Corretores de Imóveis"; o Instagram, "Av. do Corretor". Sem CEP, de propósito.
    linha: "Av. dos Corretores de Imóveis, 372",
    bairro: "Jardim Samambaia",
    cidade: "Praia Grande",
    uf: "SP"
  },

  google: {
    nota: 4.8,
    avaliacoes: 93,
    linkAvaliar: ""                                // [CONFIRMAR] link "Escrever avaliação" do Google. Vazio = busca da Apollo no Google Maps.
  },

  // Faixa de aviso no topo (feriados, mudança de horário). Vazio = faixa escondida.
  // Exemplo: "Feriado de 25/12: a Apollo abre das 8h às 12h."
  aviso: "",

  // Fotos grandes (ver CREDITOS.md). Vazio = o site usa as ilustrações em linha.
  // ATENÇÃO: as fotos atuais são de banco gratuito (Unsplash). O site as marca como "Foto ilustrativa".
  // Depois de trocar TODAS por fotos reais da Apollo, mude fotosIlustrativas para false e limpe creditosFotos.
  fotosIlustrativas: true,
  fotos: {
    hero: "img/hero.webp",
    planos: "img/planos.webp"
  },

  // Horário de funcionamento (fonte: página da Apollo no TotalPass).
  // Formato: { abre: "06:00", fecha: "22:00" } | { fechado: true } | null (não informado)
  funcionamento: {
    dom: { fechado: true },
    seg: { abre: "06:00", fecha: "23:00" }, ter: { abre: "06:00", fecha: "23:00" }, qua: { abre: "06:00", fecha: "23:00" },
    qui: { abre: "06:00", fecha: "23:00" }, sex: { abre: "06:00", fecha: "23:00" },
    sab: { abre: "06:00", fecha: "14:00" }
  },

  // Modalidades. "aulas" = horários das aulas [CONFIRMAR]:
  //   { dias: ["seg","qua","sex"], hora: "07:00", nome: "Turma da manhã" }   (nome é opcional)
  modalidades: [
    {
      id: "musculacao", nome: "Musculação", cor: "papel", objeto: "halter", icone: "halter", foto: "img/musculacao.webp",
      descricao: "Aparelhos e pesos livres para ganhar força, massa e condicionamento no seu ritmo.",
      aulas: []
    },
    {
      id: "funcional", nome: "Funcional", cor: "azul", objeto: "kettlebell", icone: "kettlebell", foto: "img/funcional.webp",
      descricao: "Treino que trabalha o corpo inteiro em movimentos do dia a dia: força, resistência, coordenação e fôlego.",
      aulas: []
    },
    {
      id: "pilates", nome: "Pilates", cor: "amarelo", objeto: "bola", icone: "bola", foto: "img/pilates.webp",
      descricao: "Pilates com aparelhos, com foco em postura, flexibilidade e controle do movimento.",
      aulas: []
    }
  ],

  // Estrutura (galeria que troca a imagem ao rolar). Troque "foto" pelas fotos reais. [CONFIRMAR textos]
  estrutura: [
    { titulo: "Sala de musculação", texto: "Aparelhos e pesos livres para treinar força, massa e condicionamento.", icone: "halter", cor: "papel", foto: "img/sala-musculacao.webp" },
    { titulo: "Espaço funcional", texto: "Área aberta para treinos em circuito, com o peso do corpo e acessórios.", icone: "kettlebell", cor: "azul", foto: "img/espaco-funcional.webp" },
    { titulo: "Studio de pilates", texto: "Aparelhos de pilates em um ambiente reservado para as aulas.", icone: "bola", cor: "amarelo", foto: "img/studio-pilates.webp" },
    { titulo: "Recepção", texto: "Quem chega é recebido pela equipe da Apollo e tira as dúvidas antes de começar.", icone: "cronometro", cor: "papel", foto: "img/recepcao.webp" }
  ],

  // Planos e mensalidades. DESLIGADO até a academia autorizar.
  planos: {
    mostrar: false,
    lista: [
      // { nome: "Musculação", preco: "R$ 00,00", periodo: "por mês", itens: ["Acesso à sala de musculação", "..."] }
    ]
  },

  // TotalPass: a Apollo tem página de academia parceira lá, então está ligado. Wellhub: [CONFIRMAR].
  // Guia "Qual treino é pra você?": regras PROVISÓRIAS. Cada resposta soma pontos nas modalidades;
  // a de maior pontuação vira a sugestão, e as duas seguintes são alternativas. Confirmar com a equipe antes de publicar.
  guiaPlano: {
    perguntas: [
      { id: "vezes", pergunta: "Quantas vezes por semana você quer treinar?", opcoes: [
        { v: "2", t: "2 vezes" }, { v: "3", t: "3 vezes" }, { v: "4", t: "4 vezes" }, { v: "5", t: "5 vezes" } ] },
      { id: "objetivo", pergunta: "O que mais importa agora?", opcoes: [
        { v: "forca", t: "Ganhar força e massa" }, { v: "emagrecer_massa", t: "Emagrecer e ganhar massa" },
        { v: "disposicao", t: "Emagrecer e ganhar disposição" }, { v: "postura", t: "Melhorar postura e mobilidade" },
        { v: "zero", t: "Começar do zero" } ] },
      { id: "estilo", pergunta: "Prefere treinar sozinho, em grupo ou com acompanhamento?", opcoes: [
        { v: "sozinho", t: "Sozinho (musculação livre)" }, { v: "grupo", t: "Aulas em grupo" }, { v: "personal", t: "Com personal" } ] },
      { id: "experiencia", pergunta: "Como você está hoje?", opcoes: [
        { v: "iniciante", t: "Nunca treinei ou faz tempo" }, { v: "intermediario", t: "Treino há alguns meses" },
        { v: "avancado", t: "Treino há anos" } ] }
    ],
    modalidades: {
      musculacao:   { nome: "Musculação", texto: "Foco em força e ganho de massa, com treino orientado pela equipe no primeiro dia." },
      funcional:    { nome: "Funcional", texto: "Treino de corpo inteiro para condicionamento, disposição e gasto de energia." },
      pilates:      { nome: "Pilates", texto: "Trabalho de postura, mobilidade e controle do movimento, em qualquer ritmo." },
      experimental: { nome: "Conhecer a academia", texto: "Passar na Apollo, ver a estrutura e sentir o ritmo antes de decidir." },
      personal:     { nome: "Personal", texto: "Acompanhamento individual, com frequência e carga ajustadas a você." }
    },
    pontos: {
      objetivo: {
        forca:           { musculacao: 3, personal: 1 },
        emagrecer_massa: { musculacao: 3, funcional: 2 },
        disposicao:      { funcional: 3, musculacao: 2 },
        postura:         { pilates: 3, funcional: 1 },
        zero:            { experimental: 3, funcional: 1, pilates: 1 }
      },
      estilo: {
        sozinho:  { musculacao: 2 },
        grupo:    { funcional: 2, pilates: 1 },
        personal: { personal: 3 }
      },
      experiencia: {
        iniciante:     { experimental: 2, pilates: 1 },
        intermediario: {},
        avancado:      { musculacao: 1 }
      },
      vezes: {
        "2": { pilates: 1, experimental: 1 },
        "3": {},
        "4": { musculacao: 1, funcional: 1 },
        "5": { musculacao: 1, funcional: 1 }
      }
    }
  },

  convenios: { totalPass: true, wellhub: false },

  // Aplicativo do aluno (há um post de novidade no Instagram). Só ligue depois de confirmar.
  aplicativo: { mostrar: false, titulo: "Aplicativo da Apollo", texto: "" },

  // Professores. Sem dados, a seção some. Não invente nomes.
  // { nome: "Nome", especialidade: "Musculação", foto: "img/prof-nome.webp" }
  professores: [],

  // "Primeira vez na Apollo": passos extras (só aparecem se ligados e confirmados).
  primeiraVez: { aulaExperimental: false, avaliacaoFisica: false },

  // Créditos de fotos de banco de imagem (aparece no rodapé). Ex.: "Fotos: Unsplash e Pexels." Vazio = não aparece.
  creditosFotos: "Fotos ilustrativas: Unsplash.",

  // Avaliações reais, coladas do Google pelo dono. Vazio = o carrossel não aparece.
  // { nome: "Nome do aluno", texto: "Texto da avaliação", estrelas: 5, quando: "há 2 meses" }
  avaliacoes: [],

  // Perguntas frequentes. Só respostas confirmadas. Marcação FAQPage gerada automaticamente.
  // Tokens: {endereco} {whatsapp} {modalidades}
  // "tipo" especial: "planos" (resposta muda com o interruptor), "feriado" (usa o aviso; some sem aviso), "convenios" (só se ligados)
  faq: [
    { p: "Onde fica a Academia Apollo?", r: "A Apollo fica na {endereco}. Na seção Onde estamos há o mapa e o botão Como chegar." },
    { p: "Quais modalidades a Apollo oferece?", r: "{modalidades}." },
    { p: "Como começo na Apollo?", r: "Chame a Apollo no WhatsApp, {whatsapp}, conte o que você procura e combine sua visita. A seção Primeira vez na Apollo mostra o caminho." },
    { p: "Quanto custa a mensalidade?", tipo: "planos" },
    { p: "A Apollo abre no feriado?", tipo: "feriado" },
    { p: "A Apollo aceita TotalPass ou Wellhub?", tipo: "convenios" }
  ]
};
