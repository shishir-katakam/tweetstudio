import { setupWorkbench } from "./workbench.js?v=placements1";
import { authorPlatforms, publicHandle, identifyProfile, profilePhoto, localPhoto, rememberPhoto, forgetPhoto } from "./profile.js?v=folio2";
import {
  styles,
  platforms,
  dimensions, durationFor, ratios, targetSize,
  thumbnail,
  loadArt,
  loadAvatar,
  layout,
  render,
} from "./render.js?v=placements1";
import { exportSet } from "./export.js?v=placements1";
import { placementKey, placementLabel } from "./placements.js";
import { motions } from "./motion.js";
import { setupCreatorTools } from "./creator-tools.js?v=placements1";
import {openAttachment,releaseAttachment,draftMedia} from "./media.js";
const $ = (id) => document.getElementById(id);
const paths = {
  sun: "M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1 1 M18 18l1 1 M5 19l1-1 M18 6l1-1 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 6 0 0 1 16 0v2",
  photo: "M3 3h18v18H3z M3 17l5-5 4 4 3-3 6 6 M16 8h.01",
  swatches: "M3 4h6v14a3 3 0 1 1-6 0z M10 11l6-6 4 4-9 9 M13 16h8v5H6 M6 17h.01",
  tools: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 18h7 M17.5 14.5v7",
  captions: "M3 5h18v14H3z M6 11h5m2 0h5 M6 15h4m3 0h5",
  studio: "M4 4h7v7H4z M14 4h6v4h-6z M14 11h6v9h-6z M4 14h7v6H4z",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  folder: "M3 7V5h6l2 2h10v12H3z",
  film: "M4 7h16v13H4z M4 7l-1-4 16-2 1 5z M7 3l3 3 M12 2l3 3",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 17h.01",
  panel: "M3 4h18v16H3z M9 4v16",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  download: "M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4",
  sliders: "M4 6h8m4 0h4 M4 12h2m4 0h10 M4 18h10m4 0h2 M12 3v6 M8 9v6 M16 15v6",
  link: "M10 14l4-4 M8 16l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0 M16 8l1-1a4 4 0 1 1 6 6l-4 4a4 4 0 0 1-6 0",
  type: "M3 7V4h18v3 M12 4v16 M8 20h8",
  import: "M12 3v12 M7 10l5 5 5-5 M3 15v5h18v-5",
  square: "M4 4h16v16H4z",
  layers: "M7 3h14v14H7z M3 7v14h14",
  instagram:
    "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17.5 6.5h.01",
  ratio: "M3 5h18v14H3z M6 10V8h3 M18 14v2h-3",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  frame: "M8 3H3v5 M16 3h5v5 M21 16v5h-5 M3 16v5h5",
  left: "M14 6l-6 6 6 6",
  right: "M10 6l6 6-6 6",
  expand: "M14 3h7v7 M21 3l-7 7 M10 21H3v-7 M3 21l7-7",
  close: "M5 5l14 14 M19 5L5 19",
  check: "M4 12l5 5L20 6",
  globe:
    "M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0 M2 12h20 M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
    p = document.createElementNS(svg.namespaceURI, "path");
  Object.entries({
    viewBox: "0 0 24 24",
    class: "ico",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.65",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  }).forEach(([k, v]) => svg.setAttribute(k, v));
  p.setAttribute("d", paths[name]);
  svg.append(p);
  return svg;
}
document.querySelectorAll("[data-i]").forEach((el) => {
  const s = icon(el.dataset.i);
  if (el.id) s.id = el.id;
  el.replaceWith(s);
});
const defaultState = {
  text: "Ideas in orbit.\n\nStart with one clear point.\n\nGive each idea room to land.",
  author: "Studio Notes",
  handle: "@studionotes",
  platform: "Instagram",
  kind: "Carousel",
  size: platforms.Instagram.Carousel[0],
  motion: "fade",
  style: "orbit",
  sample: true, seconds:3, durations:{}, quality:"Standard",includeAudio:true,
};
let state = { ...defaultState },
  page = 0,
  plan,
  importRun = 0,
  controller,
  job,
  toastTimer;
const canvas = $("canvas"),
  modal = $("modal");
function elt(tag, txt, cls) {
  const e = document.createElement(tag);
  if (txt !== undefined) e.textContent = txt;
  if (cls) e.className = cls;
  return e;
}
function btn(txt, fn, cls = "btn") {
  const b = elt("button", txt, cls);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
function notice(t) {
  $("toast").textContent = t;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 3300);
}
function msg(t = "") {
  $("message").textContent = t;
  $("message").hidden = !t;
}
function open(title) {
  if (modal.open) modal.close();
  $("dialogTitle").textContent = title;
  const b = $("dialogBody");
  b.replaceChildren();
  modal.showModal();
  return b;
}
$("close").onclick = () => modal.close();
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
});
modal.addEventListener("close", () => {
  if (!modal.open && job) job.abort();
});
function mode(m) {
  document
    .querySelectorAll("[data-mode]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
  $("linkPanel").hidden = m !== "link";
  $("textPanel").hidden = m !== "text";
  msg();
  if (m === "text") {
    controller?.abort();
    importRun++;
    $("import").disabled = false;
  }
}
let ticket=0,previewTimer=0,slideElapsed=null;
function halt(){slideElapsed=null;clearInterval(previewTimer);previewTimer=0;state.attachment?.element?.pause?.();$('play').textContent='Play reel'}
function resetAsset(){halt();ticket++;releaseAttachment(state.attachment);delete state.attachment;$('file').value='';$('assetStatus').textContent=''}
async function attach(file){
  const n=++ticket;$('assetStatus').textContent='Opening media…';
  try{const asset=await openAttachment(file);if(n!==ticket){releaseAttachment(asset);return}
    halt();releaseAttachment(state.attachment);state.attachment=asset;$('mediaOptions').open=true;$('assetStatus').textContent='';paint()
  }catch(e){if(n===ticket)$('assetStatus').textContent=e.message}
}
$('file').onchange=()=>{const f=$('file').files[0];if(f)attach(f)};
$('removeAsset').onclick=()=>{resetAsset();paint()};
$('audio').onchange=()=>state.includeAudio=$('audio').checked;
function sourceMedia(){
  const box=$('sourceMedia');box.replaceChildren();(state.importedMedia||[]).forEach((m,i)=>{
    box.append(btn('Use post '+(m.videoUrl?'video ':'image ')+(i+1),async e=>{
      const n=++ticket,b=e.currentTarget;b.disabled=true;
      try{const r=await fetch('/api/asset?'+new URLSearchParams({url:m.videoUrl||m.url}));
        if(!r.ok)throw Error('Could not retrieve the original media.');
        const blob=await r.blob();if(n===ticket)await attach(new File([blob],'Post media '+(i+1),{type:blob.type}))
      }catch(e){if(n===ticket)$('assetStatus').textContent=e.message}finally{b.disabled=false}
    }))
  })
}
function redraw(){render(canvas,state,plan,page,1,null,$('safeGuides').checked,slideElapsed)}
function settings(){
  $("motionOptions").hidden = state.kind !== "Reel";
  for (const button of $("motionChoices").children) button.setAttribute("aria-pressed", button.dataset.motion === (state.motion || "fade"));
  $('timing').hidden=$('play').hidden=state.kind!=='Reel';$('quality').value=state.quality;
  const a=state.attachment;$('assetRow').hidden=!a;$('mediaName').textContent=a?.name||'';
  $('audioRow').hidden=a?.type!=='video';$('audio').checked=state.includeAudio;
  const k=plan.metrics[page].key;$('seconds').value=state.seconds;$('perSlide').value=state.durations?.[k]??'';
  $('perSlide').placeholder=state.seconds+' (default)';$('slideLabel').textContent='Slide '+(page+1)+' seconds';
  const total=plan.metrics.reduce((n,m)=>n+durationFor(state,m.key),0);
  $('runtime').textContent=plan.pages.length+' '+(plan.pages.length===1?'slide':'slides')+' · '+Number(total.toFixed(1))+' seconds total';
  $('fitNote').hidden=plan.metrics[page].px>=Math.min(plan.w,plan.h)*.029;
}
$('quality').onchange=()=>{state.quality=$('quality').value;paint()};
$('safeGuides').onchange=redraw;
function editSeconds(el,override){
  const v=el.value,n=Number(v);if(v&&!(n>=.5&&n<=60)){el.reportValidity();return}
  halt();if(override){state.durations={...state.durations};const k=plan.metrics[page].key;if(v)state.durations[k]=n;else delete state.durations[k]}
  else if(v)state.seconds=n;
  settings()
}
$('seconds').oninput=e=>{if(e.target.value&&e.target.validity.valid){state.seconds=Number(e.target.value);halt();$('runtime').textContent=Number(plan.metrics.reduce((n,m)=>n+durationFor(state,m.key),0).toFixed(1))+' seconds total'}};
$('perSlide').oninput=e=>{const k=plan.metrics[page].key;if(e.target.validity.valid){state.durations={...state.durations};if(e.target.value)state.durations[k]=Number(e.target.value);else delete state.durations[k];halt();$('runtime').textContent=Number(plan.metrics.reduce((n,m)=>n+durationFor(state,m.key),0).toFixed(1))+' seconds total'}};
$('seconds').onchange=()=>editSeconds($('seconds'),false);$('perSlide').onchange=()=>editSeconds($('perSlide'),true);
$('play').onclick=async()=>{
  if(previewTimer){halt();return}const a=state.attachment;
  if(a?.type==='video'){try{a.element.currentTime=0;a.element.loop=true;await a.element.play()}catch{notice('Could not play the clip.');return}}
  let sum=0;const ends=plan.metrics.map(m=>sum+=durationFor(state,m.key)*1000),start=performance.now();
  page=0;slideElapsed=0;paint();$('play').textContent='Pause';
  previewTimer=setInterval(()=>{
    const elapsed=performance.now()-start, i=ends.findIndex(t=>t>elapsed);
    if(i<0){halt();page=0;paint();return}
    slideElapsed=(elapsed-(i?ends[i-1]:0))/1000;
    if(page!==i){page=i;paint()}else redraw();
  },40);
};

function paint() {
  plan = layout(state);
  page = Math.min(page, plan.pages.length - 1);
  redraw(); settings();
  canvas.setAttribute(
    "aria-label",
    state.style + " design. " + plan.pages[page].join(" "),
  );
  $("counter").textContent = page + 1 + " / " + plan.pages.length;
  $("dimension").textContent = dimensions(state.size,state.quality).join(" × ")+" px";
  $("prev").disabled = page === 0;
  $("next").disabled = page + 1 >= plan.pages.length;
  bench.update();
}
let photoTimer, photoJob, photoController, photoVersion = 0, queuedPhoto;
function resetPhotoWork() {
  clearTimeout(photoTimer);
  photoVersion++;
  photoController?.abort();
  photoJob = queuedPhoto = null;
  $("photoFile").value = "";
  $("retryPhoto").hidden = true;
}
function showPhoto(message, retry = false) {
  const thumb = $("authorThumb");
  if (state.avatar && /^data:image\//.test(state.avatar)) {
    thumb.src = state.avatar;
    thumb.hidden = false;
  } else {
    thumb.hidden = true;
    thumb.removeAttribute("src");
  }
  $("photoStatus").textContent = message;
  $("retryPhoto").hidden = !retry;
}
function applyPhoto(work, loading, isUpload = false) {
  const version = photoVersion;
  const signal = (photoController = new AbortController()).signal;
  showPhoto(loading);
  photoJob = (async () => {
    try {
      const data = await work(signal);
      if (version !== photoVersion) return;
      if (!data || !await loadAvatar(data)) throw Error("Could not read this picture. Try another photo.");
      if (version !== photoVersion) return;
      state.avatar = data;
      state.sample = false;
      showPhoto(isUpload ? "Uploaded photo ready." : "Profile photo ready.");
      paint();
    } catch (error) {
      if (version === photoVersion) showPhoto(error.message, !!publicHandle(state.handle) && state.authorPlatform !== "Other");
    }
  })();
  return photoJob;
}
function prepareProfile(immediate = false) {
  resetPhotoWork();
  state.avatar = "";
  const platform = state.authorPlatform || state.platform;
  const handle = publicHandle(state.handle);
  showPhoto(platform === "Other" ? "Upload a photo for this account." : !handle ? "Enter the public username or upload a photo." : "Looking up public profile photo…");
  if (!handle) {
    if (state.handle.trim()) showPhoto("Enter a public username or paste a supported profile URL.");
    return;
  }
  state.authorPlatform = platform;
  queuedPhoto = () => applyPhoto(signal => profilePhoto(platform, handle, signal), "Looking up public profile photo…");
  if (immediate) void photoReady();
  else photoTimer = setTimeout(photoReady, 650);
}
async function photoReady() {
  clearTimeout(photoTimer);
  if (queuedPhoto) {
    const start = queuedPhoto;
    queuedPhoto = null;
    start();
  }
  if (photoJob) await photoJob;
  if (state.avatar) await loadAvatar(state.avatar);
}
function restorePhoto() {
  resetPhotoWork();
  if (state.avatar) {
    if (/^https:\/\//.test(state.avatar)) {
      const old = state.avatar;
      state.avatar = "";
      applyPhoto(async signal => {
        const r = await fetch("/api/asset?" + new URLSearchParams({url:old}), {signal});
        if (!r.ok) return profilePhoto(state.authorPlatform || state.platform, state.handle, signal);
        return localPhoto(await r.blob());
      }, "Loading saved photo…");
    } else showPhoto("Profile photo ready.");
  } else if (state.handle && !["@yourhandle","@studionotes"].includes(state.handle)) prepareProfile(true);
  else showPhoto("Enter a handle to load its public photo.");
}
$("authorPlatform").replaceChildren(...authorPlatforms.map(p => new Option(p, p)));
$("authorPlatform").onchange = () => {
  state.authorPlatform = $("authorPlatform").value;
  if (state.sample) { state.handle = ""; $("handle").value = ""; }
  prepareProfile();
  paint();
};
$("handle").onblur = () => { if (queuedPhoto) void photoReady(); };
$("retryPhoto").onclick = () => { prepareProfile(true); paint(); };
$("photoFile").onchange = () => {
  const file = $("photoFile").files[0];
  if (!file) return;
  resetPhotoWork();
  state.authorPlatform ||= state.platform;
  const owner = state.authorPlatform, handle = state.handle, remember = $("rememberPhoto").checked;
  applyPhoto(async () => {
    const data = await localPhoto(file);
    if (remember) await rememberPhoto(owner, handle, data).catch(() => notice("Photo works in this design. Browser storage is unavailable."));
    return data;
  }, "Preparing uploaded photo…", true);
};

$("forgetPhoto").onclick = async () => {
  const platform = state.authorPlatform || state.platform, handle = state.handle;
  if (!publicHandle(handle)) { notice("Enter the handle to forget."); return; }
  resetPhotoWork();
  try {
    await forgetPhoto(platform, handle);
    if ((state.authorPlatform || state.platform) === platform && state.handle === handle) {
      state.avatar = "";
      showPhoto("Remembered photo cleared.", platform !== "Other");
      paint();
    }
  } catch { notice("Browser storage is unavailable."); }
};
function sync() {
  $("authorPlatform").value = state.authorPlatform || state.platform;
  halt();sourceMedia();
  if (state.avatar)
    loadAvatar(state.avatar).then((ok) => {
      if (ok) paint();
    });
  document
    .querySelectorAll("[data-kind]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.kind === state.kind),
    );
  const pp = Object.keys(platforms).filter((p) => platforms[p][state.kind]);
  if (!pp.includes(state.platform)) state.platform = pp[0];
  $("platform").replaceChildren(...pp.map((p) => new Option(p, p)));
  $("platform").value = state.platform;
  const preset = platforms[state.platform][state.kind];
  if (!preset.includes(state.size)) state.size = preset[0];
  $("size").replaceChildren(
    ...preset.map(k => new Option(placementLabel(state.platform, state.kind, k) + " · " + ratios[k], k)),
  );
  $("size").value = state.size;
  const pi = icon(state.platform === "Instagram" ? "instagram" : "globe");
  pi.id = "platformIcon";
  $("platformIcon").replaceWith(pi);
  $("copy").value = state.text;
  $("author").value = state.author;
  $("handle").value = state.handle;
  paint();
  bench.gallery();
}
document
  .querySelectorAll("[data-mode]")
  .forEach((b) => (b.onclick = () => mode(b.dataset.mode)));
function setDestination(platform, kind, size, choices = {}) {
  state.placementSizes = {
    ...state.placementSizes,
    [placementKey(state.platform, state.kind)]: state.size,
    ...choices,
    [placementKey(platform, kind)]: size,
  };
  Object.assign(state, { platform, kind, size });
  page = 0;
  sync();
}
document.querySelectorAll("[data-kind]").forEach(button => {
  button.onclick = () => {
    const kind = button.dataset.kind;
    if (state.kind === kind) return;
    const platform = platforms[state.platform][kind] ? state.platform : Object.keys(platforms).find(p => platforms[p][kind]);
    setDestination(platform, kind, targetSize(state, platform, kind));
  };
});
$("platform").onchange = event => {
  const platform = event.target.value;
  setDestination(platform, state.kind, targetSize(state, platform, state.kind));
};
$("size").onchange = event => setDestination(state.platform, state.kind, event.target.value);
for (const [id, key] of [
  ["copy", "text"],
  ["author", "author"],
  ["handle", "handle"],
])
  $(id).oninput = (e) => {
    if (key === "text" && state.sample && state.author === defaultState.author && state.handle === defaultState.handle) {
      state.author = "";
      state.handle = "";
      $("author").value = state.author;
      $("handle").value = state.handle;
    }
    halt();state[key] = e.target.value;
    if (key === "handle") {
      const source = identifyProfile(e.target.value);
      if (source) {
        state.authorPlatform = $("authorPlatform").value = source.platform;
        state.handle = e.target.value = source.handle;
      } else state.authorPlatform ||= $("authorPlatform").value;
      prepareProfile();
    }
    state.sample = false;
    page = 0;
    paint();
  };
$("prev").onclick = () => {
  halt();page--;
  paint();
};
$("next").onclick = () => {
  halt();page++;
  paint();
};
$("expand").onclick = () => {
  const b = open("Design preview"),
    c = elt("canvas", undefined, "largepreview");
  render(c, state, plan, page);
  c.setAttribute("aria-label", canvas.getAttribute("aria-label"));
  b.append(c);
};
$("importForm").onsubmit = async (e) => {
  e.preventDefault();
  let u;
  try {
    u = new URL($("link").value);
  } catch {}
  const match = u?.pathname.match(
    /^\/(?:([A-Za-z0-9_]{1,15})\/status|i\/web\/status)\/(\d{1,20})(?:\/|$)/,
  );
  if (
    !u ||
    ![
      "x.com",
      "www.x.com",
      "twitter.com",
      "www.twitter.com",
      "mobile.twitter.com",
    ].includes(u.hostname) ||
    u.protocol !== "https:" ||
    !match
  ) {
    msg("Enter a public X or Twitter status link.");
    return;
  }
  controller?.abort();
  controller = new AbortController();
  const n = ++importRun;
  $("import").disabled = true;
  msg("Importing public post…");
  try {
    const r = await fetch(
      "/api/tweet?" +
        new URLSearchParams({ handle: match[1] || "i", id: match[2] }),
      { signal: controller.signal },
    );
    if (!r.ok)
      throw Error(
        "This post could not be imported. Check that it is public, or paste its text.",
      );
    const d = await r.json();
    if (typeof d.text !== "string" || !d.text.trim())
      throw Error("No readable post text was returned.");
    if (n !== importRun) return;
    resetAsset();state.durations={};Object.assign(state, {
      importedMedia:Array.isArray(d.media)?d.media:[],
      text: d.text,
      author: String(d.authorName || ""),
      handle: String(d.handle || ""),
      avatar: d.avatar || "",
      authorPlatform: "X",
      sourceUrl: "https://x.com/" + (match[1] || "i") + "/status/" + match[2],
      sample: false,
    });
    page = 0;
    mode("text");
    sync();
    restorePhoto();
    notice("Post imported");
  } catch (err) {
    if (n === importRun) msg(err.message);
  } finally {
    if (n === importRun) $("import").disabled = false;
  }
};
const key = "tweetstudio.designs.v1";
function read() {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(x)
      ? x.filter(
          (d) =>
            d &&
            typeof d.name === "string" &&
            typeof d.state?.text === "string" &&
            styles.some((s) => s.id === d.state.style) &&
            platforms[d.state.platform]?.[d.state.kind]?.includes(d.state.size),
        )
      : [];
  } catch {
    return [];
  }
}
function write(items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    notice("Device storage is unavailable or full.");
    return false;
  }
}
$("save").onclick = () => {
  if (!state.text.trim()) {
    notice("Add post text first.");
    return;
  }
  const b = open("Save design");
  b.append(
    elt(
      "p",
      "Saved designs are stored in this browser. Anyone using this browser profile can open them.",
    ),
  );
  const l = elt("label", "Design name"),
    i = elt("input", undefined, "dialoginput");
  l.htmlFor = i.id = "draftName";
  i.value = state.text.slice(0, 55);
  i.maxLength = 80;
  let saving=false;
  const save = async () => {
    const d = read();
    if (d.length >= 40) {
      notice("Remove a saved design before adding another.");
      return;
    }
    if (!i.value.trim()) {
      i.focus();
      return;
    }
    if(saving)return;saving=true;
    await photoReady();
    const id=crypto.randomUUID(),{attachment,...snapshot}=state;
    try {
      if(attachment)await draftMedia(id,'put',attachment.file);
      if(write([{id,name:i.value.trim(),state:snapshot,hasMedia:!!attachment},...read()])){
        modal.close();notice("Design saved on this device");
      }else if(attachment)await draftMedia(id,'delete');
    }catch{notice("Could not save the attachment. Check device storage and try again.")}
    finally{saving=false}
  };
  b.append(l, i, btn("Save design", save, "btn primary dialogactions"));
  i.onkeydown = (e) => {
    if (e.key === "Enter") save();
  };
  i.focus();
  i.select();
};
function saved() {
  const b = open("Saved designs"),
    list = read();
  if (!list.length)
    b.append(
      elt("p", "Save a design from the studio to find it here on this device."),
    );
  list.forEach((d) => {
    const row = elt("div", undefined, "studioitem"),
      label = elt("div");
    label.append(
      elt("strong", d.name),
      elt("small", d.state.platform + " · " + d.state.kind),
    );
    row.append(
      label,
      btn("Open", async () => {
        let media=null;
        try{if(d.hasMedia){const blob=await draftMedia(d.id,'get');if(!blob)throw Error();media=await openAttachment(blob)}}
        catch{notice('The saved media is unavailable. Opening text and settings.')}
        resetAsset();
        state = { ...defaultState, ...d.state,attachment:media };
        if (!state.authorPlatform && state.sourceUrl) state.authorPlatform = "X";
        restorePhoto();
        if(media)$("mediaOptions").open=true;
        page = 0;
        mode("text");
        sync();
        modal.close();
      }),
      btn("Remove", () => {
        const box = open("Remove design?");
        box.append(
          elt("p", d.name),
          btn("Remove from this device", () => {
            if (write(read().filter((i) => i.id !== d.id))) {if(d.hasMedia)draftMedia(d.id,"delete").catch(()=>{});saved()}
          }),
        );
      }),
    );
    b.append(row);
  });
}
$("saved").onclick = saved;
$("help").onclick = () => {
  const b = open("Studio guide");
  for (const [h, t] of [
    [
      "Bring in one source",
      "Import a public X link or choose Write text to edit the sample and author.",
    ],
    [
      "Choose the output",
      "Each bullet stays together. Attach a photo or video, set reel timing per slide, and select Standard, 2K or 4K export quality.",
    ],
    [
      "Export a platform pack",
      "Safe-area guides estimate where app controls sit. Overlays vary by device, placement and caption. Select one or more platforms in Export. Multiple files download together as a ZIP. LinkedIn carousels export as PDF.",
    ],
    [
      "Your drafts",
      "Edits and rendering stay in this tab. Save design stores a copy in this browser profile. Public post and profile lookups send their identifiers to the relevant services.",
    ],
  ])
    b.append(elt("h3", h), elt("p", t));
  const a = elt("a", "Open media composer", "btn");
  a.href = "/classic";
  b.append(a);
};
$("export").onclick = () => {
  if (!state.text.trim()) {
    notice("Add post text first.");
    return;
  }
  halt();
  const b = open("Export " + state.kind.toLowerCase()),
    targets = Object.keys(platforms).filter((p) => platforms[p][state.kind]),
    checks = [];
  const kind = state.kind;
  b.append(
    elt(
      "p",
      kind === "Reel"
        ? "Download a video at the selected resolution. Keep the studio tab visible during export. The file uses MP4 or WebM according to browser support."
        : "Choose the platforms to include. Multiple files download together as a ZIP.",
    ),
  );
  for (const p of targets) {
    const l = elt("label", undefined, "choice"),
      input = elt("input");
    input.type = "checkbox";
    input.checked = p === state.platform;
    input.value = p;
    checks.push(input);
    const size = targetSize(state,p,kind);
    l.append(
      input,
      document.createTextNode(
        p +
          " · " +
          placementLabel(p, kind, size) + " · " + ratios[size] + " · " + dimensions(size,state.quality).join(" × ") +
          (p === "LinkedIn" && kind === "Carousel" ? " · PDF" : ""),
      ),
    );
    b.append(l);
  }
  const pack = elt("input");
  pack.type = "checkbox";
  const packRow = elt("label", undefined, "choice");
  packRow.append(
    pack,
    document.createTextNode(
      "Include all supported formats (post, carousel and reel)",
    ),
  );
  b.append(elt("hr"), packRow);
  const status = elt("p"),
    go = btn(
      "Download export",
      async () => {
        const selected = checks.filter((x) => x.checked).map((x) => x.value);
        if (!selected.length) {
          status.textContent = "Choose at least one platform.";
          return;
        }
        go.disabled = true;
        checks.forEach((c) => (c.disabled = true));
        const ctrl = new AbortController();
        job = ctrl;
        try {
          await photoReady();
          ctrl.signal.throwIfAborted();
          await exportSet(
            { ...state },
            selected,
            ctrl.signal,
            (t) => (status.textContent = t),
            pack.checked,
          );
          job = null;
          modal.close();
          notice("Export downloaded");
        } catch (e) {
          if (!ctrl.signal.aborted) status.textContent = e.message;
        } finally {
          if (job === ctrl) job = null;
          go.disabled = false;
          checks.forEach((c) => (c.disabled = false));
        }
      },
      "btn primary",
    );
  status.setAttribute("role", "status");
  b.append(status, go);
};
for (const motion of motions) {
  const button = btn("", () => {
    halt();
    state.motion = motion.id;
    paint();
    $("play").click();
  }, "motion-choice");
  button.dataset.motion = motion.id;
  button.append(elt("strong", motion.name), elt("small", motion.detail));
  $("motionChoices").append(button);
}
setupCreatorTools({
  photoReady,
  getProject: () => ({ state, plan, page }),
  openTool: (title) => { halt(); redraw(); return open(title); },
  applySize: (platform, kind, size, choices) => {
    modal.close();
    setDestination(platform, kind, size, choices);
    bench.focusCanvas();
    notice(platform + " · " + placementLabel(platform, kind, size) + " applied");
  },
  elt, btn, notice,
});
const bench = setupWorkbench({
  styles, thumbnail, render, icon,
  getProject: () => ({state, plan, page}),
  setPage: next => { halt(); page = next; paint(); },
  setStyle: next => { halt(); state.style = next; paint(); bench.gallery(); },
});
const entry = new URLSearchParams(location.search).get("tool");
const presets = {
  "tweet-to-instagram": ["Instagram", "Post", "Portrait"],
  "x-to-instagram": ["Instagram", "Carousel", "Portrait"],
  "tweet-to-reel": ["Instagram", "Reel", "Vertical"],
  "linkedin-carousel-maker": ["LinkedIn", "Carousel", platforms.LinkedIn.Carousel[0]],
  "pinterest-pin-maker": ["Pinterest", "Post", "Pin"],
  "youtube-shorts-maker": ["YouTube", "Reel", "Vertical"],
};
if (Object.hasOwn(presets, entry))
  [state.platform, state.kind, state.size] = presets[entry];
sync();
Promise.all([loadArt(), document.fonts.ready])
  .then(() => {
    paint();
    bench.gallery(true);
  })
  .catch(() => notice("Some artwork could not load. Reload to retry."));

document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href="/classic"]');
  if (!a || state.sample || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  try {
    sessionStorage.setItem(
      "tweetstudio.composer-input",
      JSON.stringify({
        text: state.text,
        author: state.author,
        handle: state.handle,
        sourceUrl: state.sourceUrl || "",
        authorPlatform: state.authorPlatform || state.platform,
        avatar: state.avatar || "",
      }),
    );
    e.preventDefault();
    location.assign("/classic#from-studio");
  } catch {}
});
