import { API_BASE_URL, getAdminToken } from "./authApi";

export const maxProductNumber = 2_147_483_647;

export interface ProductDraft {
  category: "Madu Hutan" | "Madu Ternak" | null;
  sizeMl: number | null;
  priceRupiah: number | null;
}

interface ProductSave {
  name: string;
  category: ProductDraft["category"];
  sizeMl: number | null;
  priceRupiah: number | null;
  nectarType: string | null;
  origin: string | null;
  description: string | null;
  imagePath: string | null;
  imageAlt: string;
}

export async function adminRequest(path: string, options: RequestInit, fallback: string) {
  const token = getAdminToken();
  if (!token) throw new Error("Sesi Anda telah berakhir. Silakan masuk kembali.");

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(typeof options.body === "string" && { "Content-Type": "application/json" }),
      },
    });
  } catch {
    throw new Error(fallback);
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error("Sesi Anda telah berakhir. Silakan masuk kembali.");
  }
  return response;
}

export async function suggestProductDraft(notes: string, signal: AbortSignal): Promise<ProductDraft> {
  const unavailable = "Bantuan AI belum tersedia. Anda tetap bisa mengisi formulir secara manual.";
  const response = await adminRequest("/ai/product-draft", {
    method: "POST",
    body: JSON.stringify({ notes }),
    signal,
  }, unavailable);
  if (response.status === 400) throw new Error("Isi catatan produk dengan 3 sampai 500 karakter.");
  if (response.status === 429) throw new Error("Bantuan AI sedang sibuk. Coba lagi sebentar lagi.");
  if (response.status === 504) throw new Error("Bantuan AI terlalu lama merespons. Silakan coba lagi.");
  if (!response.ok) throw new Error(unavailable);

  const draft = (await response.json().catch(() => null)) as ProductDraft | null;
  if (!draft || typeof draft !== "object") throw new Error(unavailable);
  return draft;
}

export async function saveConfirmedProduct(product: ProductSave, backendId: number | null): Promise<number> {
  const fallback = "Produk belum dapat disimpan ke server. Coba lagi.";
  const response = await adminRequest(backendId === null ? "/products" : `/products/${backendId}`, {
    method: backendId === null ? "POST" : "PATCH",
    body: JSON.stringify(product),
  }, fallback);
  if (response.status === 409) throw new Error("Nama madu sudah digunakan. Pilih nama lain.");
  if (response.status === 404) throw new Error("Produk ini sudah tidak tersedia di server.");
  if (!response.ok) throw new Error(fallback);

  if (backendId !== null) return backendId;
  const body = (await response.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof body?.id !== "number" || !Number.isSafeInteger(body.id) || body.id < 1) {
    throw new Error(fallback);
  }
  return body.id;
}

export async function deleteConfirmedProduct(backendId: number): Promise<void> {
  const fallback = "Produk belum dapat dihapus dari server. Coba lagi.";
  const response = await adminRequest(`/products/${backendId}`, { method: "DELETE" }, fallback);
  if (!response.ok && response.status !== 404) throw new Error(fallback);
}

export async function uploadPhoto(image: string | File): Promise<string> {
  const form = new FormData();
  form.append("file", typeof image === "string" ? await fetch(image).then((response) => response.blob()) : image);
  const message = "Foto belum dapat diunggah. Gunakan JPG, PNG, atau WebP dengan ukuran paling besar 1 MB.";
  const response = await adminRequest("/media", { method: "POST", body: form }, message);
  if (!response.ok) throw new Error(message);
  const result = (await response.json()) as { path: string };
  return result.path;
}
