import { API_BASE_URL } from "../services/authApi";
import type { Product } from "../types";
import honeyProductsImage from "../assets/images/products/madu.webp";
import dorsataKolakaImage from "../assets/images/products/dorsata-kolaka.webp";

export function resolveProductImage(url: string): string {
  if (/^\/?media\//.test(url)) return `${API_BASE_URL}/${url.replace(/^\//, "")}`;
  // Older catalog and company edits may contain a bundled URL from a previous build.
  const bundledImage = /^\/?(?:assets\/(madu|dorsata-kolaka)-[\w-]+|(?:src\/)?assets\/images\/products\/(madu|dorsata-kolaka))\.(?:jpg|webp)$/.exec(url);
  if (!bundledImage) return url;
  return (bundledImage[1] ?? bundledImage[2]) === "madu"
    ? honeyProductsImage
    : dorsataKolakaImage;
}

export function addProductImages(productList: Product[]): Product[] {
  return productList.map((product) => {
    const source = [product.image, product.imageUrl, product.imagePath]
      .find((value) => value?.trim())?.trim();
    return { ...product, image: source ? resolveProductImage(source) : null };
  });
}

export function formatPrice(price: number | null | undefined): string {
  return typeof price === "number"
    ? `Rp${new Intl.NumberFormat("id-ID").format(price)}`
    : "Belum tersedia";
}

export function getProductsSortedByPrice(productList: Product[]): Product[] {
  return [...productList].sort(
    (first, second) =>
      (first.price ?? Number.POSITIVE_INFINITY) -
      (second.price ?? Number.POSITIVE_INFINITY),
  );
}
