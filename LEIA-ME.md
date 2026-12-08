# Site da Academia Apollo

Site de uma página (HTML, CSS e JavaScript puros, sem build para editar conteúdo), pensado para
centralizar as informações da Apollo e levar o visitante ao WhatsApp. Para abrir no computador, rode
`npx serve .` na pasta (ou use a extensão Live Server do VS Code). Abrir o `index.html` com duplo clique também funciona.

## Como publicar
1. **Vercel ou Netlify** (grátis): envie a pasta inteira ou conecte ao GitHub. É um site estático, sem build:
   na Vercel, deixe o *Framework Preset* como **Other** e **não preencha** Build Command nem Output Directory
   (o `vercel.json` já diz isso). O comando `npm run build:3d` só serve para quem for alterar os objetos 3D.
2. Aponte o domínio da Apollo para lá.
3. Depois de ter o endereço final, troque o domínio em **quatro** lugares:
   `url` em `js/dados.js`, `canonical` e `og:url`/`og:image` em `index.html`, `robots.txt` e `sitemap.xml`.
   (O `js/dados.js` já corrige canonical e Open Graph em tempo de execução, mas deixe o HTML certo também.)

## Como editar o conteúdo
**Tudo fica em `js/dados.js`.** Menu, rodapé, mapa, botões de WhatsApp, FAQ e os dados para o Google
(JSON-LD) leem desse arquivo. Mudou ali, mudou no site inteiro. Campos vazios fazem o bloco sumir ou
mostrar "chame no WhatsApp"; nada é inventado.

| Quero... | Onde mexer |
|---|---|
| Mudar WhatsApp, endereço, nota do Google | `whatsapp`, `endereco`, `google` |
| Avisar sobre feriado | `aviso: "texto"` (faixa clara no topo; vazio = some) |
| Horário de funcionamento (liga o "Aberto agora") | `funcionamento` |
| Horários das aulas | `modalidades[].aulas` |
| Mostrar planos e valores | `planos.mostrar: true` e preencher `planos.lista` |
| TotalPass / Wellhub | `convenios.totalPass` / `convenios.wellhub` |
| Professores | `professores` (sem dados, a seção some) |
| Avaliações reais do Google | `avaliacoes` (cole nome, texto e estrelas) |
| Aula experimental / avaliação física | `primeiraVez` |
| Aplicativo do aluno | `aplicativo.mostrar` e `aplicativo.texto` |
| Trocar as fotos | `fotos.hero`, `fotos.planos`, `modalidades[].foto`, `estrutura[].foto` (ver `img/LEIA-ME-imagens.txt`). Com todas reais, `fotosIlustrativas: false` |

Em `exemplos/dados-preenchido.js` há um exemplo com tudo ligado (valores fictícios) para ver como fica.

## Confirmar com a academia antes de publicar
Os itens abaixo estão com o dado que veio do Instagram ou desligados:

- [ ] Endereço: o site usa "Av. dos Corretores de Imóveis, 372" (como no TotalPass e no Wellhub); o Instagram escreve "Av. do Corretor de Imóveis". O CEP foi omitido de propósito.
- [ ] WhatsApp (13) 99736-1789 (é o do link do Instagram) e se há telefone fixo.
- [ ] Horário de funcionamento: segunda a sexta 6h às 23h, sábado 6h às 14h, domingo fechado (vem da página do TotalPass; confirme se ainda vale).
- [ ] Horários das aulas (hoje: "peça no WhatsApp").
- [ ] Modalidades oferecidas (hoje: musculação, funcional e pilates, as dos destaques do Instagram) e os textos de cada uma.
- [ ] Se pode divulgar planos e valores (`planos.mostrar` está **desligado**).
- [ ] TotalPass está **ligado** (a Apollo tem página lá); Wellhub está **desligado** até confirmar.
- [ ] Aplicativo do aluno (**desligado**; o post de novidade no Instagram não dá detalhes).
- [ ] Textos da seção Estrutura (descrevem ambientes de forma genérica) e fotos reais da estrutura, dos equipamentos e dos professores.
- [ ] Logo sem o enfeite de Natal, salvo em `img/logo.png`.
- [ ] Link "escrever avaliação" do Google (hoje o botão abre a busca da Apollo no Google Maps).
- [ ] Domínio do site.

## Deixar tudo igual no Google e no Instagram
O site resolve a divergência dentro dele; falta alinhar o que está fora:

