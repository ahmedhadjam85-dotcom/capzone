import { CONFIG } from "./config.js";

const KEY = "capzone_cart";

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
function save(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  window.dispatchEvent(new Event("cart:changed"));
}

export const Cart = {
  items: read,
  add(product) {
    const items = read();
    const found = items.find((i) => i.id === product.id);
    if (found) found.qty = Math.min(found.qty + 1, CONFIG.maxQtyPerItem);
    else items.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      category: product.category,
      qty: 1,
    });
    save(items);
  },
  setQty(id, qty) {
    const q = Math.min(qty, CONFIG.maxQtyPerItem);
    save(read().map((i) => (i.id === id ? { ...i, qty: q } : i)).filter((i) => i.qty > 0));
  },
  remove(id) { save(read().filter((i) => i.id !== id)); },
  clear() { save([]); },
  count() { return read().reduce((n, i) => n + i.qty, 0); },
  total() { return read().reduce((s, i) => s + i.qty * i.price, 0); },
};
