// IDs also appear in saved designs. Labels describe the placement in the destination app.
const frames = {
  Portrait: [1080, 1350, "4:5"], Photo: [1080, 1440, "3:4"], Square: [1080, 1080, "1:1"],
  Story: [1080, 1920, "9:16"], Vertical: [1080, 1920, "9:16"], Landscape: [1600, 900, "16:9"],
  "Feed wide": [1080, 566, "1.91:1"], Wide: [1200, 628, "1.91:1"], Pin: [1000, 1500, "2:3"],
  "Link preview": [1200, 630, "1.91:1"], "Wide ad card": [800, 418, "1.91:1"],
  "Square ad card": [800, 800, "1:1"], A4: [1240, 1754, "1:√2"], Letter: [1224, 1584, "17:22"],
};

export const sizes = Object.fromEntries(Object.entries(frames).map(([id, [w, h]]) => [id, [w, h]]));
export const ratios = Object.fromEntries(Object.entries(frames).map(([id, frame]) => [id, frame[2]]));
export const pdfPagePoints = { A4: [595.276, 841.890], Letter: [612, 792] };

// The first placement is the studio default for a new design in each format.
// Shared ratios are intentional. In particular, full-screen vertical video is 9:16.
const destinations = {
  Instagram: {
    Post: { Portrait: "Portrait feed", Photo: "Full-height photo", Square: "Square feed", "Feed wide": "Wide feed", Story: "Story" },
    Carousel: { Portrait: "Portrait carousel", Photo: "Full-height carousel", Square: "Square carousel", "Feed wide": "Wide carousel" },
    Reel: { Vertical: "Full-screen Reel" },
  },
  Facebook: {
    Post: { Portrait: "Portrait feed", Square: "Square feed", "Link preview": "Link preview", Landscape: "Landscape photo", Story: "Story", Wide: "Wide feed" },
    Carousel: { Square: "Square cards", Portrait: "Portrait photo set" },
    Reel: { Vertical: "Full-screen Reel" },
  },
  LinkedIn: {
    Post: { Wide: "Landscape feed", Portrait: "Portrait feed", Square: "Square feed", Landscape: "Widescreen photo" },
    Carousel: { A4: "A4 document", Letter: "US Letter document", Portrait: "Portrait slides", Square: "Square slides", Wide: "Landscape slides" },
    Reel: { Vertical: "Vertical video", Portrait: "Portrait feed video", Square: "Square feed video", Landscape: "Widescreen feed video" },
  },
  Pinterest: {
    Post: { Pin: "Standard Pin", Square: "Square Pin" },
    Carousel: { Pin: "Portrait Pin cards", Square: "Square Pin cards" },
    Reel: { Vertical: "Full-screen video Pin", Pin: "Portrait video Pin", Square: "Square video Pin" },
  },
  X: {
    Post: { Landscape: "Landscape timeline photo", Square: "Square timeline photo", Photo: "Portrait timeline photo" },
    Carousel: { Landscape: "Wide multi-image post", Square: "Square multi-image post", "Wide ad card": "Wide carousel ad", "Square ad card": "Square carousel ad" },
    Reel: { Vertical: "Vertical video", Landscape: "Widescreen timeline video", Square: "Square timeline video" },
  },
  Threads: {
    Post: { Portrait: "Portrait thread photo", Square: "Square thread photo", Landscape: "Wide thread photo" },
    Carousel: { Portrait: "Portrait photo set", Square: "Square photo set", Landscape: "Wide photo set" },
    Reel: { Vertical: "Vertical thread video" },
  },
  TikTok: {
    Post: { Vertical: "Full-screen photo", Square: "Square photo" },
    Carousel: { Vertical: "Full-screen photo carousel", Square: "Square photo carousel", Wide: "Wide carousel ad" },
    Reel: { Vertical: "Full-screen video" },
  },
  YouTube: {
    Post: { Square: "Community image" },
    Carousel: { Square: "Community image set" },
    Reel: { Vertical: "Vertical Short", Square: "Square Short" },
  },
};

export const platforms = Object.fromEntries(Object.entries(destinations).map(([platform, formats]) =>
  [platform, Object.fromEntries(Object.entries(formats).map(([kind, placements]) => [kind, Object.keys(placements)]))]));

export function placementLabel(platform, kind, size) {
  return destinations[platform]?.[kind]?.[size] || size;
}

export function placementKey(platform, kind) {
  return platform + "/" + kind;
}

export function targetSize(state, platform, kind) {
  const options = platforms[platform]?.[kind];
  if (!options) return null;
  if (platform === state.platform && kind === state.kind && options.includes(state.size)) return state.size;
  const saved = state.placementSizes?.[placementKey(platform, kind)];
  return options.includes(saved) ? saved : options[0];
}
