import { Cart } from "./cart.js";
import { escapeHtml, formatPrice, showToast } from "./ui.js";
import { buildWhatsAppUrl, sendOrderEmail } from "./orders.js";

const itemsBox = document.getElementById("itemsBox");
const form = document.getElementById("orderForm");
const formError = document.getElementById("formError");
const submitBtn = document.getElementById("submitBtn");
const SAVED_KEY = "capzone_customer";

try {
  const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "{}");
  ["firstName", "lastName", "phone", "wilaya", "commune"].forEach((k) => {
    if (saved[k] && form.elements[k]) form.elements[k].value = saved[k];
  });
} catch {}

function renderItems() {
  const items = Cart.items();

  if (items.length === 0) {
    itemsBox.innerHTML = `
      <li class="empty" style="display:block;border:none;">
        <p>ما اخترت حتى منتج بعد.</p>
        <a href="index.html" class="btn btn-red">تصفح المنتجات</a>
      </li>`;
    form.style.display = "none";
    return;
  }

  form.style.display = "";
  itemsBox.innerHTML =
    items.map((i) => {
      const name = i.name || "منتج";
      return `
      <li>
        <span class="name">${escapeHtml(name)} × ${i.qty}</span>
        <span class="right">
          <span class="price">${formatPrice(i.price * i.qty)}</span>
          <button type="button" class="del" data-del="${escapeHtml(i.id)}">حذف</button>
        </span>
      </li>`;
    }).join("") +
    `<li class="total-row"><span>المجموع الكلي</span><span class="price">${formatPrice(Cart.total())}</span></li>`;
}

itemsBox.addEventListener("click", (e) => {
  const del = e.target.closest("[data-del]");
  if (!del) return;
  Cart.remove(del.dataset.del);
  renderItems();
});

form.addEventListener("input", (e) => e.target.classList.remove("invalid"));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.textContent = "";

  const f = new FormData(form);
  if (f.get("website")) return;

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
    wilaya: f.get("wilaya").trim(),
    commune: f.get("commune").trim(),
    notes: "",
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
      wilaya: order.wilaya, commune: order.commune,
    }));
  } catch {}

  Promise.resolve(sendOrderEmail(order)).catch((err) => console.warn("Email failed:", err));

  Cart.clear();
  showToast("جاري فتح واتساب...");
  window.location.href = waUrl;
});

renderItems();
