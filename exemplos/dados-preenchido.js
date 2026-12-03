/* EXEMPLO de como o site fica com dados preenchidos (valores FICTÍCIOS, só para teste/visualização).
   Para usar de verdade, copie só os trechos que quiser para js/dados.js, com os dados confirmados pela academia. */
const SITE = {
  nome: "Academia Apollo", frase: "A melhor academia da Baixada", url: "https://www.academiaapollo.com.br", logo: "", instagram: "academiaapollo.oficial",
  whatsapp: { numero: "5513997361789", exibir: "(13) 99736-1789", mensagem: "Olá! Vim pelo site da Apollo e quero saber mais." },
  telefoneFixo: { numero: "551332000000", exibir: "(13) 3200-0000" },
  endereco: { linha: "Av. do Corretor de Imóveis, 372", bairro: "Jardim Samambaia", cidade: "Praia Grande", uf: "SP" },
  google: { nota: 4.8, avaliacoes: 93, linkAvaliar: "" },
  aviso: "Feriado de 25/12: a Apollo abre das 8h às 12h.",
  fotos: { hero: "" },
  funcionamento: {
    dom: { abre: "08:00", fecha: "12:00" }, seg: { abre: "06:00", fecha: "22:00" }, ter: { abre: "06:00", fecha: "22:00" },
    qua: { abre: "06:00", fecha: "22:00" }, qui: { abre: "06:00", fecha: "22:00" }, sex: { abre: "06:00", fecha: "21:00" }, sab: { fechado: true }
  },
  modalidades: [
    { id: "musculacao", nome: "Musculação", cor: "laranja", objeto: "halter", icone: "halter", foto: "", descricao: "Aparelhos e pesos livres para ganhar força, massa e condicionamento no seu ritmo.", aulas: [] },
    { id: "funcional", nome: "Funcional", cor: "azul", objeto: "kettlebell", icone: "kettlebell", foto: "", descricao: "Treino que trabalha o corpo inteiro em movimentos do dia a dia: força, resistência, coordenação e fôlego.",
      aulas: [{ dias: ["seg", "qua", "sex"], hora: "07:00", nome: "Turma da manhã" }, { dias: ["ter", "qui"], hora: "18:30" }] },
    { id: "pilates", nome: "Pilates", cor: "amarelo", objeto: "bola", icone: "bola", foto: "", descricao: "Pilates com aparelhos, com foco em postura, flexibilidade e controle do movimento.",
      aulas: [{ dias: ["seg", "ter", "qua", "qui", "sex"], hora: "09:00" }, { dias: ["seg", "qua"], hora: "19:00", nome: "Noite" }] }
  ],
  estrutura: [
    { titulo: "Sala de musculação", texto: "Aparelhos e pesos livres para treinar força, massa e condicionamento.", icone: "halter", cor: "laranja", foto: "" },
    { titulo: "Espaço funcional", texto: "Área aberta para treinos em circuito, com o peso do corpo e acessórios.", icone: "kettlebell", cor: "azul", foto: "" },
    { titulo: "Studio de pilates", texto: "Aparelhos de pilates em um ambiente reservado para as aulas.", icone: "bola", cor: "amarelo", foto: "" },
    { titulo: "Recepção", texto: "Quem chega é recebido pela equipe da Apollo e tira as dúvidas antes de começar.", icone: "cronometro", cor: "papel", foto: "" }
  ],
  planos: { mostrar: true, lista: [
    { nome: "Musculação", preco: "R$ 00,00", periodo: "por mês", itens: ["Acesso à sala de musculação", "Todos os horários"] },
    { nome: "Musculação + funcional", preco: "R$ 00,00", periodo: "por mês", itens: ["Sala de musculação", "Aulas de funcional"] }
  ] },
  convenios: { totalPass: true, wellhub: true },
  aplicativo: { mostrar: true, titulo: "Aplicativo da Apollo", texto: "Texto de exemplo sobre o aplicativo do aluno." },
  professores: [ { nome: "Nome Exemplo", especialidade: "Musculação", foto: "" }, { nome: "Outro Nome", especialidade: "Pilates", foto: "" }, { nome: "Mais Um", especialidade: "Funcional", foto: "" } ],
  primeiraVez: { aulaExperimental: true, avaliacaoFisica: true },
  creditosFotos: "Fotos: Unsplash e Pexels.",
  avaliacoes: [
    { nome: "Aluno Exemplo 1", texto: "Texto de exemplo de uma avaliação colada do Google pelo dono do site.", estrelas: 5, quando: "há 2 meses" },
    { nome: "Aluno Exemplo 2", texto: "Outro texto de exemplo, um pouco mais longo, só para ver como o carrossel se comporta com mais de uma linha de conteúdo.", estrelas: 5, quando: "há 5 meses" },
    { nome: "Aluno Exemplo 3", texto: "Mais um exemplo.", estrelas: 4, quando: "há 1 ano" }
  ],
  faq: [
    { p: "Onde fica a Academia Apollo?", r: "A Apollo fica na {endereco}." },
    { p: "Quais modalidades a Apollo oferece?", r: "{modalidades}." },
    { p: "Como começo na Apollo?", r: "Chame a Apollo no WhatsApp, {whatsapp}." },
    { p: "Quanto custa a mensalidade?", tipo: "planos" },
    { p: "A Apollo abre no feriado?", tipo: "feriado" },
    { p: "A Apollo aceita TotalPass ou Wellhub?", tipo: "convenios" }
  ]
};