1. **Google Meu Negócio** (business.google.com): em Informações, confira nome, endereço, telefone, horários e modalidades.
   No campo "Site", coloque o endereço do site. Em "Mensagens/Agendamento", use o link do WhatsApp.
2. **Instagram**: Editar perfil, campo "Site/Links": troque `wa.me/5513997361789` pelo endereço do site (o WhatsApp fica no botão do site). Confira endereço e telefone no botão de contato.
3. Use os **mesmos** textos de endereço e telefone nos três lugares (copie de `js/dados.js`).
4. Peça aos alunos satisfeitos que avaliem no Google: o site mostra a nota e leva direto ao Google.
5. Depois de publicar, cadastre o site no **Google Search Console** e envie o `sitemap.xml`.

## O que tem por dentro
- **Animações de rolagem**: títulos em máscara (clip-path), cortinas nas imagens, textos em cascata, contadores, parallax no hero,
  painéis de modalidades que correm na horizontal (viram pilha vertical no celular), imagem fixa trocando na Estrutura,
  linha do tempo que se desenha e barra de progresso no topo (esta usa CSS `animation-timeline: scroll()` onde há suporte; JavaScript nos demais navegadores).
  Só `transform`, `opacity` e `clip-path`; 400 a 700 ms; respeita `prefers-reduced-motion`.
- **Qual treino é pra você?** (seção depois de Planos): 4 perguntas que sugerem uma modalidade e duas alternativas, com botão de WhatsApp. As regras ficam em `guiaPlano` no `js/dados.js` (provisórias: a equipe confirma antes de publicar).
- **Objetos 3D** (Three.js): anilhas e halter no hero (só em telas de computador, acima de 992 px) e anilhas na chamada final, halter, kettlebell e bola nas modalidades.
  Material fosco, sem brilho. Cada cena só liga quando aparece na tela. Em aparelhos **sem aceleração de GPU**
  o 3D espera a primeira rolagem ou toque, para não pesar; sem 3D, o desenho em traço ocupa o lugar.
  Para alterar as peças: edite `src3d/cena.js`, rode `npm install` e `npm run build` (gera `js/3d.js`).
- **SEO local**: title, description, Open Graph, `theme-color`, JSON-LD `ExerciseGym` com endereço, telefone, horários e
  `aggregateRating`, FAQPage (gerado das perguntas confirmadas), `sitemap.xml` e `robots.txt`. O JSON-LD é montado pelo JavaScript
  a partir de `js/dados.js`; o Google executa JavaScript e lê normalmente.
- **Acessibilidade**: link "Pular para o conteúdo", foco visível, contraste AA, rótulos nos controles, abas e carrossel por teclado.
- **Medição** (Lighthouse, perfil mobile, no ambiente de montagem): Desempenho 100, Acessibilidade 100, Boas práticas 100, SEO 100.
  Refaça em pagespeed.web.dev depois de publicar.

## Estrutura de arquivos
```
index.html          página
css/style.css       estilos
js/dados.js         TODO o conteúdo editável
js/app.js           monta a página, animações, 3D
js/3d.js            Three.js empacotado (gerado de src3d/cena.js)
fonts/              Barlow Condensed e Plus Jakarta Sans (hospedadas aqui)
img/                og.png e, depois, logo e fotos
exemplos/           dados de exemplo preenchidos
CREDITOS.md         créditos de imagens, fontes e código
```

## Revisão visual (07/12/2026)
- Visual original da Apollo (fundo escuro e blocos de laranja, azul e amarelo com cortes na diagonal), com as cores originais da logo. O laranja fica em botões e detalhes (a faixa é clara, musculação é clara e a chamada final é azul). Cores em `:root`, no `css/style.css`, e em `COR`, no `src3d/cena.js`.
- Fotos gratuitas do Unsplash, marcadas como "Foto ilustrativa". Não são da Apollo (ver `CREDITOS.md`).
- Objetos 3D apoiados num chão com sombra, com movimento próprio (topo, só no computador: anilhas rolam e o halter cai; musculação: repetição; funcional: swing; pilates: quique e aperto do anel; chamada final: anilha gira como moeda). Toque ou clique repete. Com "reduzir movimento" ligado no aparelho, ficam parados.
- Materiais: borracha com marcas de uso, cromo, ferro pintado e vinil. Imagens de reserva em `img/3d/` (usadas sem WebGL); se mudar `src3d/cena.js`, rode `npm run build:3d` e gere-as de novo.
- A medição do Lighthouse citada acima é da versão anterior, sem fotos: refaça depois de publicar.
