import { Cart } from "./cart.js";
import { escapeHtml, formatPrice, safeImage, showToast } from "./ui.js";
import { buildWhatsAppUrl, sendOrderEmail } from "./orders.js";
import { WILAYAS } from "./wilayas.js";

const itemsBox = document.getElementById("itemsBox");
const form = document.getElementById("orderForm");
const formError = document.getElementById("formError");
const submitBtn = document.getElementById("submitBtn");
const SAVED_KEY = "capzone_customer";

// ملء قائمة الولايات
const wilayaSelect = form.elements.wilaya;
WILAYAS.forEach((w) => wilayaSelect.add(new Option(w, w)));

// استرجاع آخر معلومات كتبها الزبون (في جهازه فقط)
try {
  const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "{}");
  ["firstName", "lastName", "phone", "wilaya", "commune", "address"].forEach((k) => {
    if (saved[k] && form.elements[k]) form.elements[k].value = saved[k];
  });
} catch { /* تجاهل */ }

function renderItems() {
  const items = Cart.items();

  if (items.length === 0) {
    itemsBox.innerHTML = `
      <div class="empty">
        <p>ما اخترت حتى منتج بعد.</p>
        <a href="index.html" class="btn btn-red">تصفح المنتجات</a>
      </div>`;
    form.style.display = "none";
    return;
  }

  form.style.display = "";
  itemsBox.innerHTML =
    items.map((i) => `
      <div class="item">
        <img src="${escapeHtml(safeImage(i))}" alt="${escapeHtml(i.name)}">
        <div>
          <div class="item-name">${escapeHtml(i.name)}</div>
          <div class="item-price">${formatPrice(i.price)} × ${i.qty}</div>
          <div class="item-sub">${formatPrice(i.price * i.qty)}</div>
        </div>
        <div class="item-side">
          <div class="qty">
            <button type="button" data-inc="${escapeHtml(i.id)}" aria-label="زيادة">+</button>
            <span>${i.qty}</span>
            <button type="button" data-dec="${escapeHtml(i.id)}" aria-label="نقصان">−</button>
          </div>
          <button type="button" class="item-remove" data-del="${escapeHtml(i.id)}">حذف</button>
        </div>
      </div>`).join("") +
    `<div class="total"><span>المجموع</span><span>${formatPrice(Cart.total())}</span></div>`;
}

itemsBox.addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const del = e.target.closest("[data-del]");
  const find = (id) => Cart.items().find((i) => String(i.id) === id);

  if (inc) { const it = find(inc.dataset.inc); if (it) Cart.setQty(it.id, it.qty + 1); }
  if (dec) { const it = find(dec.dataset.dec); if (it) Cart.setQty(it.id, it.qty - 1); }
  if (del) { const it = find(del.dataset.del); if (it) Cart.remove(it.id); }
  if (inc || dec || del) renderItems();
});

form.addEventListener("input", (e) => e.target.classList.remove("invalid"));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.textContent = "";

  const f = new FormData(form);
  if (f.get("website")) return; // بوت

  let ok = true;
  form.querySelectorAll("[required]").forEach((el) => {
    const bad = !el.value.trim();
    el.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) { formError.textContent = "عبّي كل الخانات المطلوبة."; return; }

  const phone = String(f.get("phone")).replace(/[\s.\-]/g, "");
  if (!/^(\+?213|0)[5-7]\d{8}$/.test(phone)) {
    form.elements.phone.classList.add("invalid");
    formError.textContent = "رقم الهاتف غير صحيح (مثال: 0550123456).";
    return;
  }

  const items = Cart.items();
  if (items.length === 0) { formError.textContent = "طلبك فارغ."; return; }

  const order = {
    firstName: f.get("firstName").trim(),
    lastName: f.get("lastName").trim(),
    phone,
    wilaya: f.get("wilaya"),
    commune: f.get("commune").trim(),
    address: f.get("address").trim(),
    notes: f.get("notes").trim(),
    items,
    total: Cart.total(),
  };

  const waUrl = buildWhatsAppUrl(order);
  if (!waUrl) {
    formError.textContent = "رقم واتساب المتجر لم يُضف بعد (js/config.js).";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "جاري التحضير...";

  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify({
      firstName: order.firstName, lastName: order.lastName, phone: order.phone,
      wilaya: order.wilaya, commune: order.commune, address: order.address,
    }));
  } catch { /* تجاهل */ }

  // الإيميل ما يوقفش الطلب إذا فشل
  Promise.resolve(sendOrderEmail(order)).catch((err) => console.warn("Email failed:", err));

  Cart.clear();
  showToast("جاري فتح واتساب...");
  window.location.href = waUrl;
});

renderItems();