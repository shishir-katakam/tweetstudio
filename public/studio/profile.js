import { draftMedia } from "./media.js";
export const authorPlatforms = ["Instagram", "X", "LinkedIn", "Facebook", "Threads", "TikTok", "YouTube", "Pinterest", "GitHub", "Bluesky", "Other"];
const validHandle = /^[\p{L}\p{N}_][\p{L}\p{M}\p{N}_.-]{0,99}$/u;
export function publicHandle(value) {
  const clean = String(value || "").trim().replace(/^@/, "");
  return validHandle.test(clean) ? clean : "";
}
const profileHosts = new Map([
  ["x.com","X"], ["twitter.com","X"], ["instagram.com","Instagram"], ["facebook.com","Facebook"],
  ["linkedin.com","LinkedIn"], ["threads.net","Threads"], ["threads.com","Threads"],
  ["tiktok.com","TikTok"], ["youtube.com","YouTube"], ["pinterest.com","Pinterest"],
  ["github.com","GitHub"], ["bsky.app","Bluesky"],
]);
export function identifyProfile(value) {
  let url;
  try { url = new URL(value.trim()); } catch { return null; }
  const platform = profileHosts.get(url.hostname.replace(/^www\./, ""));
  if (!platform || url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (platform === "LinkedIn" && ["in","company"].includes(parts[0])) parts.shift();
  if (platform === "Bluesky" && parts[0] === "profile") parts.shift();
  if (parts.length !== 1) return null;
  const handle = publicHandle(parts[0]);
  return handle ? {platform, handle:"@" + handle} : null;
}
function photoKey(platform, handle) {
  return "author-photo:" + platform + ":" + publicHandle(handle).toLowerCase();
}
export async function rememberPhoto(platform, handle, data) {
  if (publicHandle(handle)) await draftMedia(photoKey(platform, handle), "put", new Blob([data], {type:"text/plain"}));
}
export async function forgetPhoto(platform, handle) {
  if (publicHandle(handle)) await draftMedia(photoKey(platform, handle), "delete");
}
export async function profilePhoto(platform, handle, signal) {
  const clean = publicHandle(handle);
  if (!clean) return "";
  const saved = await draftMedia(photoKey(platform, clean), "get").catch(() => null);
  signal?.throwIfAborted();
  if (saved) return saved.text();
  if (platform === "Other") throw Error("Upload a photo for this account.");
  const query = new URLSearchParams({ platform, handle: clean });
  const response = await fetch("/api/profile-avatar?" + query, { signal });
  if (!response.ok) throw Error("Public photo unavailable. Retry or upload a photo.");
  const { avatar } = await response.json();
  if (!/^data:image\/(jpeg|png|gif|webp|avif);base64,/.test(avatar)) throw Error("Invalid profile photo.");
  return avatar;
}
export async function localPhoto(file) {
  if (!file || !/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type) || !file.size || file.size > 10 * 1024 * 1024)
    throw Error("Choose a JPG, PNG, WebP, AVIF or GIF under 10 MB.");
  const image = new Image(), url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    if (!side) throw Error("Photo could not be read.");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 320;
    canvas.getContext("2d").drawImage(image, (image.naturalWidth-side)/2, (image.naturalHeight-side)/2, side, side, 0, 0, 320, 320);
    return canvas.toDataURL("image/png");
  } finally { URL.revokeObjectURL(url); }
}
