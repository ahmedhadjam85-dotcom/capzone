import { CONFIG } from "./config.js";
import { getClient, isConfigured } from "./supabase.js";
import { requireAuth, signOut } from "./auth.js";
import { escapeHtml, formatPrice, safeImage, showToast } from "./ui.js";
import { placeholderFor } from "./placeholders.js";

const listEl = document.getElementById("list");
const statsEl = document.getElementById("stats");
const noticeEl = document.getElementById("notice");
const dialog = document.getElementById("productDialog");
const form = document.getElementById("productForm");
const dialogTitle = document.getElementById("dialogTitle");
const dialogError = document.getElementById("dialogError");
const saveBtn = document.getElementById("saveBtn");
const imageInput = document.getElementById("imageInput");
const imgPreview = document.getElementById("imgPreview");

const CAT_LABEL = { hats: "قبعات", perfumes: "عطور" };
let sb = null;
let products = [];
let editing = null;      // المنتج الذي نعدله (أو null للإضافة)
let pickedBlob = null;   // الصورة المضغوطة المختارة من الجالري

function notice(msg) { noticeEl.textContent = msg; noticeEl.hidden = !msg; }

// ---------- تحميل وعرض ----------
async function load() {
  const { data, error } = await sb.from("products").select("*").order("created_at", { ascending: false });
  if (error) { notice("تعذر تحميل المنتجات: " + error.message); return; }
  products = data;
  render();
}

function render() {
  const visible = products.filter((p) => p.is_available).length;
  statsEl.textContent = `${products.length} منتج · ${visible} ظاهر في المتجر`;

  if (!products.length) {
    listEl.innerHTML = '<p class="muted">ما فيه منتجات بعد. اضغط "+ منتج جديد" لإضافة أول منتج.</p>';
    return;
  }
  listEl.innerHTML = products.map((p) => `
    <div class="a-row ${p.is_available ? "" : "off"}">
      <img src="${escapeHtml(safeImage(p))}" alt="">
      <div>
        <div class="a-name">${escapeHtml(p.name)}</div>
        <div class="a-meta">${CAT_LABEL[p.category] || p.category} · <b>${formatPrice(p.price)}</b></div>
      </div>
      <div class="a-actions">
        <label class="switch" title="متوفر / مخفي">
          <input type="checkbox" data-toggle="${p.id}" ${p.is_available ? "checked" : ""}>
          <span></span>
        </label>
        <button class="mini" type="button" data-edit="${p.id}">تعديل</button>
        <button class="mini danger" type="button" data-del="${p.id}">حذف</button>
      </div>
    </div>`).join("");
}

// ---------- ضغط صورة الجالري قبل الرفع ----------
async function compressImage(file, max = 900) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.85));
  if (!blob) throw new Error("فشل ضغط الصورة");
  return blob;
}

