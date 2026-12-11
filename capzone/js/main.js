import { getProducts } from "./products.js";
import { Cart } from "./cart.js";
import { productCard, skeletonCards, showToast } from "./ui.js";

const hatsGrid = document.getElementById("hatsGrid");
const perfumesGrid = document.getElementById("perfumesGrid");
const cartCount = document.getElementById("cartCount");

let products = [];

function updateBadge(animate = true) {
  const n = Cart.count();
  cartCount.textContent = n;
  cartCount.hidden = n === 0;
  if (animate && n > 0) {
    cartCount.classList.remove("bump");
    void cartCount.offsetWidth;
    cartCount.classList.add("bump");
  }
}

function render() {
  const empty = '<p class="empty-msg">لا توجد منتجات حالياً.</p>';
  const hats = products.filter((p) => p.category === "hats");
  const perfumes = products.filter((p) => p.category === "perfumes");
  hatsGrid.innerHTML = hats.map(productCard).join("") || empty;
  perfumesGrid.innerHTML = perfumes.map(productCard).join("") || empty;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  const product = products.find((p) => String(p.id) === btn.dataset.add);
  if (product) { Cart.add(product); showToast("تمت الإضافة إلى طلبك ✓"); }
});

window.addEventListener("cart:changed", () => updateBadge(true));

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

(async function init() {
  hatsGrid.innerHTML = skeletonCards(3);
  perfumesGrid.innerHTML = skeletonCards(3);
  updateBadge(false);
  try {
    products = await getProducts();
    render();
  } catch (err) {
    console.error(err);
    const msg = '<p class="empty-msg">تعذر تحميل المنتجات. حاول مرة أخرى لاحقاً.</p>';
    hatsGrid.innerHTML = msg;
    perfumesGrid.innerHTML = msg;
  }
})();
