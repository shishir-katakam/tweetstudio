import { layout, render, platforms, sizes, ratios, targetSize, dimensions, durationFor } from "./render.js?v=motion1";
import { download, raster } from "./export.js?v=motion1";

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
    const grid = elt("div", undefined, "resize-grid");
    for (const [platform, formats] of Object.entries(platforms)) {
      if (!formats[state.kind]) continue;
      const size = targetSize(state, platform, state.kind);
      const variant = { ...state, platform, size }, plan = layout(variant);
      const card = btn("", () => applySize(platform, size), "resize-option");
      const image = elt("canvas");
      preview(image, variant, plan, Math.min(page, plan.pages.length - 1));
      const frame = elt("span", undefined, "mini-frame");
      frame.append(image);
      card.append(frame, elt("strong", platform), elt("small", ratios[size] + " · " + sizes[size].join(" × ")));
      grid.append(card);
    }
    box.append(elt("p", "Choose a frame to apply it to this design."), grid);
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
