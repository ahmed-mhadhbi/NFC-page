import brand from "@/config/brand.json";

export const dynamic = "force-static";

function escapeVCard(value: string) {
  return value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

export function GET() {
  const name = escapeVCard(brand.name);
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${name};;;;`,
    `FN:${name}`,
    `ORG:${name}`,
    `TEL;TYPE=WORK,VOICE:${brand.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${escapeVCard(brand.email)}`,
    `URL:${escapeVCard(brand.website)}`,
    "END:VCARD",
    "",
  ].join("\r\n");

  return new Response(card, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="dodo-prod.vcf"',
    },
  });
}
