import { getClient } from "./supabase.js";

export async function getSession() {
  const sb = await getClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session;
}

// يحمي صفحة الإدارة: إذا ما فيه جلسة يحوّل لصفحة الدخول
export async function requireAuth() {
  const session = await getSession();
  if (!session) { window.location.replace("login.html"); return null; }
  return session;
}

export async function signIn(email, password) {
  const sb = await getClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const sb = await getClient();
  if (sb) await sb.auth.signOut();
  window.location.replace("login.html");
}