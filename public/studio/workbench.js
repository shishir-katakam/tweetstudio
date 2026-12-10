// Workspace controls operate on the editor's current document and layout.
export function setupWorkbench({styles, thumbnail, render, getProject, setPage, setStyle, openDialog, icon}) {
  const $ = id => document.getElementById(id);
  const cache = new Map();
  function build(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function selectPanel(id) {
    $("bench").dataset.panel = id;
    document.querySelectorAll(".compact-nav button").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.panel === id));
    });
  }
  document.querySelectorAll(".compact-nav button").forEach(b => b.onclick = () => selectPanel(b.dataset.panel));
  function card(style, catalog) {
    const {state} = getProject();
    const b = build("button", "template");
    b.type = "button";
    b.setAttribute("aria-pressed", String(state.style === style.id));
    b.setAttribute("aria-label", style.name + " · " + style.family);
    b.onclick = () => {
      if (catalog) $("modal").close();
      selectPanel("preview");
      setStyle(style.id);
      const onPhone = matchMedia("(max-width:840px)").matches;
      if (onPhone) document.querySelector('.compact-nav button[data-panel="preview"]').focus({preventScroll:true});
      else if (!catalog) $("cards").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    };
    const shape = catalog ? "landscape" : "portrait", key = style.id + "/" + shape;
    let proof = cache.get(key);
    if (!proof) {
      proof = build("canvas");
      thumbnail(proof, style, shape);
      cache.set(key, proof);
    }
    const wrap = build("span", "specimen"), c = build("canvas");
    c.width = proof.width;
    c.height = proof.height;
    c.setAttribute("aria-hidden", "true");
    c.getContext("2d").drawImage(proof, 0, 0);
    wrap.append(c);
    b.append(wrap, build("strong", "", style.name), build("small", "", style.family));
    if (style.id === state.style) {
      const tick = build("span", "tick");
      tick.append(icon("check"));
      b.append(tick);
    }
    return b;
  }
  function gallery(refresh = false) {
    if (refresh) cache.clear();
    const {plan, state} = getProject();
    const featured = styles.slice(0, 6);
    if (!featured.some(s => s.id === state.style)) featured[5] = plan.style;
    $("cards").replaceChildren(...featured.map(s => card(s, false)));
    $("styleCount").textContent = String(featured.length);
    $("allTemplates").replaceChildren(icon("grid"), document.createTextNode("Browse all " + styles.length + " styles"));
  }
  function catalog() {
    const body = openDialog("Template library");
    const filter = build("div", "catalog-filter"), search = build("input"), family = build("select");
    search.type = "search";
    search.placeholder = "Search templates";
    search.setAttribute("aria-label", "Search templates");
    family.setAttribute("aria-label", "Style family");
    family.add(new Option("All families", ""));
    [...new Set(styles.map(s => s.family))].sort().forEach(f => family.add(new Option(f, f)));
    filter.append(search, family);
    const results = build("p", "results"), grid = build("div", "catalog cards");
    results.setAttribute("role", "status");
    function refresh() {
      const query = search.value.trim().toLowerCase();
      const found = styles.filter(s => (!family.value || family.value === s.family)
        && (s.name + " " + s.family).toLowerCase().includes(query));
      results.textContent = found.length ? found.length + (found.length === 1 ? " style" : " styles")
        : "No matching styles. Try a different name or family.";
      grid.replaceChildren(...found.map(s => card(s, true)));
    }
    search.oninput = family.onchange = refresh;
    body.append(filter, results, grid);
    refresh();
    search.focus();
  }
  $("allTemplates").onclick = $("navTemplates").onclick = catalog;
  const slidePick = build("select"), pickLabel = build("label", "", "Edit timing for slide");
  pickLabel.htmlFor = slidePick.id = "timingSlide";
  $("timing").querySelector("h3").after(pickLabel, slidePick);
  slidePick.onchange = () => setPage(Number(slidePick.value));
  function update() {
    const {state, plan, page} = getProject();
    $("sample").textContent = plan.style.name;
    $("contextLabel").textContent = state.platform + " · " + state.kind;
    document.querySelector(".inkdot").style.backgroundColor = plan.style.base;
    const total = plan.pages.length, first = Math.max(0, Math.min(page - 3, total - 7));
    const strip = $("filmstrip"), fragment = document.createDocumentFragment();
    const wasFocused = strip.contains(document.activeElement);
    for (let i = first; i < Math.min(first + 7, total); i++) {
      const b = build("button", "slide-tile"), c = build("canvas");
      const copy = plan.pages[i].join(" ");
      b.title = copy;
      b.setAttribute("aria-label", "Slide " + (i + 1) + " of " + total + ". " + copy);
      b.setAttribute("aria-pressed", String(i === page));
      b.onclick = () => setPage(i);
      c.setAttribute("aria-hidden", "true");
      const scale = 142 / Math.max(plan.w, plan.h);
      render(c, state, plan, i, 1, [Math.round(plan.w * scale),Math.round(plan.h * scale)]);
      b.append(c, build("span", "", String(i + 1)));
      fragment.append(b);
    }
    strip.replaceChildren(fragment);
    if (wasFocused) strip.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    if (state.kind === "Reel") {
      if (slidePick.options.length !== total)
        slidePick.replaceChildren(...plan.pages.map((_, i) => new Option("Slide " + (i+1), String(i))));
      slidePick.value = String(page);
    }
  }
  return {gallery, update, selectPanel};
}
