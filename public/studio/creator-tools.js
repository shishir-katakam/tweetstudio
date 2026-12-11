import { layout, render, platforms, sizes, ratios, targetSize, dimensions, durationFor } from "./render.js?v=placements1";
import { placementKey, placementLabel } from "./placements.js";
import { download, raster } from "./export.js?v=placements1";

function timestamp(ms) {
  const pad = (n, width) => String(n).padStart(width, "0");
  return pad(Math.floor(ms / 3600000), 2) + ":" + pad(Math.floor(ms / 60000) % 60, 2)
    + ":" + pad(Math.floor(ms / 1000) % 60, 2) + "," + pad(ms % 1000, 3);
}
export function subtitleFile(state, plan) {
  let elapsed = 0;
  return plan.pages.map((lines, index) => {
    const start = elapsed;
    elapsed += Math.round(durationFor(state, plan.metrics[index].key) * 1000);
    return [index + 1, timestamp(start) + " --> " + timestamp(elapsed), lines.join(" ")].join("\r\n");
  }).join("\r\n\r\n") + "\r\n";
}
function preview(canvas, state, plan, index) {
  const scale = 440 / Math.max(plan.w, plan.h);
  render(canvas, state, plan, index, 1, [Math.round(plan.w * scale), Math.round(plan.h * scale)]);
}
export function setupCreatorTools({ photoReady, getProject, openTool, applySize, elt, btn, notice }) {
  document.getElementById("resizeTool").onclick = () => {
    const { state, page } = getProject(), box = openTool("Platform resizer");
    const choices = {};
    let kind = state.kind;
    const formatSwitch = elt("div", undefined, "segments resize-formats");
    formatSwitch.setAttribute("role", "group");
    formatSwitch.setAttribute("aria-label", "Compare output formats");
    const help = elt("p", undefined, "resize-note");
    const grid = elt("div", undefined, "resize-grid");

    function platformCard(platform, presets) {
      const key = placementKey(platform, kind);
      let size = choices[key] || targetSize(state, platform, kind);
      const card = elt("section", undefined, "resize-option");
      const title = elt("h3", platform), image = elt("canvas");
      title.id = "resize-" + platform.toLowerCase();
      card.setAttribute("aria-labelledby", title.id);
      image.setAttribute("aria-hidden", "true");
      const frame = elt("div", undefined, "mini-frame");
      frame.append(image);
      const measure = elt("small", undefined, "resize-measure");
      const apply = btn("Apply", () => applySize(platform, kind, size, choices), "btn resize-apply");
      function paintCard() {
        const variant = { ...state, platform, kind, size }, plan = layout(variant);
        preview(image, variant, plan, Math.min(page, plan.pages.length - 1));
        const native = sizes[size].join(" × "), output = dimensions(size, state.quality).join(" × ");
        measure.textContent = ratios[size] + " · " + native + " px";
        if (output !== native) measure.append(elt("span", state.quality + " export · " + output + " px"));
        apply.setAttribute("aria-label", "Apply " + platform + " " + placementLabel(platform, kind, size));
        card.dataset.current = String(platform === state.platform && kind === state.kind && size === state.size);
      }
      card.append(title, frame);
      if (presets.length === 1) {
        card.append(elt("span", placementLabel(platform, kind, size), "only-placement"));
      } else {
        const picker = elt("div", undefined, "placement-picker"), select = elt("select");
        const value = elt("span", placementLabel(platform, kind, size));
        value.setAttribute("aria-hidden", "true");
        select.setAttribute("aria-label", platform + " placement");
        for (const id of presets) select.add(new Option(placementLabel(platform, kind, id) + " · " + ratios[id], id));
        select.value = size;
        select.onchange = () => {
          size = choices[key] = select.value;
          value.textContent = placementLabel(platform, kind, size);
          paintCard();
        };
        picker.append(value, select);
        card.append(picker);
      }
      card.append(measure, apply);
      paintCard();
      return card;
    }

    function showFormat(next) {
      kind = next;
      for (const button of formatSwitch.children)
        button.setAttribute("aria-pressed", String(button.textContent === kind));
      help.textContent = kind === "Reel"
        ? "Full-screen video uses 9:16 on several platforms. Each preview fits the text around that platform’s controls."
        : "Choose placements, then apply one to the canvas. Your choices also carry into multi-platform exports.";
      grid.replaceChildren(...Object.entries(platforms)
        .filter(([, formats]) => formats[kind])
        .map(([platform, formats]) => platformCard(platform, formats[kind])));
    }
    for (const format of ["Post", "Carousel", "Reel"])
      formatSwitch.append(btn(format, () => showFormat(format), "resize-format"));
    box.append(formatSwitch, help, grid);
    showFormat(kind);
  };

  document.getElementById("coverTool").onclick = async () => {
    await photoReady();
    const { state, plan: original, page } = getProject(), box = openTool("Reel cover maker");
    const label = elt("label", "Cover headline"), headline = elt("textarea", undefined, "dialoginput");
    headline.id = label.htmlFor = "cover-headline";
    headline.rows = 2;
    headline.maxLength = 240;
    headline.value = original.pages[page].join(" ").slice(0, 240);
    const formatLabel = elt("label", "Cover ratio"), select = elt("select", undefined, "dialoginput");
    select.id = formatLabel.htmlFor = "cover-ratio";
    for (const size of ["Vertical", "Portrait", "Square"]) select.add(new Option(ratios[size], size));
    const image = elt("canvas", undefined, "cover-preview");
    const project = () => {
      const size = select.value;
      const variant = { ...state, kind: "Reel", size, text: headline.value.trim() };
      return { variant, plan: layout(variant, size, "Reel", variant.platform, true) };
    };
    const save = btn("Download cover PNG", async () => {
      const output = elt("canvas"), { variant, plan } = project();
      save.disabled = true;
      try {
        render(output, variant, plan, 0, 1, dimensions(variant.size, state.quality));
        download(await raster(output), "tweet-studio-cover-" + variant.size.toLowerCase() + ".png");
      } catch (error) { notice(error.message); }
      finally { output.width = output.height = 1; save.disabled = !headline.value.trim(); }
    }, "btn primary");
    const paint = () => {
      const { variant, plan } = project();
      preview(image, variant, plan, 0);
      save.disabled = !headline.value.trim();
    };
    headline.oninput = select.onchange = paint;
    box.append(label, headline, formatLabel, select, image, save);
    paint();
  };

  document.getElementById("subtitleTool").onclick = () => {
    const { state } = getProject(), box = openTool("Subtitle exporter");
    const size = targetSize(state, state.platform, "Reel");
    const reel = { ...state, kind: "Reel", size }, plan = layout(reel);
    const srt = subtitleFile(reel, plan), sample = elt("pre", srt, "srt-preview");
    box.append(elt("p", "One subtitle cue per reel slide, using its selected duration."), sample,
      btn("Download SRT", () => download(new Blob([srt], { type: "application/x-subrip;charset=utf-8" }),
        "tweet-studio-" + state.platform.toLowerCase() + ".srt"), "btn primary"));
  };
}
