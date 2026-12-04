import { CONFIG } from "./config.js";
import { placeholderFor } from "./placeholders.js";

export function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function formatPrice(n) {
  return `${Number(n).toLocaleString("en-US")} ${CONFIG.currency}`;
}

export function safeImage(p) {
  return p.image_url || placeholderFor(p.category);
}

export function productCard(p) {
  return `
  <article class="card reveal">
    <div class="card-img"><img src="${escapeHtml(safeImage(p))}" alt="${escapeHtml(p.name)}" loading="lazy" width="300" height="300"></div>
    <div class="card-body">
      <h3 class="card-name">${escapeHtml(p.name)}</h3>
      <p class="card-desc">${escapeHtml(p.description)}</p>
      <div class="card-price">${formatPrice(p.price)}</div>
      <button class="btn btn-red" type="button" data-add="${escapeHtml(p.id)}">أضف إلى طلبي</button>
    </div>
  </article>`;
}

export function skeletonCards(n = 3) {
  return Array.from({ length: n }, () =>
    `<div class="skeleton"><div class="sk-img"></div><div class="sk-line"></div><div class="sk-line short"></div></div>`
  ).join("");
}

export function showToast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 1900);
}