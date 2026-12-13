(() => {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tiny syntax highlighter ---------- */
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const span = (cls, s) => `<span class="tk-${cls}">${esc(s)}</span>`;

  const CS_KEYWORDS = "public|private|protected|internal|class|record|struct|interface|enum|var|await|async|new|using|override|partial|return|true|false|required|static|string|long|int|bool|void|null|is|namespace|readonly|abstract|sealed|this|base|where|get|set|with|foreach|while|if|else|break|in|out|decimal|typeof|nameof|object|dynamic";
  const TS_KEYWORDS = "export|const|let|import|from|return|true|false|null|new|class|async|await|extends|implements|private|public|readonly|if|else|for|of|void|undefined|interface|type|typeof";
  const rules = {
    cs: new RegExp(
      [
        "(\\/\\/[^\\n]*)",                                  // 1 comment
        "(\"(?:[^\"\\\\\\n]|\\\\.)*\")",                    // 2 string
        `(\\b(?:${CS_KEYWORDS})\\b)`,                       // 3 keyword
        "(\\b(?:Add|Use|Map|With)[A-Za-z]*(?=[<(]))",       // 4 registration methods
        "(\\b[A-Z][A-Za-z0-9_]*(?=[<(]))",                  // 5 method call / generic call
        "(\\b[A-Z][A-Za-z0-9_]*\\b)",                       // 6 type
        "(\\b\\d+(?:\\.\\d+)?\\b)"                          // 7 number
      ].join("|"), "g"),
    json: new RegExp(
      [
        "(\\/\\/[^\\n]*)",
        "(\"(?:[^\"\\\\\\n]|\\\\.)*\"(?=\\s*:))",           // 2 key
        "(\"(?:[^\"\\\\\\n]|\\\\.)*\")",                    // 3 string
        "(\\b(?:true|false|null)\\b)",                      // 4 literal
        "(-?\\b\\d+(?:\\.\\d+)?\\b)"                        // 5 number
      ].join("|"), "g"),
    ts: new RegExp(
      [
        "(\\/\\/[^\\n]*)",                                  // 1 comment
        "(\"(?:[^\"\\\\\\n]|\\\\.)*\"|'(?:[^'\\\\\\n]|\\\\.)*')", // 2 string
        `(\\b(?:${TS_KEYWORDS})\\b)`,                       // 3 keyword
        "(@[A-Za-z]+)",                                     // 4 decorator
        "(\\b[A-Za-z_][\\w]*(?=\\s*\\())",                  // 5 call
        "(\\b[A-Z][A-Za-z0-9_]*\\b)"                        // 6 type
      ].join("|"), "g"),
    sh: new RegExp(
      [
        "(#[^\\n]*|\\/\\/[^\\n]*)",
        "((?:^|\\n)[ \\t]*(?:dotnet|npm|>))",
        "(\"(?:[^\"\\\\\\n]|\\\\.)*\")",
        "(\\b[A-Z][A-Za-z0-9_]*(?=\\())",
        "(\\b(?:builder|app|providers|name|description)\\b)"
      ].join("|"), "g"),
  };
  const classes = {
    cs: [null, "c", "s", "k", "f", "f", "t", "n"],
    json: [null, "c", "key", "s", "k", "n"],
    ts: [null, "c", "s", "k", "attr", "f", "t"],
    sh: [null, "c", "cmd", "s", "f", "k"],
  };

  function highlight(code, lang, deco) {
    const re = rules[lang];
    if (!re) return esc(code);
    re.lastIndex = 0;
    let out = "", last = 0, m;
    while ((m = re.exec(code))) {
      if (m[0] === "") { re.lastIndex++; continue; }
      out += esc(code.slice(last, m.index));
      let idx = 1;
      while (idx < m.length && m[idx] === undefined) idx++;
      const cls = classes[lang][idx] || "p";
      const custom = deco ? deco(cls, m[0], m.index, code) : undefined;
      out += custom !== undefined ? custom : span(cls, m[0]);
      last = m.index + m[0].length;
    }
    return out + esc(code.slice(last));
  }

  function render(el, code, lang, deco) {
    el.innerHTML = `<pre><code>${highlight(code.replace(/^\n/, ""), lang, deco)}</code></pre>`;
  }

  document.querySelectorAll(".code[data-lang]").forEach((el) => {
    const src = el.querySelector("script[type='text/plain']");
    if (src) render(el, src.textContent, el.dataset.lang);
  });

  /* ---------- tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const buttons = [...group.querySelectorAll("[data-tab]")];
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        buttons.forEach((x) => {
          const on = x === b;
          x.classList.toggle("active", on);
          document.getElementById(x.dataset.tab)?.classList.toggle("active", on);
        });
      })
    );
  });

  /* ---------- copy buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = document.querySelector(btn.dataset.copy)?.textContent ?? "";
      try { await navigator.clipboard.writeText(text); btn.textContent = "COPIED"; }
      catch { btn.textContent = "PRESS CTRL+C"; }
      setTimeout(() => (btn.textContent = "COPY"), 1600);
    });
  });

  /* ---------- animated logo: pillars, two chains snapping shut, glint ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const HAL_DUR = 2700;
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeOutBack = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  let halUid = 0;

  function createHalLogo(svg, { tile }) {
    const id = `hal${++halUid}`;
    const mk = (tag, attrs, parent = svg) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      parent.appendChild(el);
      return el;
    };
    svg.setAttribute("viewBox", "0 0 128 128");
    svg.replaceChildren();

    const defs = mk("defs", {});
    const sweep = mk("linearGradient", { id: `${id}-s`, gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: 28, y2: 28 }, defs);
    [[0, 0], [0.5, 0.95], [1, 0]].forEach(([o, a]) =>
      mk("stop", { offset: o, "stop-color": "#fff", "stop-opacity": a }, sweep));
    const halo = mk("radialGradient", { id: `${id}-h` }, defs);
    [[0, 0.85], [0.35, 0.35], [1, 0]].forEach(([o, a]) =>
      mk("stop", { offset: o, "stop-color": "#fff", "stop-opacity": a }, halo));

    if (tile) mk("rect", { width: 128, height: 128, rx: 28, fill: "#0b1030" });

    const stroke = { "stroke-width": 7, fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" };
    const link = (d, color) => {
      const g = mk("g", {});
      mk("path", { d, stroke: color, ...stroke }, g);
      const glint = mk("path", { d, stroke: `url(#${id}-s)`, ...stroke, opacity: 0 }, g);
      return { g, glint };
    };
    const pillar = (d) => mk("path", { d, stroke: "#22c1e8", pathLength: 1, "stroke-dasharray": 1, ...stroke });

    // same stacking order as the static logo, so the chains pass in front of and behind the pillars
    const ol = link("M54,64 L70,75 H82 L98,64", "#ff8a4c");
    const gl = link("M30,64 L46,75 H58 L74,64", "#ffc15e");
    const pl = pillar("M30,16 L44,27 V101 L30,112 L16,101 V27 Z");
    const gu = link("M30,64 L46,53 H58 L74,64", "#ffc15e");
    const pr = pillar("M98,16 L112,27 V101 L98,112 L84,101 V27 Z");
    const ou = link("M54,64 L70,53 H82 L98,64", "#ff8a4c");

    const flare = mk("g", { opacity: 0 });
    mk("circle", { r: 15, fill: `url(#${id}-h)` }, flare);
    const star = mk("path", { d: "M0,-1 Q0.1,-0.1 1,0 Q0.1,0.1 0,1 Q-0.1,0.1 -1,0 Q-0.1,-0.1 0,-1Z", fill: "#fff" }, flare);

    const K = 15; // how far the two halves of a link are apart before they snap shut
    const snap = (parts, p) => {
      const open = 1 - easeOutBack(p);
      parts[0].g.setAttribute("transform", `translate(0 ${(-K * open).toFixed(2)})`);
      parts[1].g.setAttribute("transform", `translate(0 ${(K * open).toFixed(2)})`);
      const o = String(clamp01(p * 8));
      parts[0].g.setAttribute("opacity", o);
      parts[1].g.setAttribute("opacity", o);
    };

    function render(t) {
      const dp = easeOut(seg(t, 0, 650));
      for (const p of [pl, pr]) {
        p.setAttribute("stroke-dashoffset", (1 - dp).toFixed(3));
        p.setAttribute("opacity", dp > 0 ? 1 : 0);
      }
      snap([gu, gl], seg(t, 700, 1150));
      snap([ou, ol], seg(t, 980, 1430));

      const gp = seg(t, 1650, 2350);
      const s = 10 + 80 * gp;
      sweep.setAttribute("gradientTransform", `translate(${s.toFixed(1)} ${s.toFixed(1)})`);
      for (const l of [gu, gl, ou, ol]) l.glint.setAttribute("opacity", gp > 0 && gp < 1 ? 1 : 0);

      const fp = seg(t, 1880, 2480);
      const env = Math.sin(Math.PI * fp);
      flare.setAttribute("opacity", fp > 0 && fp < 1 ? 1 : 0);
      flare.setAttribute("transform", `translate(64 57.1) rotate(${(fp * 60 - 15).toFixed(1)})`);
      star.setAttribute("transform", `scale(${(env * 15).toFixed(2)})`);
    }
    render(0);
    return { render };
  }

  // mode "once": plays on load and on hover, "hover": only on hover, "loop": repeats
  function animateHalLogo(svg, mode, opts) {
    const logo = createHalLogo(svg, opts);
    if (reduceMotion) { logo.render(HAL_DUR); return; }
    let raf = 0;
    const play = (onEnd) => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const step = (now) => {
        const t = now - t0;
        logo.render(Math.min(t, HAL_DUR));
        if (t < HAL_DUR) raf = requestAnimationFrame(step);
        else if (onEnd) onEnd();
      };
      raf = requestAnimationFrame(step);
    };
    if (mode === "loop") {
      const again = () => setTimeout(() => play(again), 3800);
      logo.render(0);
      setTimeout(() => play(again), 600);
      return;
    }
    logo.render(HAL_DUR);
    if (mode === "once") play();
    const trigger = svg.closest("a") || svg;
    let busy = false;
    const replay = () => { if (busy) return; busy = true; play(() => { busy = false; }); };
    trigger.addEventListener("pointerenter", replay);
    trigger.addEventListener("focus", replay);
  }

  document.querySelectorAll(".brand").forEach((brand, i) => {
    const img = brand.querySelector("img");
    if (!img) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "hal-logo");
    svg.setAttribute("aria-hidden", "true");
    img.replaceWith(svg);
    animateHalLogo(svg, i === 0 ? "once" : "hover", { tile: true });
  });

  const homeLogo = document.querySelector(".g-node.home image");
  if (homeLogo) {
    const svg = document.createElementNS(NS, "svg");
    for (const a of ["x", "y", "width", "height"]) svg.setAttribute(a, homeLogo.getAttribute(a));
    homeLogo.replaceWith(svg);
    animateHalLogo(svg, "loop", { tile: false });
  }

  /* ---------- hero graph: packets travelling along the links ---------- */
  const heroSvg = document.querySelector(".graph-stage svg");
  if (heroSvg && !reduceMotion) {
    const ns = "http://www.w3.org/2000/svg";
    const host = heroSvg.querySelector("#packets");
    const edges = [...heroSvg.querySelectorAll(".g-edge")];
    const phase = [0, 0, 1.2, 1.2, 2.4, 2.6];
    const cycle = 4.2, travel = 1.1;
    const packets = edges.map((path) => {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("r", "3.6");
      c.setAttribute("class", "g-packet");
      c.setAttribute("opacity", "0");
      host.appendChild(c);
      return { path, c, len: path.getTotalLength() };
    });
    const tick = (now) => {
      const t = now / 1000;
      packets.forEach((p, i) => {
        const local = (((t - phase[i]) % cycle) + cycle) % cycle;
        if (local > travel) { p.c.setAttribute("opacity", "0"); return; }
        const k = local / travel;
        const pt = p.path.getPointAtLength(p.len * k);
        p.c.setAttribute("cx", pt.x.toFixed(1));
        p.c.setAttribute("cy", pt.y.toFixed(1));
        p.c.setAttribute("opacity", String(Math.sin(Math.PI * k).toFixed(2)));
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- link explorer ---------- */
  const DOCS = window.HAL_DOCS || {};
  const ROOT = "https://api.example.com/";
  const host = "https://api.example.com";
  const exJson = document.getElementById("ex-json");

  if (exJson && DOCS[ROOT]) {
    const exUrl = document.getElementById("ex-url");
    const exLinks = document.getElementById("ex-links");
    const exCount = document.getElementById("ex-count");
    const exCode = document.getElementById("ex-code");
    const btnBack = document.getElementById("ex-back");
    const btnReset = document.getElementById("ex-reset");
    const btnTour = document.getElementById("ex-tour");
    const stReq = document.getElementById("st-req");
    const stLinks = document.getElementById("st-links");
    const langTabs = [...document.querySelectorAll("[data-tab='x-cs'], [data-tab='x-ts']")];

    let trace = [];            // [{ to, link }]
    let codeLang = "cs";
    let tourTimer = null;
    const current = () => (trace.length ? trace[trace.length - 1].to : ROOT);
    const path = (u) => u.replace(host, "") || "/";

    // a link may point to a document we captured, directly or after filling the OData template
    function resolve(href) {
      if (DOCS[href]) return href;
      if (href.includes("{?")) {
        const filled = href.replace(/\{\?[^}]*\}/, "?$top=2");
        if (DOCS[filled]) return filled;
      }
      return null;
    }

    function linksOf(key) {
      const doc = DOCS[key];
      const out = [];
      const push = (rel, arr, scope) => (arr || []).forEach((l) => {
        const isForm = /^https?:\/\//.test(rel);
        const here = rel === "self" && !scope;
        const target = rel === "curies" || here ? null : resolve(isForm ? rel : l.href);
        out.push({
          scope, rel, name: l.name, href: l.href, templated: !!l.templated, isForm, target,
          siblings: arr.length, why: here ? "current document" : rel === "curies" ? "documentation URL template; shop:Books expands to it" :
            target ? "" : l.templated || /\{\w+\}/.test(l.href) ? "templated link; no captured response" : "no captured response",
        });
      });
      Object.entries(doc._links || {}).forEach(([rel, arr]) => push(rel, arr, null));
      Object.entries(doc._embedded || {}).forEach(([k, items]) =>
        items.forEach((item, i) => Object.entries(item._links || {}).forEach(([rel, arr]) => push(rel, arr, { key: k, index: i }))));
      return out;
    }

    /* client code for the current path */
    const via = (s) => (s.link.isForm ? "the HAL-Forms link" : `"${s.link.rel}"${s.link.siblings > 1 && s.link.name ? ` [${s.link.name}]` : ""}${s.link.scope ? ` of ${s.link.scope.key}[${s.link.scope.index}]` : ""}`);
    function csCode() {
      const L = ["// entry point", `var r0 = await client.GetAsync(new Uri("${ROOT}"));`];
      trace.forEach((s, i) => {
        const p = `r${i}`, n = `r${i + 1}`, l = s.link;
        L.push("", `// follow ${via(s)} → GET ${path(s.to)}`);
        if (l.isForm) {
          L.push(`var ${n} = await client.GetAsync(new Uri(`, `    ${p}.Resource!.Links!.Keys.First(k => k.EndsWith("/form"))));`);
          return;
        }
        const find = `FindLink("${l.rel}"${l.siblings > 1 && l.name ? `, "${l.name}"` : ""})!`;
        if (l.scope) L.push(`var ${n} = await ${p}.Resource!.Embedded!["${l.scope.key}"]`, `    .ElementAt(${l.scope.index}).${find}`);
        else L.push(`var ${n} = await ${p}.Resource!`, `    .${find}`);
        if (l.templated) L.push("    .FollowGetAsync(client, new Dictionary<string, object>", '        { ["$top"] = 2 });');
        else L.push("    .FollowGetAsync(client);");
      });
      return L.join("\n");
    }
    function tsCode() {
      const L = ["// entry point", `const r0 = await hal.getResource<object>('${ROOT}');`];
      trace.forEach((s, i) => {
        const p = `r${i}`, n = `r${i + 1}`, l = s.link;
        L.push("", `// follow ${via(s)} → GET ${path(s.to)}`);
        if (l.isForm) {
          L.push(`const ${n} = await hal.getFormsResource(`, `    ${p}.body!.getFormLinkHrefs()[0]);`);
          return;
        }
        const find = `findLink('${l.rel}'${l.siblings > 1 && l.name ? `, '${l.name}'` : ""})!`;
        L.push(`const ${n} = await hal.getResource(`);
        if (l.scope) L.push(`    ${p}.body!.findEmbedded('${l.scope.key}')[${l.scope.index}]`, `      .${find}${l.templated ? ".fillTemplate({ $top: '2' })" : ".href"});`);
        else L.push(`    ${p}.body!.${find}`, `      ${l.templated ? ".fillTemplate({ $top: '2' })" : ".href"});`);
      });
      return L.join("\n");
    }
    function renderCode() {
      render(exCode, codeLang === "cs" ? csCode() : tsCode(), codeLang);
      const pre = exCode.querySelector("pre");
      if (pre) pre.scrollTop = pre.scrollHeight;
    }

    function follow(link) {
      if (!link || !link.target) return;
      trace.push({ to: link.target, link });
      show();
    }

    function show() {
      const key = current();
      const doc = DOCS[key];
      const links = linksOf(key);
      exUrl.textContent = `GET ${key}`;
      btnBack.disabled = trace.length === 0;
      stReq.textContent = String(trace.length + 1);
      stLinks.textContent = String(trace.length);

      // the document, with clickable hrefs
      const deco = (cls, text, index, code) => {
        if (cls === "s" && /"href":\s*$/.test(code.slice(Math.max(0, index - 12), index))) {
          const href = text.slice(1, -1);
          const l = links.find((x) => x.href === href && !x.isForm) || links.find((x) => x.href === href);
          if (!l || !l.target) return `<span class="jl dead" title="${esc(l ? l.why : "no captured response")}">${esc(text)}</span>`;
          return `<button class="jl" data-href="${esc(href)}" title="follow this link">${esc(text)}</button>`;
        }
        if (cls === "key" && /^"https?:\/\//.test(text)) {
          const rel = text.slice(1, -1);
          const l = links.find((x) => x.isForm && x.rel === rel);
          if (l && l.target) return `<button class="jl rel" data-rel="${esc(rel)}" title="the rel of a form link is the URL of its HAL-Forms document">${esc(text)}</button>`;
        }
        return undefined;
      };
      render(exJson, JSON.stringify(doc, null, 2), "json", deco);
      exJson.querySelector("pre").scrollTop = 0;

      // the link list
      let html = "", lastScope = "\u0000";
      links.forEach((l, i) => {
        const scope = l.scope ? `${l.scope.key}[${l.scope.index}]` : "_links";
        if (scope !== lastScope) {
          html += `<div class="lk group">${scope === "_links" ? "_links of this resource" : "_embedded." + scope + "._links"}</div>`;
          lastScope = scope;
        }
        const label = l.isForm ? "form" : l.rel;
        const meta = l.isForm ? "HAL-Forms document" : (l.name && l.name !== l.rel ? l.name : "");
        const small = l.isForm ? l.rel : l.href;
        html += `<button class="lk" data-i="${i}" ${l.target ? "" : "disabled"} title="${esc(l.target ? "follow" : l.why)}"><b>${esc(label)}</b><span>${esc(meta)}${l.templated ? " · templated" : ""}</span><small>${esc(small.replace(host, ""))}</small></button>`;
      });
      if (!links.some((l) => l.target)) html += `<div class="lk group">No further links in this document. Use back or reset.</div>`;
      exLinks.innerHTML = html;
      exLinks.scrollTop = 0;
      exCount.textContent = `${links.filter((l) => l.target).length} followable`;
      exLinks.onclick = (e) => {
        const b = e.target.closest("button.lk[data-i]");
        if (b) { stopTour(); follow(links[+b.dataset.i]); }
      };
      exJson.onclick = (e) => {
        const b = e.target.closest("button.jl");
        if (!b) return;
        stopTour();
        const l = b.dataset.rel ? links.find((x) => x.isForm && x.rel === b.dataset.rel)
          : links.find((x) => x.href === b.dataset.href && !x.isForm);
        follow(l);
      };
      renderCode();
    }

    langTabs.forEach((t) => t.addEventListener("click", () => {
      codeLang = t.dataset.tab === "x-ts" ? "ts" : "cs";
      renderCode();
    }));
    btnBack.addEventListener("click", () => { stopTour(); trace.pop(); show(); });
    btnReset.addEventListener("click", () => { stopTour(); trace = []; show(); });

    const tour = [
      { rel: "shop:Books", name: "GetList" },
      { rel: "self", scope: { key: "items", index: 1 } },
      { rel: "author" },
      "back",
      { rel: "https://api.example.com/Books/2/form", form: true },
    ];
    function stopTour() {
      if (tourTimer) { clearTimeout(tourTimer); tourTimer = null; }
      btnTour.classList.remove("on");
      btnTour.textContent = "▶ sample path";
    }
    function runTour(i) {
      if (i >= tour.length) { stopTour(); return; }
      const step = tour[i];
      if (step === "back") trace.pop();
      else {
        const l = linksOf(current()).find((x) =>
          step.form ? x.isForm : x.rel === step.rel && (!step.name || x.name === step.name) &&
            (step.scope ? x.scope && x.scope.key === step.scope.key && x.scope.index === step.scope.index : !x.scope));
        if (!l || !l.target) { stopTour(); return; }
        trace.push({ to: l.target, link: l });
      }
      show();
      tourTimer = setTimeout(() => runTour(i + 1), 1700);
    }
    btnTour.addEventListener("click", () => {
      if (tourTimer) { stopTour(); return; }
      trace = [];
      show();
      btnTour.classList.add("on");
      btnTour.textContent = "■ stop";
      tourTimer = setTimeout(() => runTour(0), 1300);
    });

    show();
  }

  /* ---------- feature grid ---------- */
  const features = [
    ["RESOURCES", "hal", "Resource state", "<code>Resource&lt;T&gt;</code> serializes <code>T</code> at the root of the object, next to <code>_links</code> and <code>_embedded</code>."],
    ["LINKS", "net", "ILinkFactory", "Creates links from action and controller names, including templated links."],
    ["HOME", "net", "Home resource", "<code>CreateForHomeEndpoint</code> links the actions of all controllers under curied rels such as <code>shop:Books</code>."],
    ["CURIES", "hal", "Curies", "A <code>curies</code> link expands compact rels. <code>CreateForHomeEndpointWithSwaggerUi</code> points it at Swagger UI."],
    ["EMBEDDED", "hal", "Embedded resources", "List endpoints embed their items, each with its own links. Clients read them with <code>Embedded</code> or <code>findEmbedded</code>."],
    ["PAGING", "net", "Paging links", "<code>CreateForListEndpointWithPaging</code> and the OData factory add <code>first</code>, <code>prev</code>, <code>next</code>, <code>last</code> and a <code>Page</code> with <code>currentPage</code> and <code>totalPages</code>."],
    ["ODATA", "net", "OData lists", "<code>IODataResourceFactory</code> creates paged list resources and paging links from the raw query options <code>$filter</code>, <code>$orderby</code>, <code>$top</code>, <code>$skip</code>."],
    ["HAL-FORMS", "hal", "Form templates", "<code>IFormFactory</code> creates templates with method, target and properties, pre-filled with the current values."],
    ["ANNOTATIONS", "net", "DataAnnotations", "<code>[Required]</code>, <code>[StringLength]</code>, <code>[Range]</code>, <code>[RegularExpression]</code>, <code>[DataType]</code> and others map to property metadata."],
    ["OPTIONS", "hal", "Enums and foreign keys", "Enums become inline options. <code>[ForeignKey]</code> with an <code>IForeignKeyLinkFactory</code> produces an options link."],
    ["CUSTOMIZE", "net", "Customization interfaces", "Hooks for the whole <code>FormsResource</code>, each property template and each property value, registered on the host builder."],
    ["NEGOTIATION", "net", "Accept header", "<code>UseAcceptHeaders()</code> adds <code>IAcceptHeaderFeature</code>. <code>HalControllerBase</code> produces <code>application/hal+json</code>."],
    ["VERSIONING", "net", "ApiVersion", "The factories take an <code>ApiVersion</code> for versioned links. The .NET client's <code>version</code> parameter adds <code>v=…</code> to the Accept headers."],
    ["JSON", "net", "System.Text.Json", "<code>AddHAL()</code> registers converters for resources and forms, <code>DateOnly</code>, <code>TimeOnly</code> and camel-cased enums."],
    ["HALCLIENT", "web", "IHalClient", "Typed <code>GetAsync&lt;T&gt;</code>, <code>PostAsync</code>, <code>PutAsync</code>, <code>DeleteAsync</code> and <code>SendAsync</code>."],
    ["FOLLOW", "web", "Follow extensions", "<code>FindLink(rel, name)</code> and <code>FollowGetAsync</code>, <code>FollowPostAsync</code>, <code>FollowPutAsync</code>, <code>FollowDeleteAsync</code> on <code>Link</code>."],
    ["TEMPLATES", "web", "URI templates", "<code>uriParameters</code> fill templated hrefs through <code>Tavis.UriTemplates</code>. The Angular client uses <code>fillTemplate</code>."],
    ["FACTORY", "web", "Named clients", "<code>IHalClientFactory</code> returns a client per name, each with its own <code>HttpClient</code> configuration."],
    ["ERRORS", "web", "Problem details", "Server errors are ASP.NET Core problem details. Both clients return them as <code>ProblemDetails</code>."],
    ["HALCLIENT.TS", "ng", "HalClient (Angular)", "<code>getResource</code>, <code>getListResource</code>, <code>getFormsResource</code> and the post, put and delete methods return an <code>HttpResponse</code> with a resource or <code>ProblemDetails</code>."],
    ["FORMS.TS", "ng", "Reactive and Signal Forms", "<code>FormService</code> and <code>SignalFormService</code> create forms with validators from the templates."],
    ["DATES", "ng", "Dates", "ISO date strings in payloads become <code>Date</code> objects. <code>toJSON</code> keeps the time zone offset when serializing."],
    ["TESTS", "hal", "Tests", "138 MSTest tests cover the factories, converters, the .NET client and an in-process end-to-end host."],
    ["AGENTS", "hal", "Copilot agents", "Three agents in <code>copilot-plugin/</code> for the server library, the .NET client and the Angular client."],
  ];  const grid = document.getElementById("feature-grid");
  if (grid) {
    grid.innerHTML = features.map(([tag, cat, title, text]) =>
      `<div class="feature ${cat} reveal"><span class="tagline">${tag}</span><h3>${title}</h3><p>${text}</p></div>`).join("");
    grid.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".feature");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
