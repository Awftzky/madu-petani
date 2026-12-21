import { API_BASE_URL } from "../services/authApi";
import type { Product } from "../types";
import honeyProductsImage from "../assets/images/products/madu.webp";
import dorsataKolakaImage from "../assets/images/products/dorsata-kolaka.webp";

const productImages: Record<string, { image: string; imageAlt: string }> = {
  "apis-dorsata-nektar-kelapa": {
    image: honeyProductsImage,
    imageAlt: "Materi produk MADU PETANI yang menampilkan beberapa varian madu",
  },
  "apis-mellifera-nektar-kaliandra": {
    image: honeyProductsImage,
    imageAlt: "Materi produk MADU PETANI yang menampilkan beberapa varian madu",
  },
  "apis-mellifera-nektar-karet": {
    image: honeyProductsImage,
    imageAlt: "Materi produk MADU PETANI yang menampilkan beberapa varian madu",
  },
  "apis-mellifera-nektar-akasia": {
    image: honeyProductsImage,
    imageAlt: "Materi produk MADU PETANI yang menampilkan beberapa varian madu",
  },
  "dorsata-kolaka": {
    image: dorsataKolakaImage,
    imageAlt: "Materi produk madu Dorsata-Kolaka",
  },
};

export function resolveProductImage(url: string): string {
  if (url.startsWith("/media/")) return `${API_BASE_URL}${url}`;
  // Older catalog and company edits may contain a bundled URL from a previous build.
  const bundledImage = /^\/?(?:assets\/(madu|dorsata-kolaka)-[\w-]+|(?:src\/)?assets\/images\/products\/(madu|dorsata-kolaka))\.(?:jpg|webp)$/.exec(url);
  if (!bundledImage) return url;
  return (bundledImage[1] ?? bundledImage[2]) === "madu"
    ? honeyProductsImage
    : dorsataKolakaImage;
}

export function addProductImages(productList: Product[]): Product[] {
  return productList.map((product) => ({
    ...product,
    image: resolveProductImage(
      product.image ||
      product.imageUrl ||
      product.imagePath ||
      productImages[product.id]?.image ||
      honeyProductsImage,
    ),
    imageAlt:
      product.imageAlt ||
      productImages[product.id]?.imageAlt ||
      `Produk madu ${product.name}`,
  }));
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
