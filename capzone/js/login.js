import { isConfigured } from "./supabase.js";
import { getSession, signIn } from "./auth.js";

const form = document.getElementById("loginForm");
const err = document.getElementById("loginError");
const btn = document.getElementById("loginBtn");

(async function init() {
  if (!isConfigured) {
    err.textContent = "Supabase غير مفعّل بعد. أضف المفاتيح في js/config.js.";
    btn.disabled = true;
    return;
  }
  if (await getSession()) window.location.replace("admin.html");
})();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  err.textContent = "";
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  if (!email || !password) { err.textContent = "أدخل البريد وكلمة المرور."; return; }

  btn.disabled = true;
  btn.textContent = "جاري الدخول...";
  try {
    await signIn(email, password);
    window.location.replace("admin.html");
  } catch {
    err.textContent = "بيانات الدخول غير صحيحة.";
    btn.disabled = false;
    btn.textContent = "تسجيل الدخول";
  }
});