async function uploadImage(blob) {
  const path = `${crypto.randomUUID()}.webp`;
  const { error } = await sb.storage.from(CONFIG.imagesBucket).upload(path, blob, {
    contentType: "image/webp", cacheControl: "31536000",
  });
  if (error) throw error;
  const { data } = sb.storage.from(CONFIG.imagesBucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

async function removeImage(path) {
  if (!path) return;
  await sb.storage.from(CONFIG.imagesBucket).remove([path]).catch(() => {});
}

// ---------- فتح/غلق نافذة الإضافة والتعديل ----------
function openDialog(product = null) {
  editing = product;
  pickedBlob = null;
  imageInput.value = "";
  dialogError.textContent = "";
  dialogTitle.textContent = product ? "تعديل المنتج" : "منتج جديد";
  form.reset();

  if (product) {
    form.elements.name.value = product.name;
    form.elements.category.value = product.category;
    form.elements.price.value = product.price;
    form.elements.description.value = product.description || "";
    form.elements.is_available.checked = product.is_available;
    imgPreview.src = safeImage(product);
  } else {
    imgPreview.src = placeholderFor(form.elements.category.value);
  }
  dialog.classList.add("open");
}

function closeDialog() {
  dialog.classList.remove("open");
}

form.elements.category.addEventListener("change", () => {
  if (!editing?.image_url && !pickedBlob) imgPreview.src = placeholderFor(form.elements.category.value);
});

// ---------- اختيار صورة من الجالري (ليست رابط) ----------
imageInput.addEventListener("change", async () => {
  const file = imageInput.files[0];
  if (!file) return;
  dialogError.textContent = "";
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { dialogError.textContent = "الصيغ المسموحة: PNG, JPG, WEBP."; return; }
  if (file.size > 8 * 1024 * 1024) { dialogError.textContent = "الصورة كبيرة جداً (الحد 8MB)."; return; }
  try {
    pickedBlob = await compressImage(file);
    imgPreview.src = URL.createObjectURL(pickedBlob);
  } catch (e) {
    dialogError.textContent = "تعذر قراءة الصورة، جرب صورة أخرى.";
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  dialogError.textContent = "";

  const name = form.elements.name.value.trim();
  const price = Number(form.elements.price.value);
  if (name.length < 2) { dialogError.textContent = "اكتب اسم المنتج."; return; }
  if (!Number.isFinite(price) || price < 0) { dialogError.textContent = "السعر غير صحيح."; return; }

  saveBtn.disabled = true;
  saveBtn.textContent = "جاري الحفظ...";

  try {
    const row = {
      name,
      category: form.elements.category.value,
      price: Math.round(price),
      description: form.elements.description.value.trim(),
      is_available: form.elements.is_available.checked,
    };

    let oldPath = null;
    if (pickedBlob) {
      const up = await uploadImage(pickedBlob);
      oldPath = editing?.image_path || null;
      row.image_url = up.url;
      row.image_path = up.path;
    }

    const q = editing
      ? sb.from("products").update(row).eq("id", editing.id)
      : sb.from("products").insert(row);
    const { error } = await q;
    if (error) {
      if (row.image_path) await removeImage(row.image_path); // تنظيف الصورة اليتيمة
      throw error;
    }

    await removeImage(oldPath); // نحذف الصورة القديمة بعد نجاح الحفظ
    closeDialog();
    showToast(editing ? "تم حفظ التعديل ✓" : "تمت إضافة المنتج ✓");
    await load();
  } catch (err) {
    dialogError.textContent = "تعذر الحفظ: " + (err.message || "خطأ غير معروف");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "حفظ";
  }
});

document.getElementById("cancelBtn").addEventListener("click", closeDialog);
dialog.addEventListener("click", (e) => { if (e.target === dialog) closeDialog(); });
document.getElementById("addBtn").addEventListener("click", () => openDialog());
document.getElementById("logoutBtn").addEventListener("click", signOut);

// ---------- أزرار القائمة ----------
listEl.addEventListener("click", async (e) => {
  const edit = e.target.closest("[data-edit]");
  const del = e.target.closest("[data-del]");

  if (edit) openDialog(products.find((p) => p.id === edit.dataset.edit));

  if (del) {
    const p = products.find((x) => x.id === del.dataset.del);
    if (!p || !confirm(`حذف "${p.name}" نهائياً؟`)) return;
    const { error } = await sb.from("products").delete().eq("id", p.id);
    if (error) { showToast("تعذر الحذف"); return; }
    await removeImage(p.image_path);
    showToast("تم الحذف");
    await load();
  }
});

listEl.addEventListener("change", async (e) => {
  const t = e.target.closest("[data-toggle]");
  if (!t) return;
  const { error } = await sb.from("products").update({ is_available: t.checked }).eq("id", t.dataset.toggle);
  if (error) { showToast("تعذر التحديث"); t.checked = !t.checked; return; }
  showToast(t.checked ? "المنتج ظاهر الآن" : "تم إخفاء المنتج");
  await load();
});

// ---------- بداية ----------
(async function init() {
  if (!isConfigured) {
    notice("Supabase غير مفعّل بعد. أضف المفاتيح في js/config.js ثم أعد تحميل الصفحة.");
    document.getElementById("addBtn").disabled = true;
    return;
  }
  const session = await requireAuth();
  if (!session) return;
  sb = await getClient();
  await load();
})();
