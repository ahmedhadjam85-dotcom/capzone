// صور مؤقتة مرسومة بـ SVG. صاحب المحل يبدلها من لوحة التحكم.
function svgToUri(svg) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export function hatImage(color = "#e10600") {
  return svgToUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <rect width="300" height="300" fill="#141414"/>
    <path d="M70 190 C70 110 110 80 150 80 C190 80 230 110 230 190 Z" fill="${color}"/>
    <path d="M220 190 H275 Q287 190 282 200 Q268 210 220 206 Z" fill="${color}"/>
    <path d="M76 170 H224" stroke="#fff" stroke-opacity=".4" stroke-width="4"/>
    <circle cx="150" cy="80" r="7" fill="#fff"/>
    <text x="150" y="260" text-anchor="middle" font-size="16" fill="#666" font-family="Arial">صورة مؤقتة</text>
  </svg>`);
}

export function perfumeImage(color = "#e10600") {
  return svgToUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <rect width="300" height="300" fill="#141414"/>
    <rect x="125" y="50" width="50" height="34" rx="6" fill="#fff"/>
    <rect x="138" y="84" width="24" height="16" fill="#888"/>
    <rect x="95" y="100" width="110" height="130" rx="18" fill="${color}"/>
    <rect x="115" y="140" width="70" height="44" rx="6" fill="#fff" fill-opacity=".15"/>
    <text x="150" y="168" text-anchor="middle" font-size="18" fill="#fff" font-family="Arial Black">CZ</text>
    <text x="150" y="262" text-anchor="middle" font-size="16" fill="#666" font-family="Arial">صورة مؤقتة</text>
  </svg>`);
}

// صورة افتراضية لأي منتج ما عندوش صورة
export function placeholderFor(category) {
  return category === "perfumes" ? perfumeImage() : hatImage();
}

export const PLACEHOLDER_PRODUCTS = [
  { id: "demo-1", name: "قبعة كلاسيك", description: "قبعة قطنية مريحة بتصميم بسيط.", price: 1800, category: "hats", image_url: hatImage("#e10600"), is_available: true },
  { id: "demo-2", name: "قبعة سبور", description: "خفيفة ومناسبة للاستعمال اليومي.", price: 2200, category: "hats", image_url: hatImage("#2b2b2b"), is_available: true },
  { id: "demo-3", name: "قبعة ستريت", description: "ستايل عصري بلمسة جريئة.", price: 2500, category: "hats", image_url: hatImage("#8a0400"), is_available: true },
  { id: "demo-4", name: "عطر ريد نايت", description: "عطر قوي بثبات عالٍ للمساء.", price: 4500, category: "perfumes", image_url: perfumeImage("#e10600"), is_available: true },
  { id: "demo-5", name: "عطر بلاك أوديسي", description: "رائحة فاخرة هادئة للمناسبات.", price: 5200, category: "perfumes", image_url: perfumeImage("#333"), is_available: true },
  { id: "demo-6", name: "عطر وايت بريز", description: "منعش وخفيف للاستعمال اليومي.", price: 3800, category: "perfumes", image_url: perfumeImage("#b9b9b9"), is_available: true },
];