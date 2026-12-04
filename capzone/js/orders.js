import { CONFIG } from "./config.js";
import { formatPrice } from "./ui.js";

// يبني نص الرسالة من كائن الطلب
export function buildOrderText(order) {
  const lines = order.items.map((i) => `• ${i.name} × ${i.qty} = ${formatPrice(i.qty * i.price)}`);
  return [
    "طلب جديد من CapZone 🛒",
    "",
    `الاسم: ${order.firstName} ${order.lastName}`,
    `الهاتف: ${order.phone}`,
    `الولاية: ${order.wilaya}`,
    `البلدية: ${order.commune}`,
    `العنوان: ${order.address}`,
    order.notes ? `ملاحظات: ${order.notes}` : null,
    "",
    "الطلب:",
    ...lines,
    "",
    `المجموع: ${formatPrice(order.total)}`,
    "الدفع: عند الاستلام",
  ].filter((l) => l !== null).join("\n");
}

// يرجع رابط واتساب، أو null إذا الرقم ما تضافش في config.js
export function buildWhatsAppUrl(order) {
  if (!CONFIG.whatsappNumber) return null;
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(buildOrderText(order))}`;
}

// ================= مكان صاحبك: نظام الإيميل =================
// تُستدعى بعد تأكيد الطلب. تستلم order فيه:
//   firstName, lastName, phone, wilaya, commune, address, notes,
//   items[] (id, name, price, qty), total
// صاحبك يكتب كود الإرسال هنا فقط (EmailJS أو غيره) ولا يلمس باقي الملفات.
// المرسل إليه: CONFIG.ownerEmail إذا احتاجه.
// ملاحظة: فشل الإيميل لا يوقف الطلب (يتم التقاط الخطأ في order.js).
export async function sendOrderEmail(order) {
  // TODO: صاحبك يكتب هنا
  // مثال: await emailjs.send("SERVICE_ID", "TEMPLATE_ID", { message: buildOrderText(order) });
  return;
}