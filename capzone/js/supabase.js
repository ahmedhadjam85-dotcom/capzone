import { CONFIG } from "./config.js";

export const isConfigured = Boolean(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);

let client = null;

// نحمّل المكتبة فقط إذا Supabase مفعّل، حتى يخدم المتجر بالصور المؤقتة بدونه
export async function getClient() {
  if (!isConfigured) return null;
  if (!client) {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    client = createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
  }
  return client;
}