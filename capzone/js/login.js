import { isConfigured } from "./supabase.js";
import { getSession, signIn } from "./auth.js";

const form = document.getElementById("loginForm");
const err = document.getElementById("loginError");
const btn = document.getElementById("loginBtn");

function log(msg) {
  err.style.color = "#9ad";
  err.textContent = msg;
}

(async function init() {
  log("جاري التحقق من الإعدادات...");

  if (!isConfigured) {
    err.style.color = "#ff6b66";
    err.textContent = "Supabase غير مفعّل بعد. أضف المفاتيح في js/config.js.";
    btn.disabled = true;
    return;
  }

  log("الإعدادات موجودة. جاري التحقق من جلسة سابقة...");

  try {
    const session = await getSession();
    if (session) {
      log("توجد جلسة! جاري التحويل للوحة التحكم...");
      window.location.replace("admin.html");
    } else {
      log("جاهز لتسجيل الدخول.");
    }
  } catch (e) {
    err.style.color = "#ff6b66";
    err.textContent = "خطأ أثناء التحقق من الجلسة: " + (e?.message || String(e));
  }
})();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  err.style.color = "#ff6b66";
  err.textContent = "";

  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  if (!email || !password) { err.textContent = "أدخل البريد وكلمة المرور."; return; }

  btn.disabled = true;
  btn.textContent = "جاري الدخول...";
  log("جاري الاتصال بـ Supabase...");

  try {
    const result = await signIn(email, password);
    log("تم تسجيل الدخول بنجاح! الجلسة: " + (result?.session ? "موجودة ✓" : "غير موجودة ✗"));
    await new Promise((r) => setTimeout(r, 1500));
    log("جاري التحويل إلى admin.html...");
    await new Promise((r) => setTimeout(r, 1000));
    window.location.replace("admin.html");
  } catch (error) {
    err.style.color = "#ff6b66";
    err.textContent = "فشل تسجيل الدخول: " + (error?.message || JSON.stringify(error));
    btn.disabled = false;
    btn.textContent = "تسجيل الدخول";
  }
});
