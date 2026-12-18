import { paintTiles } from "./tiles";
import geo from "./basemap.json";
import districts from "./districts.json";

export const themes = {
  Midnight: {
    sea: "#09152b",
    shallows: "#0c6386",
    coast: "#4dd2eb",
    grid: "#86caff0c",
    land: "#25283f",
    urban: "#363558",
    vegetation: "#1a3540",
    wetland: "#1b3847",
    sand: "#505263",
    minor: "#777599",
    major: "#bab3da",
    track: "#4a5968",
    path: "#415467",
    casing: "#141828",
  },
  Sunset: {
    sea: "#211734",
    shallows: "#452347",
    coast: "#e2619d",
    grid: "#ff97ef10",
    land: "#412b4e",
    urban: "#573251",
    vegetation: "#272340",
    wetland: "#382451",
    sand: "#b9707a",
    minor: "#ae6d87",
    major: "#ffb877",
    track: "#826080",
    path: "#69567b",
    casing: "#241630",
  },
  Daylight: {
    sea: "#519fbd",
    shallows: "#78c7d4",
    coast: "#c2f2f5",
    grid: "#ccfbff14",
    land: "#c7cebe",
    urban: "#d2ccd4",
    vegetation: "#82bc9a",
    wetland: "#7cb9ac",
    sand: "#f1dfb6",
    minor: "#f9fbfd",
    major: "#fff7d2",
    track: "#e8eee3",
    path: "#d8e6d2",
    casing: "#acacac",
  },
};

function makePath(lines, closed = false) {
  const path = new Path2D();
  for (const line of lines) {
    let x = line[0],
      y = line[1];
    path.moveTo(x, -y);
    for (let i = 2; i < line.length; i += 2) {
      x += line[i];
      y += line[i + 1];
      path.lineTo(x, -y);
    }
    if (closed) path.closePath();
  }
  return path;
}
const land = makePath(geo.land.flat(), true);
const zones = Object.entries(geo.landcover).map(([k, v]) => [
  k,
  makePath(v.flat(), true),
]);
const paths = makePath(geo.paths);
const roads = Object.fromEntries(
  Object.entries(geo.roads).map(([k, v]) => [k, makePath(v)]),
);

export function drawMap(canvas, { x, y, s }, { w, h }, theme, refresh) {
  const ratio = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(w * ratio) ||
    canvas.height !== Math.round(h * ratio)
  ) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext("2d"),
    t = themes[theme];
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = t.sea;
  ctx.fillRect(0, 0, w, h);
  const tiles =
    theme === "Midnight" && paintTiles(ctx, { x, y, s }, { w, h }, refresh);
  const ox = w / 2 - x * s,
    oy = h / 2 + y * s;
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  ctx.lineJoin = ctx.lineCap = "round";
  function stroke(p, color, width, opacity = 1) {
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = width / s;
    ctx.stroke(p);
    ctx.globalAlpha = 1;
  }
  const f = Math.min(1.8, Math.sqrt(s * 10));
  if (tiles) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.globalCompositeOperation = "screen";
    ctx.shadowColor = t.shallows;
    ctx.shadowBlur = 34 * ratio;
    ctx.fillStyle = "black";
    ctx.fill(land, "evenodd");
    ctx.restore();
    stroke(land, t.coast, 1.1 * f, 0.69);
  } else {
    ctx.fillStyle = t.land;
    ctx.shadowColor = t.shallows;
    ctx.shadowBlur = ratio * 58 * f;
    ctx.fill(land, "evenodd");
    ctx.shadowBlur = ratio * 14 * f;
    ctx.fill(land, "evenodd");
    ctx.shadowBlur = 0;
    stroke(land, t.coast, 2.2 * f, 0.8);
  }
  const grid = 2 ** Math.round(Math.log2(88 / s)) * s;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = t.grid;
  for (let a = ox % grid; a < w; a += grid)
    ctx.fillRect(Math.round(a), 0, 1, h);
  for (let b = oy % grid; b < h; b += grid)
    ctx.fillRect(0, Math.round(b), w, 1);
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  if (tiles) return;
  ctx.fillStyle = t.land;
  ctx.fill(land, "evenodd");
  ctx.save();
  ctx.clip(land, "evenodd");
  for (const [k, p] of zones) {
    ctx.fillStyle = t[k];
    ctx.fill(p, "evenodd");
  }
  ctx.restore();
  const major = Math.max(1.15, Math.min(20, 1.22 + s * 7.5));
  const minor = Math.max(0.6, Math.min(12, 0.61 + s * 4.2));
  stroke(paths, t.path, minor * 0.63);
  stroke(roads.track, t.track, minor * 0.93);
  stroke(roads.minor, t.casing, minor + 1.1, 0.68);
  stroke(roads.minor, t.minor, minor);
  stroke(roads.major, t.casing, major + Math.max(1.1, major * 0.28));
  stroke(roads.major, t.major, major);
}

