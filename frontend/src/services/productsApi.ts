import { API_BASE_URL } from "./authApi";
import type { Product } from "../types";

type ServerProduct = Omit<Product, "id" | "category"> & {
  id: number;
  slug: string | null;
  category: string | null;
};

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/products`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Daftar produk belum dapat dimuat.");

  const products = (await response.json()) as ServerProduct[];
  return products.map((product) => ({
    ...product,
    id: product.slug ?? String(product.id),
    backendId: product.id,
    category: product.category === "Madu Hutan" || product.category === "Madu Ternak"
      ? product.category
      : null,
    price: product.priceRupiah ?? null,
  }));
}
