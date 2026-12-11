// Workspace controls operate on the editor's current document and layout.
export function setupWorkbench({styles, thumbnail, render, getProject, setPage, setStyle, icon}) {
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
  function focusCanvas() {
    selectPanel("preview");
    const preview = $("preview");
    preview.focus({ preventScroll: true });
    const bounds = preview.getBoundingClientRect();
    if (bounds.top < 0 || bounds.top >= window.innerHeight)
      preview.scrollIntoView({ behavior: "instant", block: "start" });
  }
  function card(style) {
    const {state} = getProject();
    const b = build("button", "template");
    b.type = "button";
    b.setAttribute("aria-pressed", String(state.style === style.id));
    b.setAttribute("aria-label", style.name + " · " + style.family);
    b.onclick = () => {
      setStyle(style.id);
      focusCanvas();
    };
    const shape = "landscape", key = style.id;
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
  let expanded = false;
  const search = $("templateSearch"), family = $("templateFamily"), browse = $("allTemplates");
  [...new Set(styles.map(s => s.family))].sort().forEach(f => family.add(new Option(f, f)));
  function gallery(refresh = false) {
    if (refresh) cache.clear();
    const {plan, state} = getProject();
    const query = search.value.trim().toLowerCase();
    const list = expanded ? styles.filter(s =>
      (!family.value || family.value === s.family) &&
      (s.name + " " + s.family).toLowerCase().includes(query)
    ) : styles.slice(0, 6);
    if (!expanded && !list.some(s => s.id === state.style)) list[list.length - 1] = plan.style;
    $("cards").replaceChildren(...list.map(card));
    browse.setAttribute("aria-expanded", String(expanded));
    browse.replaceChildren(icon(expanded ? "close" : "grid"), document.createTextNode(
      expanded ? "Show featured" : "Browse all " + styles.length + " styles"));
    $("catalogFilters").hidden = !expanded;
    $("catalogCount").textContent = list.length ? list.length + (list.length === 1 ? " style" : " styles") : "No matching styles.";
  }
  browse.onclick = () => {
    expanded = !expanded;
    gallery();
    if (expanded) search.focus({preventScroll:true});
  };
  search.oninput = family.onchange = () => gallery();
  const slidePick = build("select"), pickLabel = build("label", "", "Edit timing for slide");
  pickLabel.htmlFor = slidePick.id = "timingSlide";
  $("timing").querySelector("h3").after(pickLabel, slidePick);
  slidePick.onchange = () => setPage(Number(slidePick.value));
  function update() {
    const {state, plan, page} = getProject();
    $("sample").textContent = plan.style.name;
    $("contextLabel").textContent = state.platform + " · " + state.kind;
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
  return {gallery, update, selectPanel, focusCanvas};
}
