import type { Product } from "../types";
import honeyProductsImage from "../assets/images/products/madu.jpg";
import dorsataKolakaImage from "../assets/images/products/dorsata-kolaka.jpg";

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

export function addProductImages(productList: Product[]): Product[] {
  return productList.map((product) => ({
    ...product,
    image:
      product.image ||
      product.imageUrl ||
      product.imagePath ||
      productImages[product.id]?.image ||
      honeyProductsImage,
    imageAlt:
      product.imageAlt ||
      productImages[product.id]?.imageAlt ||
      `Produk madu ${product.name}`,
  }));
}

export function formatPrice(price: number | null | undefined): string {
  return typeof price === "number"
    ? `Rp${new Intl.NumberFormat("id-ID").format(price)}`
    : "TBD";
}

export function getProductsSortedByPrice(productList: Product[]): Product[] {
  return [...productList].sort(
    (first, second) =>
      (first.price ?? Number.POSITIVE_INFINITY) -
      (second.price ?? Number.POSITIVE_INFINITY),
  );
}
