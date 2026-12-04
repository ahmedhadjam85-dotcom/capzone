// إعدادات عامة. لا نضع هنا أي مفتاح سري أبداً.
export const CONFIG = {
  currency: "دج",

  // رقم واتساب المتجر بصيغة دولية بدون + وبدون 0 في البداية. مثال: 2136XXXXXXXX
  whatsappNumber: "",

  // من لوحة Supabase: Project Settings → API
  supabaseUrl: "",       // مثال: https://xxxx.supabase.co
  supabaseAnonKey: "",   // المفتاح العام anon public فقط (ليس service_role)

  imagesBucket: "product-images",
  maxQtyPerItem: 20,
};