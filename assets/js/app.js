(function () {
  "use strict";

  const CFG = window.SITE_CONFIG;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const IDIOMAS = { es: "Espanhol", en: "Inglês", de: "Alemão", fr: "Francês" };
  const fmtInt = new Intl.NumberFormat("pt-BR");
  const fmtNota = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  // id do curso -> categoria
  const categoriaDe = new Map();
  CFG.categorias.forEach((cat) => cat.ids.forEach((id) => categoriaDe.set(id, cat)));

  const estado = { filtroTop: "todos", filtroOutros: "todos", busca: "" };
  let top = [];
  let outros = [];

  /* ---------- Utilidades ---------- */
  function linkComCupom(url) {
    try {
      const u = new URL(url);
      u.searchParams.set("couponCode", CFG.cupom.codigo);
      return u.toString();
    } catch (e) {
      return url;
    }
  }

  function el(tag, attrs, ...filhos) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    });
    filhos.flat().forEach((f) => f != null && n.append(f));
    return n;
  }

  function idiomaDe(curso) {
    const base = (curso.idioma || "").split("_")[0];
    return IDIOMAS[base] || null; // português (pt_BR / pt_PT) não ganha selo
  }

  function textoNota(curso) {
    if (!curso.nota || !curso.avaliacoes) return "Novo";
    const n = curso.avaliacoes === 1 ? "avaliação" : "avaliações";
    return `${fmtNota.format(curso.nota)} · ${fmtInt.format(curso.avaliacoes)} ${n}`;
  }

  function normalizar(s) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  function preparar(curso) {
    const cat = categoriaDe.get(curso.id);
    return Object.assign({}, curso, {
      cat: cat ? cat.chave : "outros",
      catNome: cat ? cat.nome : "Outros",
      link: linkComCupom(curso.url),
      img: curso.imagem.arquivo_local,
      imgRemota: curso.imagem["480x270"],
      lang: idiomaDe(curso),
      busca: normalizar(`${curso.titulo} ${curso.subtitulo || ""} ${cat ? cat.nome : ""}`),
    });
  }

  // Se a imagem local não existir, usa a da Udemy.
  function imagem(curso, attrs) {
    const img = el("img", Object.assign({ src: curso.img, alt: "", loading: "lazy", decoding: "async" }, attrs));
    img.addEventListener("error", () => {
      if (img.src !== curso.imgRemota) img.src = curso.imgRemota;
    }, { once: true });
    return img;
  }

  /* ---------- Cupom ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("[data-toast]");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2400);
  }

  async function copiarCupom() {
    const codigo = CFG.cupom.codigo;
    try {
      await navigator.clipboard.writeText(codigo);
    } catch (e) {
      const tmp = el("textarea", { readonly: "" });
      tmp.value = codigo;
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      document.body.append(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
    }
    toast(`Cupom ${codigo} copiado!`);
  }

  function iniciarCupom() {
    $$("[data-cupom-codigo]").forEach((n) => (n.textContent = CFG.cupom.codigo));
    $$("[data-cupom-mes]").forEach((n) => (n.textContent = CFG.cupom.mes));
    $$("[data-copiar]").forEach((b) => b.addEventListener("click", copiarCupom));

    const alvo = new Date(CFG.cupom.validoAte).getTime();
    const out = $("[data-countdown]");
    const fim = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", timeZone: "America/Sao_Paulo" }).format(alvo);

    function tick() {
      const ms = alvo - Date.now();
      if (ms <= 0) {
        out.textContent = "Este cupom expirou. Um novo cupom chega em breve.";
        return false;
      }
      const d = Math.floor(ms / 86400000);
      const h = Math.floor((ms % 86400000) / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      const pad = (x) => String(x).padStart(2, "0");
      out.replaceChildren(
        `Válido até ${fim} · termina em `,
        el("strong", { text: `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s` })
      );
      return true;
    }
    if (tick()) {
      const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000);
    }
  }

  /* ---------- Destaque e números ---------- */
  function preencherDestaque(c) {
    $$("[data-destaque-link]").forEach((a) => (a.href = c.link));
    const img = $("[data-destaque-img]");
    img.src = c.img;
    img.addEventListener("error", () => (img.src = c.imagem["750x422"]), { once: true });
    $("[data-destaque-titulo]").textContent = c.titulo;
    $("[data-destaque-sub]").textContent = c.subtitulo || "";
    $("[data-destaque-meta]").replaceChildren(el("span", { class: "stars", text: "★ " }), textoNota(c));
  }

  function preencherNumeros(todos) {
    const avaliacoes = todos.reduce((s, c) => s + (c.avaliacoes || 0), 0);
    const somaPesos = todos.reduce((s, c) => s + (c.nota || 0) * (c.avaliacoes || 0), 0);
    $$("[data-total-cursos]").forEach((n) => (n.textContent = todos.length));
    $$("[data-total-avaliacoes]").forEach((n) => (n.textContent = fmtInt.format(avaliacoes)));
    $$("[data-nota-media]").forEach((n) => (n.textContent = avaliacoes ? fmtNota.format(somaPesos / avaliacoes) : "–"));
  }

  /* ---------- Filtros ---------- */
  function montarChips(container, lista, chaveEstado, aoMudar) {
    const contagem = new Map();
    lista.forEach((c) => contagem.set(c.cat, (contagem.get(c.cat) || 0) + 1));
    const opcoes = [{ chave: "todos", nome: "Todos", n: lista.length }].concat(
      CFG.categorias.filter((cat) => contagem.has(cat.chave)).map((cat) => ({ chave: cat.chave, nome: cat.nome, n: contagem.get(cat.chave) }))
    );
    container.replaceChildren(
      ...opcoes.map((o) => {
        const b = el("button", { type: "button", class: "chip", "aria-pressed": String(estado[chaveEstado] === o.chave) },
          o.nome, el("span", { class: "chip__count", text: String(o.n) }));
        b.addEventListener("click", () => {
          estado[chaveEstado] = o.chave;
          $$(".chip", container).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          aoMudar();
        });
        return b;
      })
    );
  }

  /* ---------- Top 15 (cartões) ---------- */
  function cartao(c, i) {
    const art = el("article", { class: "card", style: `animation-delay:${Math.min(i, 10) * 40}ms` },
      el("div", { class: "card__media" },
        imagem(c, { width: "480", height: "270", loading: i < 5 ? "eager" : "lazy" }),
        el("span", { class: "card__tag", text: "CUPOM APLICADO" }),
        c.lang ? el("span", { class: "card__lang", text: c.lang }) : null,
        el("span", { class: "card__rank", text: `#${c.posicao}` })
      ),
      el("div", { class: "card__body" },
        el("span", { class: "card__cat", text: c.catNome }),
        el("h3", { class: "card__title", text: c.titulo }),
        el("span", { class: "card__meta" }, el("span", { class: "stars", "aria-hidden": "true", text: "★" }), textoNota(c)),
        el("a", { class: "card__cta", href: c.link, target: "_blank", rel: "noopener", "aria-label": `${c.titulo}: ver com desconto na Udemy` }, "Quero ", el("span", { class: "card__cta-extra", text: "com " }), "desconto")
      )
    );
    return art;
  }

  function renderTop() {
    const lista = top.filter((c) => estado.filtroTop === "todos" || c.cat === estado.filtroTop);
    $("[data-grid-top]").replaceChildren(...lista.map(cartao));
    $("[data-vazio-top]").hidden = lista.length > 0;
  }

  /* ---------- Outros (lista compacta) ---------- */
  function linha(c) {
    const meta = [c.catNome, c.nota && c.avaliacoes ? `★ ${fmtNota.format(c.nota)}` : "Novo", c.lang].filter(Boolean).join(" · ");
    return el("li", { class: "linha" },
      el("a", { href: c.link, target: "_blank", rel: "noopener" },
        imagem(c, { width: "80", height: "45" }),
        el("span", { class: "linha__txt" },
          el("span", { class: "linha__titulo", text: c.titulo }),
          el("span", { class: "linha__meta", text: meta })
        ),
        el("span", { class: "linha__cta", "aria-hidden": "true", text: "Cupom →" })
      )
    );
  }

  function renderOutros() {
    const q = normalizar(estado.busca.trim());
    const lista = outros.filter((c) =>
      (estado.filtroOutros === "todos" || c.cat === estado.filtroOutros) && (!q || c.busca.includes(q))
    );
    $("[data-lista-outros]").replaceChildren(...lista.map(linha));
    $("[data-vazio-outros]").hidden = lista.length > 0;
  }

  function iniciarOutros() {
    const botao = $("[data-toggle-outros]");
    const painel = $("#outros");
    const rotulo = $("[data-toggle-label]");
    const textoFechado = `Ver os outros ${outros.length} cursos`;
    rotulo.textContent = textoFechado;

    botao.addEventListener("click", () => {
      const abrir = painel.hidden;
      painel.hidden = !abrir;
      botao.setAttribute("aria-expanded", String(abrir));
      rotulo.textContent = abrir ? "Esconder outros cursos" : textoFechado;
      if (abrir) {
        renderOutros();
        $("[data-busca]").focus({ preventScroll: true });
        painel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    $("[data-busca]").addEventListener("input", (e) => {
      estado.busca = e.target.value;
      renderOutros();
    });

    montarChips($("[data-chips-outros]"), outros, "filtroOutros", renderOutros);
  }

  /* ---------- Efeitos ---------- */
  function iniciarEfeitos() {
    const topo = $(".topbar");
    const onScroll = () => topo.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach((n, i) => {
      n.style.transitionDelay = `${Math.min(i, 6) * 60}ms`;
      io.observe(n);
    });
  }

  /* ---------- Início ---------- */
  async function carregar(arquivo) {
    const r = await fetch(arquivo, { cache: "no-cache" });
    if (!r.ok) throw new Error(`${arquivo}: HTTP ${r.status}`);
    return (await r.json()).cursos.map(preparar).sort((a, b) => a.posicao - b.posicao);
  }

  async function iniciar() {
    iniciarCupom();
    iniciarEfeitos();
    try {
      [top, outros] = await Promise.all([carregar(CFG.arquivosDeCursos.top), carregar(CFG.arquivosDeCursos.outros)]);
    } catch (e) {
      console.error(e);
      $("[data-grid-top]").replaceChildren(
        el("p", { class: "vazio", text: "Não foi possível carregar os cursos. Abra o site por um servidor (GitHub Pages ou python3 -m http.server)." })
      );
      return;
    }
    preencherNumeros(top.concat(outros));
    preencherDestaque(top[0]);
    montarChips($("[data-chips-top]"), top, "filtroTop", renderTop);
    renderTop();
    iniciarOutros();
  }

  iniciar();
})();
