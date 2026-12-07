import { mkdir, readFile, writeFile } from "node:fs/promises";
import QRCode from "qrcode";

const brand = JSON.parse(await readFile(new URL("../config/brand.json", import.meta.url), "utf8"));
const output = new URL("../public/qr/", import.meta.url);
const printImage = new URL("../DODO-PROD-QR-PRINT.png", import.meta.url);
const quietZone = 4;
const correction = "H";
const destination = new URL(brand.qrDestination);
if (destination.protocol !== "https:") throw new Error("The QR destination must use HTTPS.");

const { modules } = QRCode.create(brand.qrDestination, { errorCorrectionLevel: correction });
const size = modules.size + quietZone * 2;
let modulePath = "";
for (let row = 0; row < modules.size; row++) {
  for (let column = 0; column < modules.size; column++) {
    if (modules.get(row, column)) {
      modulePath += `M${column + quietZone} ${row + quietZone}h1v1h-1z`;
    }
  }
}

function escapeXml(input) {
  return input.replace(/[<>&"']/g, (character) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  })[character]);
}

const name = escapeXml(brand.name);
const address = escapeXml(brand.qrDestination.replace(/^https:\/\//i, "").replace(/\/$/, ""));
const accent = escapeXml(brand.theme.accent);
const black = "#08080A";
const qrShape = `<path fill="#000" shape-rendering="crispEdges" d="${modulePath}"/>`;
const whitePanel = `<rect width="${size}" height="${size}" fill="#fff"/>`;
const svg = (content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${content}</svg>\n`;
const brandedWidth = size + 8;
const branded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${brandedWidth} ${size + 17}">
  <title>${name} QR code</title>
  <rect width="${brandedWidth}" height="${size + 17}" fill="${black}"/>
  <path fill="${accent}" d="M4 5h3v3H4z"/>
  <text x="9" y="8" fill="#fff" font-family="Arial,sans-serif" font-size="3.4" font-weight="bold">${name}</text>
  <g transform="translate(4 11)">${whitePanel}${qrShape}</g>
  <rect x="4" y="${size + 13}" width="${size}" height=".55" fill="${accent}"/>
</svg>\n`;

const card = `<svg xmlns="http://www.w3.org/2000/svg" width="85mm" height="55mm" viewBox="0 0 85 55">
  <title>${name} · Business card</title>
  <rect width="85" height="55" fill="white"/>
  <rect x="1.5" y="1.5" width="82" height="52" fill="${black}"/>
  <path fill="${accent}" d="M7 9h6v1.2H7z"/>
  <g font-family="Arial,Helvetica,sans-serif">
    <text x="7" y="21" fill="#fff" font-size="6" font-weight="bold" letter-spacing="-.27">${name}</text>
    <text x="7" y="29" fill="#cacaca" font-size="2.75">Scan to discover our work</text>
    <text x="7" y="46" fill="${accent}" font-size="2.6">${address}</text>
  </g>
  <path stroke="#525254" stroke-width=".22" d="M7 39h39"/>
  <g transform="translate(51 13) scale(${28 / size})">${whitePanel}${qrShape}</g>
  <rect x="51" y="43" width="28" height=".5" fill="${accent}"/>
</svg>\n`;

await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(new URL("dodo-qr.svg", output), svg(qrShape)),
  writeFile(new URL("dodo-qr-white.svg", output), svg(whitePanel + qrShape)),
  writeFile(new URL("dodo-qr-branded.svg", output), branded),
  writeFile(new URL("dodo-business-card.svg", output), card),
  QRCode.toBuffer(brand.qrDestination, {
    type: "png",
    width: 2048,
    margin: quietZone,
    errorCorrectionLevel: correction,
    color: { dark: "#000000", light: "#FFFFFF" },
  }).then((buffer) => Promise.all([
    writeFile(new URL("dodo-qr-2048.png", output), buffer),
    writeFile(printImage, buffer),
  ])),
]);

console.log(`Generated QR files for ${brand.qrDestination} in public/qr/ and DODO-PROD-QR-PRINT.png.`);
