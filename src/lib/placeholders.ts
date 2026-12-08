function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const accents = ["#2f6fed", "#1f5e3b", "#14233b", "#8a6232", "#3d6d8c", "#5d4d86"];

export function placeholderSvg(input: { name: string; category: string; line1: string; line2: string; index: number }) {
  const accent = accents[input.index % accents.length];
  const category = escapeXml(input.category.toUpperCase());
  const line1 = escapeXml(input.line1);
  const line2 = escapeXml(input.line2);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="750" height="810" viewBox="0 0 750 810" role="img" aria-label="Placeholder advertisement for ${escapeXml(input.name)}">
  <rect width="750" height="810" fill="#fffcf8"/>
  <rect x="36" y="36" width="678" height="738" rx="20" fill="#ffffff" stroke="#e6e0d6"/>
  <rect x="36" y="36" width="678" height="12" fill="${accent}"/>
  <text x="72" y="128" fill="${accent}" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="3.5">PLACEHOLDER</text>
  <text x="72" y="188" fill="#7d8794" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="2.4">${category}</text>
  <text x="72" y="330" fill="#14233b" font-family="Georgia, serif" font-size="64">${line1}</text>
  <text x="72" y="408" fill="#14233b" font-family="Georgia, serif" font-size="64">${line2}</text>
  <rect x="72" y="470" width="84" height="3" fill="${accent}"/>
  <text x="72" y="560" fill="#5c6570" font-family="Arial, Helvetica, sans-serif" font-size="24">Your finished advertisement</text>
  <text x="72" y="598" fill="#5c6570" font-family="Arial, Helvetica, sans-serif" font-size="24">will replace this card.</text>
  <text x="72" y="700" fill="#14233b" font-family="Arial, Helvetica, sans-serif" font-size="20">Last Stop Mail</text>
</svg>`;
}