const cities = districts.filter((d) => d.imp === "major");
const local = districts.filter(
  (d) => d.imp === "local" && d.name !== "Leonida",
);
const mid = [
  "Grayson",
  "Lake Leonida",
  "Capri",
  "Key Lento",
  "Gellhorn",
  "Southwind",
  "Hamlet",
  "Belville",
  "Emerald Springs",
  "VCIA",
  "Buckskin Swamp",
  "Port Vice City",
  "Rusty Town",
  "Moreau",
  "Millport",
  "Abismo Key",
  "Bonanza",
  "Big Pine",
  "North Mariana County",
  "Bayside",
  "Peacock Bay",
  "Zephyr Islands",
  "Crude Islands",
  "Little Hardin Island",
  "Leaf Links",
  "Maroon Key",
];

export const project = ({ x, y, s }, { w, h }, p) => ({
  left: w / 2 + (p.x - x) * s,
  top: h / 2 + (y - p.y) * s,
});
export function getLabels(view, size) {
  const { s } = view,
    labels = [];
  for (const d of [...cities, ...local]) {
    const major = d.imp === "major";
    if (!major && s < (mid.includes(d.name) ? 0.082 : 0.228)) continue;
    if (major && s > 0.35) continue;
    const { left, top } = project(view, size, d);
    const name = d.name.replace("Mount Kalaga National Park", "Mount Kalaga");
    const font = major ? Math.min(s * 45 + 14, 25) : Math.min(11 + s * 8, 16);
    const big = major && ["Vice City", "Port Gellhorn"].includes(name);
    const width = name.length * (big ? 0.78 : major ? 0.76 : 0.79) * font;
    if (
      left < width * 0.46 ||
      top < 20 ||
      left > size.w - width * 0.42 ||
      top > size.h - 18
    )
      continue;
    if (top < 86 && (left > size.w - 240 - width * 0.5 || left < 60)) continue;
    if (
      labels.some(
        (l) =>
          Math.abs(l.left - left) < (width + l.width) / 2 + 18 &&
          Math.abs(l.top - top) < 46,
      )
    )
      continue;
    labels.push({ left, top, name, major, big, width, font });
  }
  return labels;
}

// Keep markers at their actual coordinates. At small scales, show the
// highest-ranked marker in each collision area. Zoom reveals the rest.
export function layout(view, size, items, labels, selected) {
  const points = [];
  const s = view.s;
  const gap =
    items.length <= 115
      ? 35
      : size.w < 600
        ? Math.max(34, 53 - 50 * s)
        : Math.max(36, Math.min(85, 95 - 135 * s));
  const grid = new Map();
  for (const p of selected ? [selected, ...items] : items) {
    const { left, top } = project(view, size, p);
    if (p !== selected) {
      if (left < 18 || top < 18 || left > size.w - 18 || top > size.h - 18)
        continue;
      if (
        (left > size.w - 245 && top < 85) ||
        (left > size.w - 86 && top > size.h - 255) ||
        (left < 138 && top > size.h - 75)
      )
        continue;
    }
    const col = Math.floor(left / gap),
      row = Math.floor(top / gap);
    let blocked = false;
    for (let dx = -1; dx <= 1 && !blocked; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        const nearby = grid.get((row + dy) * 10000 + col + dx);
        if (
          nearby?.some(
            (q) => (q.left - left) ** 2 + (q.top - top) ** 2 < gap ** 2,
          )
        ) {
          blocked = true;
          break;
        }
      }
    if (blocked) continue;
    if (
      p !== selected &&
      items.length > 35 &&
      s < 0.45 &&
      labels.some(
        (l) =>
          Math.abs(l.left - left) < l.width / 2 + 16 &&
          Math.abs(l.top - top) < 24,
      )
    )
      continue;
    const q = { left, top, p },
      key = row * 10000 + col;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(q);
    points.push(q);
  }
  return points;
}
