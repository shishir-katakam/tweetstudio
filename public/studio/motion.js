export const motions = [
  { id: "fade", name: "Soft fade", detail: "A quiet dissolve" },
  { id: "dispatch", name: "News desk", detail: "Sliding news panel" },
  { id: "kinetic", name: "Kinetic type", detail: "Staggered line entrances" },
  { id: "terminal", name: "Terminal", detail: "Typed lines and a cursor" },
  { id: "focus", name: "Spotlight", detail: "Centered zoom and a time bar" },
];
const clamp = (n) => Math.max(0, Math.min(1, n));
const easeOut = (n) => 1 - (1 - clamp(n)) ** 3;

export function reelTextRect(rect, motion) {
  if (motion !== "dispatch" && motion !== "focus") return rect;
  const inset = Math.min(rect.w, rect.h) * (motion === "dispatch" ? .055 : .035);
  return { x: rect.x + inset, y: rect.y + inset, w: rect.w - 2 * inset, h: rect.h - 2 * inset };
}

// A paused frame always shows the full slide. Entrances finish within a third
// of each slide so even a half-second slide has time to show its whole point.
export function drawReelText(c, { rect, lines, start, step, px, style, motion, elapsed, duration }) {
  const paused = elapsed == null;
  const progress = paused ? 1 : clamp(elapsed / duration);
  const enter = paused ? 1 : clamp(elapsed / Math.min(.55, duration / 3));
  const { x, y, w, h } = rect;
  c.save();
  if (motion === "dispatch") {
    const pad = Math.min(w, h) * .045;
    c.save();
    c.globalAlpha *= .86;
    c.fillStyle = style.color;
    c.fillRect(x - pad, start - pad / 2, (w + 2 * pad) * easeOut(enter), step * lines.length + pad);
    c.restore();
    c.fillStyle = style.base;
  }
  if (motion === "focus") {
    c.save();
    c.fillStyle = style.color;
    c.globalAlpha *= .30;
    c.fillRect(x, y + h, w, Math.max(2, h * .006));
    c.restore();
    c.fillRect(x, y + h, w * progress, Math.max(2, h * .006));
  }
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  if (motion === "focus") {
    c.translate(x + w / 2, y + h / 2);
    const scale = .90 + .10 * easeOut(enter);
    c.scale(scale, scale);
    c.translate(-(x + w / 2), -(y + h / 2));
    c.textAlign = "center";
  }
  const alpha = c.globalAlpha;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], lineY = start + i * step;
    let left = x, top = lineY, copy = line;
    if (motion === "kinetic") {
      const delay = .45 * i / Math.max(1, lines.length - 1);
      const show = easeOut((enter - delay) / (1 - delay));
      top += .55 * px * (1 - show);
      c.globalAlpha = alpha * show;
    } else if (motion === "terminal") {
      if (enter < 1) {
        const letters = Array.from(line);
        const visible = clamp(enter * lines.length - i);
        copy = letters.slice(0, Math.floor(letters.length * visible)).join("");
        if (visible > 0 && visible < 1) copy += "▍";
      }
    } else if (motion === "dispatch") {
      c.globalAlpha = alpha * easeOut(enter);
      left += (1 - easeOut(enter)) * w * .12;
    } else if (motion === "focus") {
      left = x + w / 2;
    } else {
      c.globalAlpha = alpha * (.55 + .45 * easeOut(enter));
    }
    c.fillText(copy, left, top, w);
  }
  c.restore();
}
