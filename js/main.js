/*
 * Comportamento de todas as páginas do portfólio:
 *   index.html  página principal   (dados em js/games.js)
 *   game.html   página do projeto  (dados em js/games.js)
 *   fun.html    Just for fun!      (dados em js/fun-data.js)
 */
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAGE = document.body.dataset.page;
  let stopQuest = () => {};

  // ---------- Idioma / Language ----------
  const UI = {
    pt: {
      htmlLang: "pt-BR",
      based: "baseada no Brasil.",
      hello: "Oi, eu sou",
      experience: "Experiência",
      games: "Projetos",
      projects: (n) => `${n} projeto${n === 1 ? "" : "s"}`,
      seeGames: "Projetos ↓",
      viewProject: "Ver projeto",
      contactTitle: "Qual experiência vamos criar?",
      photoOf: (n) => `Foto de ${n}`,
      back: "Sobre",
      studio: "Estúdio", year: "Ano", role: "Papel", team: "Time", platform: "Plataforma", tools: "Ferramentas",
      video: "Vídeo", playVideo: "Assistir ao vídeo",
      notFound: "Projeto não encontrado",
      notFoundText: "Esse projeto não existe ou foi removido.",
      at: "na", caseBy: "Case de game design de Fabi Barili.",
      easy: "Fácil demais", hard: "Difícil demais", flow: "Em flow",
      labLabel: "Curva de dificuldade. Arraste os pontos para manter o jogador em flow.",
      labPoint: (i) => `Desafio, ponto ${i} de 5`,
      coffee: "Pega um café e joga",
      subtitle: "Jogos que eu faço porque fazer jogos é divertido.",
      funGames: "Jogos", seeFunGames: "Jogos ↓", play: "Jogar", soon: "Em breve",
      footer: "feito com café, vinho & curiosidade",
      ticker: ["Protótipos", "Experimentos", "Ideias aleatórias", "Jogos para amigos", "Realizando sonhos"],
    },
    en: {
      htmlLang: "en",
      based: "based in Brazil.",
      hello: "Hi, I'm",
      experience: "Experience",
      games: "Projects",
      projects: (n) => `${n} project${n === 1 ? "" : "s"}`,
      seeGames: "Projects ↓",
      viewProject: "View project",
      contactTitle: "What experience will we create next?",
      photoOf: (n) => `Photo of ${n}`,
      back: "About",
      studio: "Studio", year: "Year", role: "Role", team: "Team", platform: "Platform", tools: "Tools",
      video: "Video", playVideo: "Play video",
      notFound: "Project not found",
      notFoundText: "This project doesn't exist or was removed.",
      at: "at", caseBy: "Game design case study by Fabi Barili.",
      easy: "Too easy", hard: "Too hard", flow: "In flow",
      labLabel: "Difficulty curve. Drag the points to keep the player in flow.",
      labPoint: (i) => `Challenge, point ${i} of 5`,
      coffee: "Grab a coffee & play",
      subtitle: "Games I make because making games is fun.",
      funGames: "Games", seeFunGames: "Games ↓", play: "Play", soon: "Coming soon",
      footer: "made with coffee, wine & curiosity",
      ticker: ["Prototypes", "Experiments", "Random ideas", "Games for friends", "Making dreams come true"],
    },
  };

  // O idioma escolhido vale só enquanto a pessoa navega nesta aba.
  const store = {
    get() { try { return sessionStorage.getItem("lang"); } catch { return null; } },
    set(v) { try { sessionStorage.setItem("lang", v); } catch {} },
  };
  try { localStorage.removeItem("lang"); } catch {}

  // Português desativado por enquanto na página principal e nos projetos:
  // eles ficam só em inglês. Troque para true para reativar (?lang=pt).
  // A Just for fun! tem os dois idiomas.
  const PT_ENABLED = PAGE === "fun";

  // Na Just for fun!, detecta se a pessoa está no Brasil pelo fuso horário do
  // aparelho (sem requisição externa) ou, sem fuso, pelo idioma do navegador.
  const BR_TIMEZONES = [
    "America/Sao_Paulo", "America/Rio_Branco", "America/Manaus", "America/Porto_Velho",
    "America/Boa_Vista", "America/Eirunepe", "America/Cuiaba", "America/Campo_Grande",
    "America/Belem", "America/Santarem", "America/Araguaina", "America/Fortaleza",
    "America/Recife", "America/Maceio", "America/Bahia", "America/Noronha", "Brazil/East",
    "Brazil/West", "Brazil/Acre", "Brazil/DeNoronha",
  ];
  function detectLang() {
    if (PAGE !== "fun") return "en";
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) return BR_TIMEZONES.includes(tz) ? "pt" : "en";
    } catch {}
    const langs = navigator.languages || [navigator.language || ""];
    return langs.some((l) => /^pt-br$/i.test(l)) ? "pt" : "en";
  }

  // Ordem: ?lang= na URL > escolha manual nesta aba > detecção automática.
  const urlLang = new URLSearchParams(location.search).get("lang");
  let lang = urlLang || store.get() || detectLang();
  if (!Object.hasOwn(UI, lang) || (!PT_ENABLED && lang === "pt")) lang = "en";
  if (urlLang && Object.hasOwn(UI, urlLang)) store.set(urlLang);

  // Texto traduzível: string simples ou { pt, en }
  const t = (v) =>
    v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.pt ?? v.en ?? "" : v ?? "";
  const ui = (k) => UI[lang][k];
  const esc = (s) =>
    String(t(s)).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);

  // ---------- SEO de cada página de projeto ----------
  // Título, descrição, canonical e Open Graph próprios para cada case.
  const SITE = "https://fabibarili.com";
  const headTag = (selector, create) => {
    let el = document.head.querySelector(selector);
    if (!el) { el = create(); document.head.appendChild(el); }
    return el;
  };
  const metaTag = (attr, key, value) => {
    headTag(`meta[${attr}="${key}"]`, () => {
      const m = document.createElement("meta");
      m.setAttribute(attr, key);
      return m;
    }).setAttribute("content", value);
  };
  function setPageMeta({ title, description, canonical, image, noindex }) {
    document.title = title;
    metaTag("property", "og:title", title);
    if (description) {
      metaTag("name", "description", description);
      metaTag("property", "og:description", description);
    }
    if (image) metaTag("property", "og:image", image);
    if (canonical) {
      headTag('link[rel="canonical"]', () => {
        const l = document.createElement("link");
        l.rel = "canonical";
        return l;
      }).href = canonical;
      metaTag("property", "og:url", canonical);
    }
    if (noindex) metaTag("name", "robots", "noindex, follow");
  }

  // ---------- Peças compartilhadas ----------
  const STORE_ICONS = {
    google: '<path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/>',
    apple: '<path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>',
  };
  const ARROW = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2L17 17M17 4V17H4"/></svg>';
  // Nos projetos, as plataformas (iOS, Android...) entram como mais uma tag, sem repetir as que já existem.
  const withPlatforms = (g) => {
    const tags = g.tags || [], has = new Set(tags.map((x) => String(t(x)).toLowerCase()));
    return tags.concat(String(g.platform || "").split(/[,·]/).map((x) => x.trim()).filter((x) => x && !has.has(x.toLowerCase())));
  };
  const tagList = (tags) => `<div class="tags">${(tags || []).map((x) => `<span>${esc(x)}</span>`).join("")}</div>`;
  const bullets = (items) => items && items.length ? `<ul class="li">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const marquee = (list) => list.concat(list, list, list).map((x) => `<i>${esc(x)}</i>`).join("");
  // As faixas têm textos de tamanhos diferentes: a duração do CSS vale para a faixa de palavras-chave
  // (MARQUEE_EM de meia-volta, em em) e as outras ganham duração proporcional, para andarem na mesma velocidade.
  const MARQUEE_EM = 323;
  const paceMarquees = () => $$(".strip div").forEach((d) => {
    d.style.animationDuration = "";
    const cs = getComputedStyle(d), em = d.scrollWidth / 2 / parseFloat(cs.fontSize);
    if (em) d.style.animationDuration = `${(parseFloat(cs.animationDuration) * em / MARQUEE_EM).toFixed(2)}s`;
  });

  // Título "Just for fun!" com a animação do quadrado (ver quest())
  const BULB = '<svg class="bulb" viewBox="0 0 40 48" aria-hidden="true"><path class="ray" d="M20 -8v-7M41 2l5-5M-1 2l-5-5M48 20h7M-8 20h-7"/><path class="gl" d="M14 33c0-6-7-8-7-17a13 13 0 0 1 26 0c0 9-7 11-7 17z"/><path d="M14 39h12M16 45h8"/></svg>';
  const funTitle = () =>
    `<strong aria-hidden="true">${[..."Just for fun!"].map((c) => (c === " " ? " " : `<span class="k">${c}</span>`)).join("")}</strong>${BULB.repeat(3)}<span class="hero-sq" aria-hidden="true"><i></i><i></i></span>`;

  // Cada jogo reduzido à sua mecânica principal (aparece sobre a capa ao passar o mouse).
  // A chave é o nome do arquivo de capa.
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const G={
   colorwood:rep(9,i=>{const x=34+(i%3)*46,y=36+(i/3|0)*28,k=[1,3,8].indexOf(i);return k<0?`<rect class="q" x="${x}" y="${y}" width="40" height="20" rx="3"/>`:`<rect class="cf go" style="--x:${34+k*46-x}px;--y:${64-y}px;animation-delay:${k*.12}s" x="${x}" y="${y}" width="40" height="20" rx="3"/>`}),
   'pet-shop-fever':`<circle class="q" cx="100" cy="75" r="40"/><path class="c arc" pathLength="100" stroke-dasharray="100" stroke-width="5" d="M100 35a40 40 0 1 1-.1 0"/><path d="M100 75V51M100 75l15 9"/>`,
   'dino-quest-2':`<path class="q" d="M20 30H180M20 120H180"/><path class="q go" style="--y:-12px" d="M20 48H180M20 64H180"/><path class="q go" style="--y:12px" d="M20 86H180M20 103H180"/><path class="c draw" pathLength="100" d="M100 76c3-3 8 0 7 5s-9 8-15 3-5-17 3-22 22-1 25 9-3 25-15 28-27-5-29-18 6-27 20-31"/>`,
   'music-tower':`<path class="q" d="M52 20V130M84 20V130M116 20V130M148 20V130"/>`+[[58,30],[90,74],[122,48]].map(([x,y],i)=>`<rect class="${i==1?'cf':'f'} fall" style="animation-delay:${-i*.5}s" x="${x}" y="${y}" width="20" height="32" rx="2"/>`).join('')+`<path d="M46 118H154"/>`,
   energy:[['M100 35A40 40 0 0 1 140 75',0],['M140 75A40 40 0 0 1 100 115',1],['M100 115A40 40 0 0 1 60 75',2],['M60 75A40 40 0 0 1 100 35',3]].map(([d,i])=>`<path class="c spin" style="animation-delay:${i*.15}s" stroke-width="5" d="${d}"/>`).join('')+`<path class="q" d="M60 35h80v80H60zM100 35v80M60 75h80"/>`,
   baneville:`<path class="q" d="M40 75h30M70 75q18 0 26-25h30M70 75q18 0 26 25h30M126 50h34M126 100h34"/><path class="c draw" pathLength="100" d="M40 75h30q18 0 26-25h64"/><circle class="f" cx="40" cy="75" r="5"/><circle class="f" cx="70" cy="75" r="4"/><circle class="f" cx="126" cy="100" r="4"/><circle class="cf" cx="160" cy="50" r="6"/>`,
   'neat-nexus':`<circle class="q" cx="100" cy="75" r="50"/><circle class="c pulse" cx="100" cy="75" r="30"/><rect class="cf" x="92" y="67" width="16" height="16" rx="2"/>`+[[150,42,-32,21],[46,60,36,10],[126,124,-17,-32]].map(([x,y,a,b],i)=>`<circle class="f go" style="--x:${a}px;--y:${b}px;animation-delay:${i*.3}s" cx="${x}" cy="${y}" r="5"/>`).join(''),
   gaiah:`<path class="q" d="M30 45L170 30M30 85L170 70M30 125L170 110M60 25L75 130M105 20L120 125M145 18L160 122"/><circle class="c pulse" cx="111" cy="77" r="22"/><path style="fill:#000" d="M111 78c-11-14-15-19-15-27a15 15 0 0 1 30 0c0 8-4 13-15 27z"/><circle class="cf" cx="111" cy="51" r="5"/>`,
   'city-crush':[[42,50],[64,72],[86,38],[108,86],[130,56]].map(([x,h],i)=>`<rect class="${i==3?'cf':''} crush" style="animation-delay:${i*.1}s" x="${x}" y="${122-h}" width="22" height="${h}"/>`).join('')+`<path d="M30 122H170"/>`,
   chess:`<path class="q" d="M60 35h80v80H60zM80 35v80M100 35v80M120 35v80M60 55h80M60 75h80M60 95h80"/><path class="c draw" pathLength="100" d="M90 105V65h20"/><circle class="f" cx="90" cy="105" r="5"/><circle class="cf" cx="110" cy="65" r="6"/>`,
   'tic-tac-toe':`<path class="q" d="M86 30V120M114 30V120M55 61H145M55 89H145"/><path d="M63 38l14 14m0-14L63 52M93 68l14 14m0-14L93 82M123 98l14 14m0-14l-14 14"/><circle cx="130" cy="45" r="8"/><circle cx="70" cy="105" r="8"/><path class="c draw" stroke-width="3" pathLength="100" d="M58 33L142 117"/>`};
  const glyph = (g) =>
    `<svg class="g" viewBox="0 0 200 150" aria-hidden="true">${G[String(g.cover || "").split("/").pop().replace(/\.\w+$/, "")] || ""}</svg>`;

  // ---------- Página principal ----------
  function renderHome() {
    document.title = "Fabi Barili - Game Designer";
    $("#who").innerHTML = `${esc(PROFILE.role)}<br>${esc(ui("based"))}`;
    $("#name").innerHTML = [...PROFILE.name].map((c, i) => `<span aria-hidden="true" style="animation-delay:${i * 0.035}s">${esc(c)}</span>`).join("");
    $("#name").setAttribute("aria-label", PROFILE.name);

    // O último parágrafo da bio é o texto grande do bloco preto; os outros ficam ao lado da foto.
    const bio = PROFILE.bio;
    $("#intro").innerHTML = t(bio[bio.length - 1]).split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ");
    $("#hello").textContent = `${ui("hello")} ${PROFILE.shortName || PROFILE.name}.`;
    $("#bio").innerHTML = bio.slice(0, -1).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#photo").src = PROFILE.photo;
    $("#photo").alt = ui("photoOf")(PROFILE.name);

    const links = () => PROFILE.links.map((l) => `<a class="ln on" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("");
    $("#acts").innerHTML = `<a class="ln on" href="#projetos">${esc(ui("seeGames"))}</a>${links()}<a class="pop" href="fun.html"><span class="b sq" aria-hidden="true"><i></i><i></i></span>Just for fun!</a>`;
    $("#keywords").innerHTML = marquee(KEYWORDS);

    $("#experience").innerHTML = EXPERIENCE.map((e, i) => `
      <li class="row">
        <h3><button type="button" aria-expanded="false" aria-controls="exp-${i}">
          <span class="per">${esc(e.period)}</span>
          <span class="r">${esc(e.role)} → ${esc(e.company)}</span>
          <span class="loc">${esc(e.location)}</span>
          <b aria-hidden="true"></b><span class="node" aria-hidden="true"></span>
        </button></h3>
        <div class="fold" id="exp-${i}"><div>${t(e.description) ? `<p>${esc(e.description)}</p>` : ""}${bullets(e.items)}</div></div>
      </li>`).join("");
    $$("#experience button").forEach((b) => (b.onclick = () =>
      b.setAttribute("aria-expanded", b.closest(".row").classList.toggle("open"))));

    $("#games-count").textContent = ui("projects")(GAMES.length);
    $("#games").innerHTML = GAMES.map((g) => {
      const img = g.cardCover ? g.cover : g.hero || g.cover;
      const pos = !g.cardCover && g.heroPosition ? ` style="object-position:${esc(g.heroPosition)}"` : "";
      return `
      <a class="card item" href="game.html?id=${encodeURIComponent(g.id)}">
        <span class="sep" aria-hidden="true"><span class="sq"><i></i><i></i></span></span>
        <div class="pic">${img ? `<img src="${esc(img)}"${pos} alt="" loading="lazy" />` : ""}<div class="over">${glyph(g)}</div></div>
        <div class="info">
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.tagline)}</p>
          <div class="meta"><span>${esc(g.studio || g.role)}</span></div>
          ${tagList(withPlatforms(g))}
          <span class="btn">${esc(ui("viewProject"))} <i aria-hidden="true">→</i></span>
        </div>
      </a>`;
    }).join("");

    $("#fun-title").innerHTML = funTitle();
    $("#fun-sub").textContent = ui("subtitle");
    $("#fun-cta").textContent = ui("coffee");
    $$("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));
    $("#email").href = `mailto:${PROFILE.email}`;
    $("#email").textContent = PROFILE.email;
    $("#contact-links").innerHTML = links();

    cards();
    lab();
    quest();
    if ("ResizeObserver" in window) new ResizeObserver(() => { measure(); onScroll(); }).observe($(".tl"));
  }

  // ---------- Página do projeto ----------
  function renderGame() {
    const el = $("#game");
    $("#back").textContent = ui("back");
    const g = GAMES.find((x) => x.id === new URLSearchParams(location.search).get("id"));

    if (!g) {
      setPageMeta({ title: `${ui("notFound")} - Fabi Barili`, noindex: true });
      el.innerHTML = `<div class="case-h pad not-found"><h1>${esc(ui("notFound"))}</h1><p>${esc(ui("notFoundText"))}</p></div>`;
      return;
    }

    const roleAt = [t(g.role), g.studio && `${ui("at")} ${t(g.studio)}`].filter(Boolean).join(" ");
    const banner = g.hero || g.cover;
    setPageMeta({
      title: `${t(g.title)} - Fabi Barili - Game Designer`,
      description: `${t(g.tagline)} ${roleAt ? `${roleAt}. ` : ""}${ui("caseBy")}`,
      canonical: `${SITE}/game.html?id=${encodeURIComponent(g.id)}`,
      image: `${SITE}/${banner || PROFILE.photo}`,
    });

    const facts = [["studio", g.studio], ["year", g.year], ["role", g.role], ["team", g.team], ["platform", g.platform], ["tools", g.tools]].filter(([, v]) => t(v));
    const links = (g.links || []).map((l) =>
      `<a href="${esc(l.url)}" target="_blank" rel="noopener">${STORE_ICONS[l.store] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${STORE_ICONS[l.store]}</svg>` : ""}${esc(l.label)} ↗\uFE0E</a>`);

    el.innerHTML = `
      <div class="case-h pad"><h1>${esc(g.title)}</h1><p>${esc(g.tagline)}</p></div>
      <div class="pad">
        ${banner ? `<img class="banner" src="${esc(banner)}" alt="${esc(g.title)}" />` : ""}
        <dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(ui(k))}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <div class="case-tags">${tagList(g.tags)}</div>
        ${links.length ? `<div class="outs">${links.join("")}</div>` : ""}
        ${(g.sections || []).map((s) => `<section class="sec"><h2>${esc(s.heading)}</h2><div>${t(s.body) ? `<p>${esc(s.body)}</p>` : ""}${bullets(s.items)}</div></section>`).join("")}
        ${g.video ? `<section class="sec"><h2>${esc(ui("video"))}</h2><div><div class="video"><button type="button" class="video-play" data-video="${esc(encodeURIComponent(g.video))}" aria-label="${esc(ui("playVideo"))}: ${esc(g.title)}"><img src="https://i.ytimg.com/vi/${encodeURIComponent(g.video)}/hqdefault.jpg" alt="" loading="lazy" /><span class="play-icon" aria-hidden="true"></span></button></div></div></section>` : ""}
      </div>`;

    // O banner nunca aparece maior do que os pixels dele permitem nesta tela.
    const img = $(".banner");
    if (img) {
      const fit = () => { img.style.maxWidth = `min(100%, ${Math.round(img.naturalWidth / Math.min(devicePixelRatio || 1, 1.5))}px)`; };
      if (img.complete && img.naturalWidth) fit(); else img.onload = fit;
    }
    // O vídeo toca na própria página
    const play = $(".video-play");
    if (play) play.onclick = () => {
      play.parentElement.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${play.dataset.video}?autoplay=1&rel=0&playsinline=1" title="${esc(play.getAttribute("aria-label"))}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    };
  }

  // ---------- Just for fun! ----------
  function renderFun() {
    $$("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    $("#quote").textContent = `“${t(FUN.quote)}”`;
    $("#quote").hidden = !t(FUN.quote);
    $("#intro").innerHTML = (FUN.intro || []).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#photos").innerHTML = (FUN.photos || []).slice(0, 3).map((p) =>
      `<img class="${p.cutout ? "cutout" : "photo"}" src="${esc(p.src)}" alt="${esc(p.alt || p.caption || "Fabi Barili")}"${p.position ? ` style="object-position:${esc(p.position)}"` : ""} />`).join("");
    $("#ticker").innerHTML = marquee(ui("ticker"));
    $("#games").innerHTML = (FUN.games || []).map((g) => {
      const soon = !!g.comingSoon;
      const external = /^https?:\/\//.test(g.url || "");
      const title = esc(g.title);
      return `
      <div class="card${soon ? " soon" : ""}"${soon ? ' aria-disabled="true"' : ""}>
        <div class="pic" style="background:${esc(g.color || "#000")}">${g.cover ? `<img src="${esc(g.cover)}" alt="" loading="lazy" />` : ""}</div>
        <div class="ttlrow"><h3 class="ttl"><span class="one">${title}</span></h3>
        ${soon ? `<span class="invite">${esc(ui("soon"))}</span>` : `<a class="invite" href="${esc(g.url || "#")}"${external ? ' target="_blank" rel="noopener"' : ""}>${esc(ui("play"))} →</a>`}</div>
        <div class="meta">${soon ? "" : `<span class="tag">${esc(g.tagline)}</span>`}</div>
        ${tagList(g.tags)}
      </div>`;
    }).join("");
    $("#fun-title").innerHTML = funTitle();
    cards();
    funSeps();
    stopQuest();
    stopQuest = quest();
  }

  // Linhas entre os jogos da Just for fun. O quadradinho rola por cada linha conforme a página rola,
  // como na página principal: rolando de volta, ele volta também (ver onScroll).
  function funSeps() {
    const box = $("#games");
    if (!box) return;
    const draw = () => {
      $$(".fsep", box).forEach((e) => e.remove());
      const B = box.getBoundingClientRect(), rows = [];
      $$(".card", box).forEach((c) => {
        const r = c.getBoundingClientRect(), row = rows.find((x) => Math.abs(x.top - r.top) < 2);
        if (row) { row.cards.push(r); row.bottom = Math.max(row.bottom, r.bottom); } else rows.push({ top: r.top, bottom: r.bottom, cards: [r] });
      });
      const add = (cls, css) => {
        const el = document.createElement("span");
        el.className = `fsep ${cls}`;
        el.setAttribute("aria-hidden", "true");
        el.style.cssText = css;
        el.innerHTML = '<b></b><span class="sq"><i></i><i></i></span>';
        box.append(el);
      };
      rows.forEach((row, i) => {
        if (i) add("h", `left:0;width:${B.width}px;top:${(rows[i - 1].bottom + row.top) / 2 - B.top}px`);
        row.cards.slice(1).forEach((c, j) =>
          add("v", `left:${(row.cards[j].right + c.left) / 2 - B.left}px;top:${row.top - B.top}px;height:${row.bottom - row.top}px`));
      });
      onScroll();
    };
    draw();
    if (!box.dataset.seps && "ResizeObserver" in window) {
      box.dataset.seps = "1";
      let w = 0, h = 0;
      new ResizeObserver(() => { if (box.offsetWidth !== w || box.offsetHeight !== h) { w = box.offsetWidth; h = box.offsetHeight; draw(); } }).observe(box);
    }
  }
  // ---------- Animações ----------
  // Com mouse, o card se anima ao passar por cima; no toque, ao cruzar o meio da tela.
  const touch = () => !matchMedia("(hover: hover)").matches;
  function cards() {
    $$(".card:not(.soon)").forEach((c) => {
      c.onpointerenter = () => { if (!touch()) c.classList.add("live"); };
      c.onpointerleave = () => { if (!touch()) c.classList.remove("live"); };
      c.onfocus = () => { if (c.matches(":focus-visible")) c.classList.add("live"); };
      c.onblur = () => c.classList.remove("live");
    });
  }

  // Ângulo do quadrado que rolou d pixels: vira um quarto de volta a cada lado percorrido.
  const roll = (d, side) => {
    const q = d / side, n = Math.floor(q), u = q - n;
    return 90 * (n + u * u * (3 - 2 * u));
  };

  // Navegadores novos ligam o quadrado à rolagem sozinhos, sem passar pelo script (ver @supports no CSS).
  // Aqui só medimos o caminho; nos outros navegadores, quem move é o onScroll.
  const NATIVE_SCROLL = !calm && !!window.CSS && CSS.supports("animation-timeline: view()");
  function measure() {
    const path = (el, len, side) => {
      el.style.setProperty("--path", `${len}px`);
      el.style.setProperty("--turn", `${Math.round(len / side) * 90}deg`);
    };
    $$(".sep").forEach((s) => path(s, s.offsetWidth - 26, 26));
    const tl = $(".tl");
    if (tl) path(tl, tl.offsetHeight, 26);
  }

  // Tudo aqui depende só da posição da página: rolando de volta, o quadrado volta também.
  function onScroll() {
    const vh = innerHeight, writes = [];
    const write = (fn) => writes.push(fn); // lê tudo primeiro e escreve depois, para não recalcular o layout a cada passo

    if (!NATIVE_SCROLL) $$(".sep").forEach((s) => {
      const sq = s.firstElementChild, side = sq.offsetWidth;
      const p = calm ? 0 : Math.max(0, Math.min(1, (vh * 0.95 - s.getBoundingClientRect().top) / (vh * 0.8)));
      if (sq.dataset.p === String(p) && sq.dataset.w === String(s.offsetWidth)) return; // já está no lugar
      const w = s.offsetWidth, x = p * (w - side);
      write(() => {
        sq.dataset.p = p;
        sq.dataset.w = w;
        sq.style.transform = `translateX(${x}px) rotate(${roll(x, side)}deg)`;
      });
    });
    // Linhas entre os jogos da Just for fun, no mesmo ritmo das linhas entre os projetos
    $$(".fsep").forEach((s) => {
      const sq = s.lastElementChild, side = sq.offsetWidth, v = s.classList.contains("v");
      const p = calm ? 0 : Math.max(0, Math.min(1, (vh * 0.95 - s.getBoundingClientRect().top) / (vh * 0.8)));
      const len = (v ? s.offsetHeight : s.offsetWidth) - side, d = p * len;
      write(() => { sq.style.transform = `translate${v ? "Y" : "X"}(${d}px) rotate(${roll(d, side)}deg)`; });
    });
    // Linha do tempo da experiência
    const tl = $(".tl");
    if (tl) {
      const r = tl.getBoundingClientRect();
      const f = Math.max(0, Math.min(r.height, vh * 0.62 - r.top));
      const tip = $(".tip", tl), side = tip.offsetWidth;
      if (!NATIVE_SCROLL) write(() => {
        tip.style.transform = `translateY(${f}px) rotate(${calm ? 0 : roll(f, side)}deg)`;
        tl.style.setProperty("--s", r.height ? f / r.height : 0);
      });
      $$(".row", tl).forEach((w) => {
        const on = w.getBoundingClientRect().top - r.top + 24 <= f;
        write(() => w.classList.toggle("on", on));
      });
    }
    // Texto grande que acende palavra por palavra
    $$(".mani span").forEach((w) => {
      const lit = w.getBoundingClientRect().top < vh * 0.72;
      write(() => w.classList.toggle("lit", lit));
    });
    if (touch()) $$(".card:not(.soon)").forEach((c) => {
      const r = $(".pic", c).getBoundingClientRect(), m = (r.top + r.height / 2) / vh;
      write(() => c.classList.toggle("live", m > 0.3 && m < 0.5));
    });
    writes.forEach((fn) => fn());
  }

  // Pausa as animações do que está fora da tela.
  const offscreen = new IntersectionObserver((list) =>
    list.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)), { rootMargin: "100px" });
  const pauseOffscreen = () => $$("main > section, main > .strip, .item, .fg .card").forEach((el) => offscreen.observe(el));

  // Curva de dificuldade jogável da abertura
  function lab(){
   const svg=$('.lab svg'),F=[.03,.26,.5,.74,.97],P0=[.9,.74,.6,.4,.2];let Wd=0,H=0,X=[],pts=P0.map(()=>.93),tg=[...P0],px=0,last=0;
   svg.innerHTML=`<path class="edge a"/><path class="edge b"/><path class="seg easy"/><path class="seg hard"/><path class="seg flow"/>${F.map((_,i)=>`<g class="h" tabindex="0" role="slider" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(ui('labPoint')(i+1))}"><circle class="hit" r="26"/><g class="ar" aria-hidden="true" style="--i:${i}"><path class="u" d="M-4.5 -11.5L0 -16L4.5 -11.5"/><path class="v" d="M-4.5 11.5L0 16L4.5 11.5"/></g><circle class="d" r="5"/></g>`).join('')}`;
   svg.setAttribute('aria-label',ui('labLabel'));
   svg.insertAdjacentHTML('afterend','<span class="pl sq" aria-hidden="true"><i></i><i></i></span><span class="st" aria-hidden="true"></span>');
   const pl=$('.lab .pl'),lb=$('.lab .st');let state='';
   const up=f=>.66-.66*f,lo=f=>Math.min(1.02,1.16-.74*f),hs=$$('.h',svg);
   const at=f=>{let i=0;while(i<3&&f>F[i+1])i++;const u=(f-F[i])/(F[i+1]-F[i]),m=k=>k<1?pts[1]-pts[0]:k>3?pts[4]-pts[3]:(pts[k+1]-pts[k-1])/2,a=u*u,b=a*u;return(2*b-3*a+1)*pts[i]+(b-2*a+u)*m(i)+(3*a-2*b)*pts[i+1]+(b-a)*m(i+1)};
   const st=(f,y)=>y<up(f)?'hard':y>lo(f)?'easy':'flow';
   function draw(){const d={easy:'',hard:'',flow:''};let pv='';for(let k=0;k<=160;k++){const f=.03+.94*k/160,y=at(f),s=st(f,y),c=(f*Wd).toFixed(1)+' '+(y*H).toFixed(1);if(pv&&pv!=s)d[pv]+='L'+c;d[s]+=(pv==s?'L':'M')+c;pv=s}for(const k in d)$('.seg.'+k,svg).setAttribute('d',d[k]||'M0 0');
    hs.forEach((h,i)=>{$$('circle',h).forEach(c=>{c.setAttribute('cx',F[i]*Wd);c.setAttribute('cy',pts[i]*H)});$('.ar',h).setAttribute('transform',`translate(${F[i]*Wd} ${pts[i]*H})`);h.setAttribute('aria-valuenow',Math.round((1-pts[i])*100))})}
   function dot(){const f=.03+.94*px,y=at(f),s=st(f,y),right=f>.8;
    pl.style.transform=`translate3d(${f*Wd-11}px,${y*H-22}px,0) rotate(${roll(px*Wd*.94,22)}deg)`;
    lb.style.transform=`translate3d(${f*Wd+(right?-16:14)}px,${y*H+(right?-50:8)}px,0)${right?' translateX(-100%)':''}`;
    if(s!==state){state=s;pl.classList.toggle('out',s!='flow');lb.textContent=ui(s)}}
   function size(){const r=svg.getBoundingClientRect();Wd=r.width;H=r.height;$('.a',svg).setAttribute('d',`M0 ${up(0)*H}L${Wd} ${up(1)*H}`);$('.b',svg).setAttribute('d',`M${Wd*.19} ${lo(.19)*H}L${Wd} ${lo(1)*H}`);draw();dot()}
   const put=(i,y)=>{tg=null;pts[i]=Math.max(.02,Math.min(.98,y));draw();dot()};
   hs.forEach((h,i)=>{h.onpointerdown=e=>{h.setPointerCapture(e.pointerId);h.onpointermove=v=>{const r=svg.getBoundingClientRect();put(i,(v.clientY-r.top)/r.height)}};h.onpointerup=h.onpointercancel=()=>h.onpointermove=null;h.onkeydown=e=>{const k={ArrowUp:-.04,ArrowRight:-.04,ArrowDown:.04,ArrowLeft:.04}[e.key];if(k){e.preventDefault();put(i,pts[i]+k)}}});
   const ro=new ResizeObserver(size);ro.observe(svg);
   const tick=n=>{raf=0;if(!on)return;const dt=last?Math.min(250,n-last):0;last=n;if(tg){let far=0;pts=pts.map((p,i)=>{const d=tg[i]-p;far=Math.max(far,Math.abs(d));return p+d*Math.min(1,dt*.004)});if(far<.002)tg=null;draw()}px=(px+dt*(Wd<600?.00033:.00014))%1;dot();raf=requestAnimationFrame(tick)};
   let on=true,raf=0;
   if(calm){pts=[...P0];px=.5}else new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on&&!raf){last=0;raf=requestAnimationFrame(tick)}}).observe(svg);
   size();
  }
  // "Just for fun!": o quadrado rola de letra em letra e coleta as lâmpadas.
  // Os quadros são calculados uma vez e entregues ao navegador (Web Animations), que anima
  // na GPU. Toca uma vez e termina com o quadrado pulando no "!" (igual nas duas páginas).
  function quest() {
    const box = $(".quest"), strong = $("strong", box), K = $$(".k", box), sq = $(".hero-sq", box), bulbs = $$(".bulb", box);
    const at = [2, 6, 10], last = K.length - 1;
    const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (u) => u * u * (3 - 2 * u);
    let anims = [], visible = true, width = 0;

    function build() {
      const R = box.getBoundingClientRect(), fs = parseFloat(getComputedStyle(strong).fontSize);
      const mark = document.createElement("b");
      mark.style.cssText = "display:inline-block;width:0;height:0";
      strong.append(mark);
      const base = mark.getBoundingClientRect().bottom - R.top;
      mark.remove();
      const P = K.map((e) => ({
        x: e.offsetLeft + e.offsetWidth / 2,
        y: base - fs * (/[Jf!]/.test(e.textContent) ? 0.725 : e.textContent === "t" ? 0.66 : 0.535),
      }));
      const S = fs * 0.25;
      sq.style.width = sq.style.height = `${S}px`;
      bulbs.forEach((b, i) => {
        b.style.width = `${fs * 0.21}px`;
        b.style.height = `${fs * 0.252}px`;
        b.style.left = `${P[at[i]].x - fs * 0.105}px`;
        b.style.top = `${P[at[i]].y - fs * (i === 2 ? 0.292 : 0.5)}px`; // a do "!" fica um pouco mais baixa
      });

      // Tempos em segundos; em telas estreitas tudo é mais rápido, porque o caminho é menor.
      // Decide pela largura da página (não do título), para a animação ter a mesma velocidade na principal e na Just for fun.
      const narrow = document.documentElement.clientWidth < 680;
      const pace = narrow ? 0.4 : 0.8;
      const T0 = 0.4 * pace, HOP = 0.4 * pace, T1 = T0 + 0.4 * pace, T2 = T1 + HOP * last;
      const JUMP = narrow ? 0.42 : 0.5, LEN = T2;

      const jump = (t) => {
        const k = ((t - T2) / JUMP) % 1, squash = k < 0.12 ? 1 - k / 0.12 : 0;
        return [P[last].x, P[last].y - 4 * k * (1 - k) * fs * 0.1, 0, 1 + squash * 0.13, 1 - squash * 0.16, 1];
      };
      const pose = (t) => {
        if (t < T0) return [P[0].x, P[0].y - S * 3, 0, 1, 1, 0];
        if (t < T1) { const u = (t - T0) / (T1 - T0); return [P[0].x, P[0].y - S * 3 * (1 - u * u), 0, 1, 1, 1]; }
        if (t < T2) {
          const i = Math.min(last - 1, Math.floor((t - T1) / HOP)), u = clamp((t - T1) / HOP - i), a = P[i], c = P[i + 1];
          const high = (c.x - a.x) / fs > 0.75 ? 0.5 : 0.34, squash = u < 0.16 ? 1 - u / 0.16 : 0;
          return [a.x + (c.x - a.x) * ease(u), a.y + (c.y - a.y) * u - fs * high * 4 * u * (1 - u), 90 * ease(u), 1 + squash * 0.15, 1 - squash * 0.18, 1];
        }
        return jump(t);
      };
      const css = ([x, y, r, sx, sy, o]) => ({ transform: `translate3d(${x - S / 2}px,${y - S}px,0) rotate(${r}deg) scale(${sx},${sy})`, opacity: o });
      const bulb = (i, t) => {
        const a = t - (T1 + at[i] * HOP) + (i === 2 ? HOP * 2 : 0.1 * pace); // a do "!" já está no alto quando o quadrado chega
        let z = 1, o = 1, y = 0;
        if (a > 0 && i < 2) { z = 1 + a * 1.2; o = clamp(1 - a * 2.5); y = -a * fs * 0.3; }
        if (a > 0 && i === 2) { const u = ease(clamp(a / HOP)); z = 1 + 0.35 * u; y = -fs * 0.5 * u; }
        return { transform: `translate3d(0,${y}px,0) scale(${z})`, opacity: o };
      };
      const sample = (fn, from, to) => {
        const n = Math.max(2, Math.round((to - from) * 60));
        return Array.from({ length: n + 1 }, (_, i) => fn(from + ((to - from) * i) / n - (i === n ? 1e-4 : 0)));
      };
      const timing = { duration: LEN * 1000, fill: "both" };
      const step = (el, prop, before, after, t) => el.animate([
        { [prop]: before, offset: 0, easing: "step-end" },
        { [prop]: after, offset: Math.min(1, t / LEN), easing: "step-end" },
        { [prop]: after, offset: 1 },
      ], timing);

      anims = [sq.animate(sample((t) => css(pose(t)), 0, LEN), timing)];
      anims.push(sq.animate(sample((t) => css(jump(t)), T2, T2 + JUMP), { duration: JUMP * 1000, iterations: Infinity, delay: T2 * 1000 }));
      bulbs.forEach((b, i) => {
        const t = T1 + at[i] * HOP - (i === 2 ? HOP * 2 : 0.1 * pace);
        anims.push(b.animate(sample((x) => bulb(i, x), 0, LEN), timing));
        anims.push(step($(".gl", b), "fill", "#fff", "#000", t), step($(".ray", b), "opacity", 0, 1, t));
      });
      K.forEach((e, i) => {
        const t = T1 + i * HOP, o = (x) => Math.min(1, x / LEN);
        anims.push(step(e, "color", "#fff", "#000", t));
        if (i < last) anims.push(e.animate([
          { transform: "none", offset: 0 }, { transform: "none", offset: o(t) },
          { transform: "scale(1.04,.9)", offset: o(t + 0.12 * pace) },
          { transform: "none", offset: o(t + 0.3 * pace) }, { transform: "none", offset: 1 },
        ], timing));
      });
      if (calm) anims.forEach((a) => { a.pause(); a.currentTime = (T2 + JUMP / 2) * 1000; });
    }

    const play = () => anims.forEach((a) => {
      if (calm) return;
      if (visible && a.playState === "paused") a.play();
      else if (!visible && a.playState === "running") a.pause();
    });
    // Refaz os quadros quando a largura muda, sem voltar ao começo.
    function rebuild() {
      const now = anims.length ? Math.max(...anims.map((a) => +a.currentTime || 0)) : 0;
      anims.forEach((a) => a.cancel());
      build();
      width = box.offsetWidth;
      if (!calm) anims.forEach((a) => (a.currentTime = now));
      play();
    }
    rebuild();
    const ro = new ResizeObserver(() => { if (box.offsetWidth !== width) rebuild(); });
    ro.observe(box);
    if (document.fonts) document.fonts.ready.then(() => { if (box.isConnected) rebuild(); });
    const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; play(); });
    io.observe(box);
    return () => { ro.disconnect(); io.disconnect(); anims.forEach((a) => a.cancel()); anims = []; };
  }

  // ---------- Início ----------
  function render() {
    document.documentElement.lang = ui("htmlLang");
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    if (PAGE === "home") renderHome();
    if (PAGE === "game") renderGame();
    if (PAGE === "fun") renderFun();
    paceMarquees();
    measure();
    onScroll();
    pauseOffscreen();
  }

  // Troca de idioma sem recarregar a página (Just for fun!)
  $$("[data-lang]").forEach((btn) => btn.addEventListener("click", () => {
    if (btn.dataset.lang === lang) return;
    lang = btn.dataset.lang;
    store.set(lang);
    render();
  }));

  render();
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => { measure(); paceMarquees(); queue(); });
  // O conteúdo é montado por este script: posiciona de novo quem chega por um link como index.html#projetos
  // Fontes e imagens que chegam depois mudam a altura do que vem antes, então repete até a página terminar de carregar,
  // a menos que a pessoa já tenha rolado por conta própria.
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) {
    let moved = false;
    const go = () => { if (!moved) target.scrollIntoView({ behavior: "instant" }); };
    ["wheel", "touchmove", "keydown"].forEach((ev) => addEventListener(ev, () => (moved = true), { once: true, passive: true }));
    go();
    requestAnimationFrame(go);
    if (document.fonts) document.fonts.ready.then(go);
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
  }
})();
