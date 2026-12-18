// Build a local tile pyramid from GTADB.ORG's CC BY 4.0 daytime map layer.
// Pass the path to maps/tiles/6/day (with zooms 3 and 4) as the first argument.
// Run with sharp installed. See public/credits.txt.
const sharp = require("sharp");
const fs = require("node:fs");
const src = process.argv[2];
const out = "public/atlas";
fs.mkdirSync(out, { recursive: true });
const clamp = (x) => Math.min(1, Math.max(x, 0));
const mix = (a, b, k) => a + (b - a) * k;
// Classify the source's water, vegetation, building and street colors
// into our night palette, blending the transitions at street edges.
function paint(pixels) {
  for (let i = 0; i < pixels.length; i += 3) {
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    const wet = clamp((g - r - 41) / 25) * clamp((b - g + 9) / 14);
    const woods = clamp((g - r - 10) / 22) * clamp((g - b + 10) / 16);
    const roof = clamp((b - r - 13) / 17);
    const value = (g - 164) * 0.52;
    let a = mix(47 + value - 13 * roof, 26 + value * 0.45, woods);
    let c = mix(46 + value - 6 * roof, 66 + value * 0.65, woods);
    let d = mix(76 + value - 4 * roof, 72 + value * 0.52, woods);
    const beach = clamp((r - b - 12) / 28) * clamp((r - 149) / 45);
    a = mix(a, 127, beach);
    c = mix(c, 105, beach);
    d = mix(d, 129, beach);
    const road = clamp((r - 168) / 41) * clamp((g - 167) / 31);
    const hwy = clamp((r - b - 2) / 16);
    a = mix(a, 181 + hwy * 56, road);
    c = mix(c, 175 + hwy * 16, road);
    d = mix(d, 216 - hwy * 37, road);
    const shallows = clamp((g - 143) / 38);
    pixels[i] = mix(a, 9 + shallows * 5, wet);
    pixels[i + 1] = mix(c, 21 + shallows * 25, wet);
    pixels[i + 2] = mix(d, 43 + shallows * 28, wet);
  }
}
async function build() {
  for (const z of [3, 4]) {
    const extent = 2 ** (z - 3),
      width = 17 * extent,
      height = 22 * extent;
    const base = [];
    for (let y = extent; y < extent + height / 4; y++)
      for (let x = extent; x < extent + width / 4; x++) {
        const tiles = [];
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const input =
              src +
              "/" +
              z +
              "/" +
              z +
              "," +
              (y * 4 + j) +
              "," +
              (x * 4 + i) +
              ".jpg";
            if (fs.existsSync(input))
              tiles.push({ input, left: 256 * i, top: 256 * j });
          }
        const pixels = await sharp({
          create: {
            width: 1024,
            height: 1024,
            channels: 3,
            background: "#2f90b0",
          },
        })
          .composite(tiles)
          .removeAlpha()
          .raw()
          .toBuffer();
        paint(pixels);
        const map = sharp(pixels, {
          raw: { width: 1024, height: 1024, channels: 3 },
        });
        const dest = out + "/" + z + "-" + x + "-" + y + ".webp";
        await map.clone().webp({ quality: 92 }).toFile(dest);
        if (z === 3)
          base.push({
            input: await map.resize(384).png().toBuffer(),
            left: (x - extent) * 384,
            top: (y - extent) * 384,
          });
      }
    if (z === 3)
      await sharp({
        create: {
          width: 1920,
          height: 2304,
          channels: 3,
          background: "#09152b",
        },
      })
        .composite(base)
        .webp({ quality: 93 })
        .toFile(out + "/state.webp");
  }
}
build();
