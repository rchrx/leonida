const atlas = new Map();
function load(key, refresh) {
  let tile = atlas.get(key);
  if (!tile) {
    tile = new Image();
    tile.src = import.meta.env.BASE_URL + "atlas/" + key + ".webp";
    atlas.set(key, tile);
    if (atlas.size > 38) atlas.delete(atlas.keys().next().value);
  }
  if (!tile.complete) tile.onload = refresh;
  return tile.complete && tile.naturalWidth ? tile : null;
}

// Map units are meters. The full state overview is replaced by local
// high-resolution tiles as they arrive, without changing the projection.
export function paintTiles(ctx, { x, y, s }, { w, h }, refresh) {
  const state = load("state", refresh);
  const edge = ctx.canvas.width / w;
  const areaW = w / s,
    areaH = h / s;
  const px = x - areaW / 2 + 16384,
    py = 16384 - y - areaH / 2;
  const z = s * edge > 0.32 ? 4 : 3;
  const span = z === 3 ? 4096 : 2048;
  const first = z === 3 ? 1 : 2;
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  function place(tile, i, j, width, height) {
    const X = (a) => Math.round((a - px) * s * edge) / edge,
      Y = (a) => Math.round((a - py) * s * edge) / edge;
    ctx.drawImage(tile, X(i), Y(j), X(i + width) - X(i), Y(j + height) - Y(j));
  }
  if (state) place(state, 4096, 4096, 20480, 24576);
  if (s * edge > 0.09 && (areaW * areaH) / (span * span) < 22) {
    for (
      let i = Math.max(first, Math.floor(px / span));
      i < Math.min(first * 5 + 1, (px + areaW) / span);
      i++
    ) {
      for (
        let j = Math.max(first, Math.floor(py / span));
        j < Math.min(first * 6 + 1, (py + areaH) / span);
        j++
      ) {
        const tile = load(z + "-" + i + "-" + j, refresh);
        if (tile && state) place(tile, i * span, j * span, span, span);
      }
    }
  }
  ctx.restore();
  return !!state;
}
