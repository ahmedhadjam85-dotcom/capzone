import { getClient, isConfigured } from "./supabase.js";
import { PLACEHOLDER_PRODUCTS } from "./placeholders.js";

export async function getProducts() {
  if (!isConfigured) return PLACEHOLDER_PRODUCTS.filter((p) => p.is_available);

  const sb = await getClient();
  const { data, error } = await sb
    .from("products")
    .select("id,name,description,price,image_url,category,is_available")
    .eq("is_available", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
