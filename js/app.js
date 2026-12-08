/* ==========================================================================
   Academia Apollo | monta o site a partir de SITE (js/dados.js), anima a rolagem e liga os objetos 3D.
   Para mudar CONTEÚDO, edite js/dados.js. Este arquivo só precisa mexer se o comportamento mudar.
   ========================================================================== */
(() => {
  'use strict';
  const S = SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const selo = () => (SITE.fotosIlustrativas ? '<span class="selo-foto">Foto ilustrativa</span>' : '');
  const ico = (n, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const NOME_DIA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const ABR = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const SCHEMA_DIA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------- dados derivados ---------- */
  const E = S.endereco;
  const enderecoLinha = E.linha;
  const enderecoResto = `${E.bairro}, ${E.cidade}\u00a0-\u00a0${E.uf}`;
  const enderecoTxt = `${E.linha}, ${enderecoResto}`;
  const consultaMapa = encodeURIComponent(`${S.nome}, ${enderecoTxt}`);
  const zap = (msg) => `https://wa.me/${S.whatsapp.numero}?text=${encodeURIComponent(msg || S.whatsapp.mensagem)}`;
  const linkAvaliar = S.google.linkAvaliar || `https://www.google.com/maps/search/?api=1&query=${consultaMapa}`;
  const nota = (n) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const hora = (h) => { const [a, b] = String(h).split(':'); return `${parseInt(a, 10)}h${b && b !== '00' ? b : ''}`; };
  const diasTxt = (ds) => {
    const set = DIAS.filter((d) => ds.includes(d));
    if (set.length === 7) return 'Todos os dias';
    if (set.join() === 'seg,ter,qua,qui,sex') return 'Segunda a sexta';
    const n = set.map((d) => ABR[DIAS.indexOf(d)]);
    return n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n[n.length - 1].toLowerCase()}` : n[0];
  };

  function agoraSP() {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
    const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
    const mapa = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dia: mapa[p.weekday], min: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10) };
  }
  const paraMin = (h) => { const [a, b] = h.split(':'); return parseInt(a, 10) * 60 + parseInt(b || '0', 10); };

  /* ---------- preenchimento simples (data-*) ---------- */
  function preencher() {
    $$('[data-wa]').forEach((a) => { a.href = zap(a.dataset.msg); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-wa-txt]').forEach((e) => { e.textContent = S.whatsapp.exibir; });
    $$('[data-nome]').forEach((e) => { e.textContent = S.nome; });
    $$('[data-frase]').forEach((e) => { e.textContent = S.frase; });
    $$('[data-end-linha]').forEach((e) => { e.textContent = enderecoLinha; });
    $$('[data-end-resto]').forEach((e) => { e.textContent = enderecoResto; });
    $$('[data-bairro]').forEach((e) => { e.textContent = E.bairro; });
    $$('[data-cidade]').forEach((e) => { e.textContent = `${E.cidade}\u00a0-\u00a0${E.uf}`; });
    $$('[data-ig]').forEach((a) => { a.href = `https://www.instagram.com/${S.instagram}/`; });
    $$('[data-ig-txt]').forEach((e) => { e.textContent = `@${S.instagram}`; });
    $$('[data-ano]').forEach((e) => { e.textContent = new Date().getFullYear(); });
    $$('[data-rota]').forEach((a) => { a.href = `https://www.google.com/maps/dir/?api=1&destination=${consultaMapa}`; });
    $$('[data-avaliar]').forEach((a) => { a.href = linkAvaliar; });
    const mapa = $('[data-mapa]'); if (mapa) mapa.src = `https://www.google.com/maps?q=${consultaMapa}&output=embed&hl=pt-BR`;
    $$('[data-nota-txt]').forEach((e) => { e.textContent = nota(S.google.nota); });
    $$('[data-aval-txt]').forEach((e) => { e.textContent = `${S.google.avaliacoes} avaliações`; });

    const fixo = S.telefoneFixo || {};
    if (fixo.numero) {
      $$('[data-tel]').forEach((a) => { a.href = `tel:+${fixo.numero}`; a.textContent = fixo.exibir || fixo.numero; });
      $$('[data-tel-bloco],[data-tel-rodape]').forEach((e) => { e.hidden = false; });
    }

    $$('[data-marca]').forEach((a) => {
      a.innerHTML = S.logo
        ? `<img src="${esc(S.logo)}" alt="${esc(S.nome)}" height="44">`
        : `<span class="marca-a">Academia</span><span class="marca-b">APOLLO</span>`;
    });

    if (S.aviso) {
      const box = $('[data-aviso]'); $('[data-aviso-texto]', box).textContent = S.aviso; box.hidden = false;
      $('[data-aviso-fechar]', box).addEventListener('click', () => { box.hidden = true; });
    }
    const im = $('[data-hero-foto]');
    const fotoTopo = S.fotos && S.fotos.hero;
    if (!fotoTopo) im.hidden = true;
    else if (im.getAttribute('src') !== fotoTopo) im.src = fotoTopo;
    $('[data-selo-hero]').hidden = !(fotoTopo && S.fotosIlustrativas);
    if (S.creditosFotos) { const c = $('[data-creditos]'); c.textContent = S.creditosFotos; c.hidden = false; }

    // endereço do site para o Google (canonical e Open Graph)
    const base = S.url.replace(/\/$/, '');
    const canon = $('link[rel="canonical"]'); if (canon) canon.href = base + '/';
    const og = (p, v) => { const m = $(`meta[property="${p}"]`); if (m) m.content = v; };
    og('og:url', base + '/'); og('og:image', base + '/img/og.png');
  }

  /* ---------- aberto agora ---------- */
  function statusAberto() {
    const { dia, min } = agoraSP();
    const f = S.funcionamento;
    const temAlgum = DIAS.some((d) => f[d]);
    if (!temAlgum) return { titulo: 'Horários', sub: 'Consulte no WhatsApp', aberto: false, linha: 'Horários de funcionamento: consulte no WhatsApp.' };
    const hoje = f[DIAS[dia]];
    if (hoje && !hoje.fechado) {
      const a = paraMin(hoje.abre), b = paraMin(hoje.fecha);
      if (min >= a && min < b) return { titulo: 'Aberto agora', sub: `Fecha às ${hora(hoje.fecha)}`, aberto: true, linha: `Hoje: aberto das ${hora(hoje.abre)} às ${hora(hoje.fecha)}.` };
      if (min < a) return { titulo: 'Fechado agora', sub: `Abre hoje às ${hora(hoje.abre)}`, aberto: false, linha: `Hoje: aberto das ${hora(hoje.abre)} às ${hora(hoje.fecha)}.` };
    }
    for (let k = 1; k <= 7; k++) {
      const d = (dia + k) % 7, x = f[DIAS[d]];
      if (x && !x.fechado) {
        const quando = k === 1 ? 'amanhã' : NOME_DIA[d].replace('-feira', '').toLowerCase();
        return { titulo: 'Fechado agora', sub: `Abre ${quando} às ${hora(x.abre)}`, aberto: false, linha: hoje && hoje.fechado ? 'Hoje a Apollo está fechada.' : `Hoje: aberto das ${hora(hoje.abre)} às ${hora(hoje.fecha)}.` };
      }
    }
    return { titulo: 'Fechado agora', sub: 'Consulte no WhatsApp', aberto: false, linha: 'Horários de funcionamento: consulte no WhatsApp.' };
  }
  function pintarStatus() {
    const s = statusAberto();
    $$('[data-aberto-titulo]').forEach((e) => { e.textContent = s.titulo; });
    $$('[data-aberto-sub]').forEach((e) => { e.textContent = s.sub; });
    $$('[data-aberto-titulo]').forEach((e) => e.closest('li').classList.toggle('estado-aberto', s.aberto));
    $$('[data-onde-hor]').forEach((e) => { e.textContent = s.linha; });
  }

  /* ---------- ticker ---------- */
  function renderTicker() {
    const nomes = [...S.modalidades.map((m) => m.nome), S.frase];
    const sep = `<svg class="i" aria-hidden="true"><use href="#i-halter"/></svg>`;
    const grupo = Array.from({ length: 3 }, () => nomes.map((n) => `<span class="ticker-item">${esc(n)}</span>${sep}`).join('')).join('');
    const g = `<div class="ticker-grupo">${grupo}</div>`;
    $('[data-ticker]').innerHTML = g + g;
  }

  /* ---------- modalidades ---------- */
  const mods = S.modalidades;
  const modEl = $('[data-mod]');
  const modTrilho = $('[data-mod-trilho]');
  let hs = false;

  function aulasHtml(m) {
    if (!m.aulas || !m.aulas.length) return `<p class="painel-aulas vazio rv">Horários das aulas: peça no WhatsApp.</p>`;
    const itens = m.aulas.map((a) => `<li><span>${esc(diasTxt(a.dias))}${a.nome ? `, ${esc(a.nome)}` : ''}</span><time datetime="${esc(a.hora)}">${esc(hora(a.hora))}</time></li>`).join('');
    return `<ul class="painel-aulas rv" aria-label="Horários das aulas de ${esc(m.nome)}">${itens}</ul>`;
  }
  const cenaHtml = (obj) => `<div class="cena" data-cena="${esc(obj)}" aria-hidden="true"><img class="cena-fallback" src="img/3d/${esc(obj)}.webp" alt="" loading="lazy" decoding="async"><canvas></canvas></div>`;

  function renderModalidades() {
    modTrilho.innerHTML = mods.map((m, i) => `
      <article class="painel c-${esc(m.cor)}" id="mod-${esc(m.id)}" data-i="${i}">
        <div class="painel-txt">
          <h3 class="display painel-nome"><span class="mk">${esc(m.nome)}</span></h3>
          <p class="painel-desc rv">${esc(m.descricao)}</p>
          ${aulasHtml(m)}
          <a class="btn btn-wa rv" data-wa data-msg="Olá! Quero saber mais sobre ${esc(m.nome.toLowerCase())} na Apollo."><span>${ico('wa')}Falar sobre ${esc(m.nome.toLowerCase())}</span></a>
        </div>
        <div class="painel-vis${m.foto ? ' com-foto' : ''}">
          ${m.foto ? `<div class="moldura"><img class="foto" src="${esc(m.foto)}" alt="" loading="lazy" decoding="async">${selo()}${cenaHtml(m.objeto)}</div>` : cenaHtml(m.objeto)}
        </div>
      </article>`).join('');
    $('[data-mod-nav]').innerHTML = mods.map((m, i) => `<li><button type="button" data-ir="${i}" ${i === 0 ? 'aria-current="true"' : ''}>${esc(m.nome)}</button></li>`).join('');
    $('[data-mod-nav]').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-ir]'); if (!b) return;
      const i = +b.dataset.ir;
      if (hs) {
        const total = modEl.offsetHeight - innerHeight;
        scrollTo({ top: modEl.offsetTop + (total * i) / Math.max(1, mods.length - 1) + (i === 0 ? 0 : 2), behavior: reduz ? 'auto' : 'smooth' });
      } else {
        $(`.painel[data-i="${i}"]`, modTrilho).scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      }
    });
  }

  function configurarHS() {
    const quer = innerWidth >= 900 && innerHeight >= 520 && !reduz && mods.length > 1;
    if (quer !== hs) {
      hs = quer;
      modEl.classList.toggle('hs', hs);
      modEl.style.setProperty('--n', mods.length);
      if (!hs) { modTrilho.style.removeProperty('--tx'); delete modEl.dataset.tema; }
    }
  }
  function atualizarHS() {
    if (!hs) return;
    const r = modEl.getBoundingClientRect();
    const total = modEl.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    modTrilho.style.setProperty('--tx', `${-p * (mods.length - 1) * innerWidth}px`);
    const idx = Math.round(p * (mods.length - 1));
    modEl.dataset.tema = mods[idx].cor;
    $$('[data-ir]').forEach((b, i) => b.setAttribute('aria-current', i === idx ? 'true' : 'false'));
  }

  /* ---------- estrutura ---------- */
  const palco = $('[data-est-palco]');
  const blocos = $('[data-est-blocos]');
  function arte(e) {
    return e.foto ? `<img src="${esc(e.foto)}" alt="" loading="lazy" decoding="async">${selo()}` : ico(e.icone);
  }
  function renderEstrutura() {
    palco.innerHTML = S.estrutura.map((e, i) => `<div class="est-item c-${esc(e.cor)}" data-i="${i}"><div class="arte">${arte(e)}</div></div>`).join('');
    blocos.innerHTML = S.estrutura.map((e, i) => `
      <article class="est-bloco" data-i="${i}">
        <div class="est-bloco-vis c-${esc(e.cor)} cortina"><div class="arte">${arte(e)}</div></div>
        <h3 class="display"><span class="mk">${esc(e.titulo)}</span></h3>
        <p class="rv">${esc(e.texto)}</p>
      </article>`).join('');
    let ativo = -1;
    const marcar = (i) => {
      if (i === ativo) return; ativo = i;
      $$('.est-item', palco).forEach((el, k) => el.classList.toggle('on', k <= i));
      $$('.est-bloco', blocos).forEach((el, k) => el.classList.toggle('on', k === i));
    };
    marcar(0);
    const io = new IntersectionObserver((es) => { es.forEach((en) => { if (en.isIntersecting) marcar(+en.target.dataset.i); }); }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.est-bloco', blocos).forEach((b) => io.observe(b));
  }

  /* ---------- planos e convênios ---------- */
  function renderPlanos() {
    const corpo = $('[data-planos-corpo]');
    const P = S.planos;
    if (P.mostrar && P.lista && P.lista.length) {
      corpo.innerHTML = P.lista.map((p) => `
        <article class="plano">
          <h3>${esc(p.nome)}</h3>
          <ul>${(p.itens || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
          <p class="plano-preco">${esc(p.preco)}${p.periodo ? `<small>${esc(p.periodo)}</small>` : ''}</p>
        </article>`).join('') +
        `<div class="acoes" style="margin-top:2rem"><a class="btn btn-escuro" data-wa data-msg="Olá! Quero contratar um plano da Apollo."><span>${ico('wa')}Falar no WhatsApp</span></a></div>`;
    } else {
      corpo.innerHTML = `
        <div class="planos-vazio rv">
          <div class="planos-vazio-txt">
            <p class="gigante">Planos sob consulta</p>
            <p>Chame a Apollo no WhatsApp e receba os planos atualizados.</p>
            <a class="btn btn-escuro" data-wa data-msg="Olá! Quero receber os planos da Apollo."><span>${ico('wa')}Receber os planos no WhatsApp</span></a>
          </div>
          ${S.fotos.planos ? `<figure><img src="${esc(S.fotos.planos)}" alt="" loading="lazy" decoding="async">${selo()}</figure>` : ''}
        </div>`;
    }
    const c = S.convenios || {};
    const lista = [c.totalPass && 'TotalPass', c.wellhub && 'Wellhub'].filter(Boolean);
    const box = $('[data-convenios]');
    if (lista.length) {
      box.hidden = false;
      box.innerHTML = `<strong>Aceitamos:</strong>` + lista.map((n) => `<span class="selo"><span>${n}</span></span>`).join('');
    }
  }

  /* ---------- qual treino é pra você (guia de 4 perguntas) ---------- */
  function renderGuia() {
    const G = S.guiaPlano, caixa = $('[data-guia-caixa]');
    if (!G || !caixa) return;
    const resp = {};
    let atual = 0;
    const link = (k, freq) => {
      const nome = G.modalidades[k].nome.toLowerCase();
      const msg = `Olá! Vim pelo site da Apollo: ${freq ? freq + ', ' : ''}interesse em ${nome}. Podem me passar mais informações?`;
      return `https://wa.me/${S.whatsapp.numero}?text=${encodeURIComponent(msg)}`;
    };
    const ranking = () => {
      const pts = Object.fromEntries(Object.keys(G.modalidades).map((k) => [k, 0]));
      for (const id in resp) {
        const tab = G.pontos[id] && G.pontos[id][resp[id]];
        if (tab) for (const k in tab) pts[k] += tab[k];
      }
      const ordem = Object.keys(G.modalidades);
      return ordem.sort((a, b) => pts[b] - pts[a] || ordem.indexOf(a) - ordem.indexOf(b));
    };
    const resultado = () => {
      const [principal, ...alternativas] = ranking().slice(0, 3);
      const freq = resp.vezes ? `${resp.vezes}x por semana` : '';
      const m = G.modalidades[principal];
      caixa.innerHTML = `
        <div class="guia-res" aria-live="polite">
          <h3>Sugestão: ${esc(m.nome)}</h3>
          <p>${esc(m.texto)}${freq ? ` Frequência informada: ${esc(freq)}.` : ''}</p>
          <div><a class="btn btn-wa" href="${link(principal, freq)}" target="_blank" rel="noopener"><span>${ico('wa')}Quero ${esc(m.nome.toLowerCase())} · chamar no WhatsApp</span></a></div>
          ${alternativas.length ? `<p class="guia-alt-t">Também pode combinar com:</p>
            <div class="guia-alt">${alternativas.map((k) => `<a href="${link(k, freq)}" target="_blank" rel="noopener"><strong>${esc(G.modalidades[k].nome)}</strong><span>${esc(G.modalidades[k].texto)}</span></a>`).join('')}</div>` : ''}
          <p class="guia-aviso">${esc(G.aviso || 'Sugestão inicial. A avaliação com um professor define o plano de verdade.')}</p>
          <button type="button" class="guia-voltar" data-refazer>Refazer</button>
        </div>`;
    };
    let primeira = true;
    const aposDesenhar = () => {
      if (primeira) { primeira = false; return; }
      const alvo = $('.guia-pergunta', caixa) || $('.guia-res h3', caixa);
      if (alvo) { alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); }
    };
    const desenhar = () => { desenharBase(); aposDesenhar(); };
    const desenharBase = () => {
      if (atual >= G.perguntas.length) return resultado();
      const p = G.perguntas[atual];
      caixa.innerHTML = `
        <div class="guia-prog" aria-hidden="true">${G.perguntas.map((_, i) => `<span class="${i < atual ? 'ok' : ''}"></span>`).join('')}</div>
        <fieldset class="guia-passo">
          <legend class="guia-pergunta">${esc(p.pergunta)}</legend>
          <div class="guia-opcoes">${p.opcoes.map((o) => `<button type="button" data-v="${esc(o.v)}" aria-pressed="${resp[p.id] === o.v}">${esc(o.t)}</button>`).join('')}</div>
        </fieldset>
        ${atual > 0 ? '<button type="button" class="guia-voltar" data-voltar>← voltar</button>' : ''}`;
    };
    caixa.addEventListener('click', (ev) => {
      const v = ev.target.closest('[data-v]');
      if (v) { resp[G.perguntas[atual].id] = v.dataset.v; atual++; }
      else if (ev.target.closest('[data-voltar]')) { atual--; }
      else if (ev.target.closest('[data-refazer]')) { for (const k in resp) delete resp[k]; atual = 0; }
      else return;
      desenhar();
    });
    desenhar();
  }

  /* ---------- professores ---------- */
  function renderProfessores() {
    const L = S.professores || [];
    if (!L.length) return;
    $('[data-prof]').hidden = false;
    $('[data-prof-lista]').innerHTML = L.map((p) => `
      <li>
        <div class="prof-foto">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy" decoding="async">` : ico('pessoa')}</div>
        <h3>${esc(p.nome)}</h3>${p.especialidade ? `<p>${esc(p.especialidade)}</p>` : ''}
      </li>`).join('');
  }

  /* ---------- primeira vez ---------- */
  function renderPrimeiraVez() {
    const nomesMod = mods.map((m) => m.nome.toLowerCase());
    const lista = nomesMod.length > 1 ? `${nomesMod.slice(0, -1).join(', ')} ou ${nomesMod[nomesMod.length - 1]}` : nomesMod[0];
    const passos = [
      { t: 'Chegar', d: `A Apollo fica na ${enderecoLinha}, no ${E.bairro}. Prefere avisar antes? Chame no WhatsApp.` },
      { t: 'Conhecer', d: 'Veja a estrutura, os equipamentos e tire suas dúvidas com a equipe.' }
    ];
    if (S.primeiraVez.aulaExperimental) passos.push({ t: 'Aula experimental', d: 'Experimente uma aula antes de decidir.' });
    if (S.primeiraVez.avaliacaoFisica) passos.push({ t: 'Avaliação física', d: 'Faça a avaliação para começar sabendo de onde você parte.' });
    passos.push({ t: 'Escolher a modalidade', d: `${lista[0].toUpperCase() + lista.slice(1)}: a equipe ajuda você a ver o que combina com seu objetivo.` });
    passos.push({ t: 'Começar', d: 'Combine os detalhes com a equipe e comece a treinar.' });
    const ol = $('[data-linha]');
    ol.insertAdjacentHTML('beforeend', passos.map((p, i) => `
      <li class="passo"><span class="passo-n" aria-hidden="true"><span>${i + 1}</span></span>
        <h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></li>`).join(''));
    const A = S.aplicativo;
    if (A && A.mostrar && A.texto) {
      const f = $('[data-app]'); f.hidden = false;
      f.innerHTML = `<h3>${esc(A.titulo || 'Aplicativo')}</h3><p>${esc(A.texto)}</p>`;
    }
  }
  function atualizarLinha() {
    const ol = $('[data-linha]');
    const r = ol.getBoundingClientRect();
    const p = clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1);
    ol.style.setProperty('--lp', reduz ? 1 : p.toFixed(4));
    $$('.passo', ol).forEach((li) => {
      const y = li.getBoundingClientRect().top;
      li.classList.toggle('on', reduz || y < innerHeight * 0.62);
    });
  }

  /* ---------- horários ---------- */
  function renderHorarios() {
    const painel = $('[data-hor-painel]');
    const f = S.funcionamento;
    const temFunc = DIAS.some((d) => f[d]);
    const temAulas = mods.some((m) => m.aulas && m.aulas.length);
    if (!temFunc && !temAulas) {
      painel.innerHTML = `<div class="hor-vazio rv"><p>Os horários de funcionamento e das aulas são passados pelo WhatsApp, sempre atualizados.</p>
        <div><a class="btn" data-wa data-msg="Olá! Quero saber os horários da Apollo."><span>${ico('wa')}Pedir os horários</span></a></div></div>`;
      return;
    }
    const hoje = agoraSP().dia;
    let dia = hoje, filtro = 'todas';
    painel.innerHTML = `
      <div class="abas" role="tablist" aria-label="Dia da semana">${DIAS.map((d, i) => `<button class="aba" role="tab" type="button" data-d="${i}" id="aba-${d}" aria-selected="${i === hoje}"><span>${ABR[i]}${i === hoje ? '<small class="hoje">hoje</small>' : ''}</span></button>`).join('')}</div>
      ${temAulas ? `<div class="chips" role="group" aria-label="Modalidade"><button class="chip" type="button" data-f="todas" aria-pressed="true"><span>Todas</span></button>${mods.map((m) => `<button class="chip" type="button" data-f="${esc(m.id)}" aria-pressed="false"><span>${esc(m.nome)}</span></button>`).join('')}</div>` : ''}
      <div class="hor-dia" role="tabpanel" aria-live="polite" data-hor-dia></div>`;
    const alvo = $('[data-hor-dia]', painel);
    function pintar() {
      const x = f[DIAS[dia]];
      let func;
      if (!x) func = 'Horário de funcionamento: consulte no WhatsApp.';
      else if (x.fechado) func = 'Academia fechada neste dia.';
      else func = `Academia aberta das ${hora(x.abre)} às ${hora(x.fecha)}.`;
      let itens = [];
      mods.forEach((m) => (m.aulas || []).forEach((a) => {
        if (a.dias.includes(DIAS[dia]) && (filtro === 'todas' || filtro === m.id)) itens.push({ h: a.hora, mod: m.nome, nome: a.nome });
      }));
      itens.sort((a, b) => paraMin(a.h) - paraMin(b.h));
      let lista;
      if (itens.length) lista = `<ul class="hor-aulas">${itens.map((i) => `<li><time datetime="${esc(i.h)}">${esc(hora(i.h))}</time><span><b>${esc(i.mod)}</b>${i.nome ? `, ${esc(i.nome)}` : ''}</span></li>`).join('')}</ul>`;
      else if (!temAulas) lista = '';
      else {
        const m = mods.find((k) => k.id === filtro);
        const semHorarios = filtro !== 'todas' ? !(m.aulas && m.aulas.length) : false;
        lista = `<p class="hor-nota">${semHorarios ? `Horários de ${esc(m.nome.toLowerCase())}: peça no WhatsApp.` : 'Sem aulas neste dia.'}</p>`;
      }
      const semana = [1, 2, 3, 4, 5, 6, 0].map((k) => {
        const y = f[DIAS[k]];
        const t = !y ? 'Consulte' : y.fechado ? 'Fechado' : `${hora(y.abre)} às ${hora(y.fecha)}`;
        return `<li><span>${NOME_DIA[k]}</span><b>${t}</b></li>`;
      }).join('');
      alvo.innerHTML = `<div class="hor-hoje"><h3>${NOME_DIA[dia]}</h3><p class="hor-func">${func}</p>${lista}
        <a class="btn" href="${zap('Olá! Quero saber os horários das aulas da Apollo.')}" target="_blank" rel="noopener"><span>${ico('wa')}Perguntar os horários das aulas</span></a></div>
        <ul class="hor-semana" aria-label="Horário da semana">${semana}</ul>`;
    }
    painel.addEventListener('click', (ev) => {
      const a = ev.target.closest('.aba'), c = ev.target.closest('.chip');
      if (a) { dia = +a.dataset.d; $$('.aba', painel).forEach((b) => b.setAttribute('aria-selected', b === a)); pintar(); }
      if (c) { filtro = c.dataset.f; $$('.chip', painel).forEach((b) => b.setAttribute('aria-pressed', b === c)); pintar(); }
    });
    painel.addEventListener('keydown', (ev) => {
      const a = ev.target.closest('.aba'); if (!a || !['ArrowRight', 'ArrowLeft'].includes(ev.key)) return;
      const abas = $$('.aba', painel); const k = (abas.indexOf(a) + (ev.key === 'ArrowRight' ? 1 : 6)) % 7;
      abas[k].focus(); abas[k].click(); ev.preventDefault();
    });
    pintar();
  }

  /* ---------- avaliações ---------- */
  function estrelasHtml(valor) {
    return Array.from({ length: 5 }, (_, i) => {
      const cheio = clamp(valor - i, 0, 1);
      return `<span class="estrela"><svg class="i" aria-hidden="true"><use href="#i-estrela"/></svg><svg class="i cheia" style="--r:${((1 - cheio) * 100).toFixed(0)}%" aria-hidden="true"><use href="#i-estrela"/></svg></span>`;
    }).join('');
  }
  function renderAvaliacoes() {
    $('[data-estrelas]').innerHTML = estrelasHtml(S.google.nota);
    const A = S.avaliacoes || [];
    if (!A.length) return;
    $('[data-aval-lista]').hidden = false;
    $('[data-aval-vazio]').hidden = true;
    $('[data-aval-setas]').hidden = false;
    const car = $('[data-carrossel]');
    car.innerHTML = A.map((a) => `
      <article class="aval-card">
        <div class="estrelas" role="img" aria-label="${a.estrelas || 5} de 5 estrelas">${estrelasHtml(a.estrelas || 5)}</div>
        <p>${esc(a.texto)}</p>
        <footer>${esc(a.nome)}${a.quando ? `<span>${esc(a.quando)}</span>` : ''}</footer>
      </article>`).join('');
    $$('[data-seta]').forEach((b) => b.addEventListener('click', () => {
      const w = ($('.aval-card', car).offsetWidth + 16) * +b.dataset.seta;
      car.scrollBy({ left: w, behavior: reduz ? 'auto' : 'smooth' });
    }));
  }

  /* ---------- FAQ ---------- */
  function faqItens() {
    const nomesMod = mods.map((m) => m.nome.toLowerCase());
    const modTxt = nomesMod.length > 1 ? `${nomesMod.slice(0, -1).join(', ')} e ${nomesMod[nomesMod.length - 1]}` : nomesMod[0];
    const sub = (t) => String(t).replace('{endereco}', enderecoTxt).replace('{whatsapp}', S.whatsapp.exibir).replace('{modalidades}', modTxt[0].toUpperCase() + modTxt.slice(1));
    const out = [];
    (S.faq || []).forEach((q) => {
      if (q.tipo === 'planos') {
        out.push({ p: q.p, r: S.planos.mostrar && S.planos.lista.length ? 'Os planos e valores estão na seção Planos e mensalidades, nesta página.' : `Os planos são enviados pelo WhatsApp, ${S.whatsapp.exibir}. Chame a Apollo e peça a lista atualizada.` });
      } else if (q.tipo === 'feriado') {
        if (S.aviso) out.push({ p: q.p, r: S.aviso });
      } else if (q.tipo === 'convenios') {
        const c = S.convenios || {}; const l = [c.totalPass && 'TotalPass', c.wellhub && 'Wellhub'].filter(Boolean);
        if (l.length) out.push({ p: q.p, r: `Sim, a Apollo aceita ${l.join(' e ')}. Chame no WhatsApp para saber como usar.` });
      } else if (q.p && q.r) {
        out.push({ p: q.p, r: sub(q.r) });
      }
    });
    return out;
  }
  function renderFaq() {
    const it = faqItens();
    $('[data-faq]').innerHTML = it.map((q, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q.p)}</summary><div><p>${esc(q.r)}</p></div></details>`).join('');
    return it;
  }

  /* ---------- SEO: JSON-LD ---------- */
  function jsonLd(faq) {
    const base = S.url.replace(/\/$/, '');
    const hrs = [];
    DIAS.forEach((d, i) => { const x = S.funcionamento[d]; if (x && !x.fechado) hrs.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: SCHEMA_DIA[i], opens: x.abre, closes: x.fecha }); });
    const gym = {
      '@context': 'https://schema.org', '@type': ['ExerciseGym', 'HealthClub'],
      name: S.nome, slogan: S.frase, url: base + '/', image: base + '/img/og.png',
      telephone: '+' + S.whatsapp.numero,
      address: { '@type': 'PostalAddress', streetAddress: E.linha, addressLocality: E.cidade, addressRegion: E.uf, addressCountry: 'BR' },
      aggregateRating: { '@type': 'AggregateRating', ratingValue: String(S.google.nota), reviewCount: String(S.google.avaliacoes), bestRating: '5' },
      sameAs: [`https://www.instagram.com/${S.instagram}/`],
      description: `Academia em Praia Grande, no Jardim Samambaia: ${mods.map((m) => m.nome.toLowerCase()).join(', ')}.`,
      ...(hrs.length ? { openingHoursSpecification: hrs } : {})
    };
    const grafo = [gym];
    if (faq.length) grafo.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) });
    grafo.forEach((o) => { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(o); document.head.appendChild(s); });
  }

  /* ---------- entradas ao rolar (IntersectionObserver) ---------- */
  let ioRev;
  // Observa o PAI: elementos recortados por clip-path (estado inicial) não "aparecem" para o IntersectionObserver.
  const alvosReveal = new Map();
  function prepararReveal(raiz = document) {
    const grupos = new Map();
    $$('.mk, .rv', raiz).forEach((el) => {
      const k = el.parentElement;
      const n = grupos.get(k) || 0; grupos.set(k, n + 1);
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(n, 5));
    });
    $$('.mk, .rv, .cortina', raiz).forEach((el) => {
      if (el.classList.contains('in')) return;
      const pai = el.parentElement;
      if (!alvosReveal.has(pai)) { alvosReveal.set(pai, []); ioRev.observe(pai); }
      alvosReveal.get(pai).push(el);
    });
  }
  function iniciarReveal() {
    ioRev = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      (alvosReveal.get(en.target) || []).forEach((el) => el.classList.add('in'));
      alvosReveal.delete(en.target); ioRev.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    prepararReveal();
  }

  /* ---------- contadores ---------- */
  function iniciarContadores() {
    const els = $$('[data-conta]');
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, alvo = parseFloat(el.dataset.conta), casas = +el.dataset.casas || 0;
      const fmt = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
      if (reduz) { el.textContent = fmt(alvo); return; }
      const t0 = performance.now(), dur = 1100;
      (function passo(t) {
        const p = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(alvo * e);
        if (p < 1) requestAnimationFrame(passo);
      })(t0);
    }), { threshold: 0.4 });
    els.forEach((el) => {
      const alvo = parseFloat(el.dataset.conta);
      if (el.dataset.conta === '4.8') el.dataset.conta = String(S.google.nota);
      if (el.dataset.conta === '93') el.dataset.conta = String(S.google.avaliacoes);
      el.textContent = Number(el.dataset.conta).toLocaleString('pt-BR', { minimumFractionDigits: +el.dataset.casas || 0, maximumFractionDigits: +el.dataset.casas || 0 });
      if (!reduz) { el.textContent = (0).toLocaleString('pt-BR', { minimumFractionDigits: +el.dataset.casas || 0 }); io.observe(el); }
      void alvo;
    });
    const gig = $('.nota-gigante'); if (gig) gig.setAttribute('aria-label', `Nota ${nota(S.google.nota)} de 5 no Google`);
  }

  /* ---------- rolagem: parallax, barra, horizontal, linha, 3D ---------- */
  const cenas = [];
  let tick = false;
  function aoRolar() {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      tick = false;
      const sy = scrollY;
      if (!CSS.supports('animation-timeline', 'scroll()')) {
        const max = document.documentElement.scrollHeight - innerHeight;
        $('.progresso').style.setProperty('--p', max > 0 ? (sy / max).toFixed(4) : 0);
      }
      if (!reduz && sy < innerHeight * 1.4) $$('[data-px]').forEach((el) => el.style.setProperty('--py', `${(sy * parseFloat(el.dataset.px)).toFixed(1)}px`));
      atualizarHS();
      atualizarLinha();
      cenas.forEach((c) => {
        if (!c.visivel) return;
        const r = c.el.getBoundingClientRect();
        const cx = (r.left + r.width / 2) / innerWidth - 0.5, cy = (r.top + r.height / 2) / innerHeight - 0.5;
        c.inst.prog = cx * 1.1 - cy * 1.1;
        if (c.inst.estatico) c.inst.redesenharEstatico();
      });
    });
  }

  async function iniciar3D() {
    const alvos = $$('[data-cena]');
    if (!alvos.length) return;
    // script clássico (não módulo): funciona também abrindo o index.html direto do computador
    const m = await new Promise((ok) => {
      if (window.Apollo3D) return ok(window.Apollo3D);
      const t = document.createElement('script');
      t.src = 'js/3d.js'; t.onload = () => ok(window.Apollo3D); t.onerror = () => ok(null);
      document.head.appendChild(t);
    });
    if (!m) return;
    // a animação começa quando a peça aparece de fato, e repete se a pessoa sair e voltar a ela
    const fora = new WeakSet(alvos);
    const vista = reduz ? null : new IntersectionObserver((es) => es.forEach((en) => {
      const c = cenas.find((x) => x.el === en.target);
      if (!en.isIntersecting) fora.add(en.target);
      else if (c && en.intersectionRatio >= 0.35 && fora.has(en.target)) { fora.delete(en.target); c.inst.repetir(); }
    }), { threshold: [0, 0.35] });
    // cada cena só é criada quando chega perto da tela (poupa memória e bateria)
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      let c = cenas.find((x) => x.el === en.target);
      if (!c && en.isIntersecting) {
        const canvas = $('canvas', en.target);
        const inst = canvas && m.criar(canvas, en.target.dataset.cena, { estatico: reduz, aguardar: !reduz });
        if (!inst) { io.unobserve(en.target); return; }
        en.target.classList.add('tem-3d');
        c = { el: en.target, inst, visivel: false };
        cenas.push(c);
        if (vista) vista.observe(en.target);
        if (c.el.dataset.cena === 'hero' && !reduz && matchMedia('(pointer: fine)').matches) {
          $('.hero').addEventListener('pointermove', (ev) => {
            inst.ponteiro.x = (ev.clientX / innerWidth - 0.5) * 2;
            inst.ponteiro.y = (ev.clientY / innerHeight - 0.5) * 2;
          }, { passive: true });
        }
      }
      if (!c) return;
      c.visivel = en.isIntersecting; c.inst.ligar(en.isIntersecting);
      if (en.isIntersecting) aoRolar();
    }), { rootMargin: '160px' });
    alvos.forEach((el) => io.observe(el));
    if (reduz) return;
    // toque ou clique em cima da peça repete o movimento (no topo ela fica atrás do texto, por isso a conta pela posição)
    document.addEventListener('click', (ev) => {
      if (ev.target.closest('a, button, summary, input, label')) return;
      cenas.forEach((c) => {
        const r = c.el.getBoundingClientRect();
        if (c.visivel && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) c.inst.repetir();
      });
    });
  }

  /* ---------- menu mobile ---------- */
  function iniciarMenu() {
    const b = $('[data-burger]'), menu = $('#menu');
    const fechar = () => { menu.classList.remove('aberto'); b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', () => { const abre = !menu.classList.contains('aberto'); menu.classList.toggle('aberto', abre); b.setAttribute('aria-expanded', abre); });
    menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) fechar(); });
    addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fechar(); });
  }

  /* ---------- partida ---------- */
  preencher();
  renderTicker();
  renderModalidades();
  renderEstrutura();
  renderPlanos();
  renderGuia();
  renderProfessores();
  renderPrimeiraVez();
  renderHorarios();
  renderAvaliacoes();
  const faq = renderFaq();
  preencher(); // de novo: liga links dos blocos renderizados (data-wa, data-avaliar...)
  jsonLd(faq);
  pintarStatus();
  setInterval(pintarStatus, 60000);
  configurarHS();
  iniciarReveal();
  iniciarContadores();
  iniciarMenu();
  aoRolar();
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', () => { configurarHS(); aoRolar(); cenas.forEach((c) => c.inst.redimensionar()); }, { passive: true });
  // Objetos 3D: nunca atrasam o primeiro desenho. Com placa de vídeo, começam logo depois do carregamento.
  // Sem aceleração de GPU (renderização por software), esperam a primeira rolagem/toque para não pesar no aparelho.
  const glPorSoftware = () => {
    try {
      const c = document.createElement('canvas'); const gl = c.getContext('webgl');
      if (!gl) return true;
      const x = gl.getExtension('WEBGL_debug_renderer_info');
      const r = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '';
      const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return /swiftshader|llvmpipe|software|basic render/i.test(r);
    } catch (e) { return true; }
  };
  let iniciou3D = false;
  const eventos = ['scroll', 'pointerdown', 'pointermove', 'keydown', 'touchstart'];
  const partida3D = () => {
    if (iniciou3D) return; iniciou3D = true;
    eventos.forEach((e) => removeEventListener(e, partida3D));
    iniciar3D();
  };
  eventos.forEach((e) => addEventListener(e, partida3D, { passive: true }));
  const aposCarga = () => setTimeout(() => {
    if (iniciou3D) return;
    const ocioso = () => { if (!glPorSoftware()) partida3D(); };
    'requestIdleCallback' in window ? requestIdleCallback(ocioso, { timeout: 2000 }) : ocioso();
  }, 600);
  if (document.readyState === 'complete') aposCarga(); else addEventListener('load', aposCarga);
})();
