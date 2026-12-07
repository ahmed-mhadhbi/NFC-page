import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import jsQR from "jsqr";
import sharp from "sharp";

const brand = JSON.parse(await readFile(new URL("../config/brand.json", import.meta.url), "utf8"));
const names = [
  "dodo-qr.svg",
  "dodo-qr-2048.png",
  "dodo-qr-white.svg",
  "dodo-qr-branded.svg",
  "dodo-business-card.svg",
];

for (const name of names) {
  test(`${name} decodes to the configured HTTPS destination`, async () => {
    const file = await readFile(new URL(`../public/qr/${name}`, import.meta.url));
    const image = sharp(file, { density: 360 });
    if (name.endsWith(".png")) {
      const metadata = await image.metadata();
      assert.equal(metadata.width, 2048);
      assert.equal(metadata.height, 2048);
    }

    const { data, info } = await image
      .flatten({ background: "#fff" })
      .resize({ width: 900 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const code = jsQR(new Uint8ClampedArray(data), info.width, info.height, { inversionAttempts: "dontInvert" });
    assert.equal(code?.data, brand.qrDestination);
  });
}
