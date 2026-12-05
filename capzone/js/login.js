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
  try {
    if (await getSession()) window.location.replace("admin.html");
  } catch (e) {
    console.error("getSession error:", e);
  }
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
  } catch (error) {
    console.error("Login error:", error);
    err.textContent = "خطأ: " + (error?.message || JSON.stringify(error));
    btn.disabled = false;
    btn.textContent = "تسجيل الدخول";
  }
});
