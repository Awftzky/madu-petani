import type { Product, ProductInput } from "../types";

const STORAGE_KEY = "madu-petani-products";

const initialProducts: Product[] = [
  {
    id: "apis-dorsata-nektar-kelapa",
    name: "Apis Dorsata Nektar Kelapa",
    category: "Madu Hutan",
    nectarType: "Kelapa",
    origin: null,
    sizeMl: 250,
    size: "250 ml",
    price: 95000,
  },
  {
    id: "apis-mellifera-nektar-kaliandra",
    name: "Apis Mellifera Nektar Kaliandra",
    category: "Madu Ternak",
    nectarType: "Kaliandra",
    origin: null,
    sizeMl: 250,
    size: "250 ml",
    price: 90000,
  },
  {
    id: "apis-mellifera-nektar-karet",
    name: "Apis Mellifera Nektar Karet",
    category: "Madu Ternak",
    nectarType: "Karet",
    origin: null,
    sizeMl: 250,
    size: "250 ml",
    price: 80000,
  },
  {
    id: "apis-mellifera-nektar-akasia",
    name: "Apis Mellifera Nektar Akasia",
    category: "Madu Ternak",
    nectarType: "Akasia",
    origin: null,
    sizeMl: 250,
    size: "250 ml",
    price: 70000,
  },
  {
    id: "dorsata-kolaka",
    name: "Dorsata-Kolaka",
    category: "TBD",
    nectarType: null,
    origin: "Kolaka, Sulawesi",
    sizeMl: null,
    size: "TBD",
    price: null,
  },
];

function readProducts(): Product[] {
  const savedProducts = window.localStorage.getItem(STORAGE_KEY);

  if (savedProducts !== null) {
    try {
      const products: unknown = JSON.parse(savedProducts);

      if (Array.isArray(products)) return products as Product[];
    } catch {
      // Replace invalid saved data with the confirmed starting catalog.
    }
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProducts));
  return JSON.parse(JSON.stringify(initialProducts)) as Product[];
}

function saveProducts(products: Product[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  window.dispatchEvent(new Event("products-updated"));
}

export function getProducts(): Product[] {
  return readProducts();
}

export function getProductById(id: string): Product | null {
  return readProducts().find((product) => product.id === id) ?? null;
}

export function createProduct(data: ProductInput): Product {
  const products = readProducts();
  const baseId =
    data.id ||
    String(data.name || "produk")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "produk";
  let id = baseId;
  let suffix = 2;

  while (products.some((product) => product.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }
  const product = { ...data, id } as Product;

  saveProducts([...products, product]);
  return product;
}

export function updateProduct(id: string, data: ProductInput): Product | null {
  const products = readProducts();
  const index = products.findIndex((product) => product.id === id);

  if (index === -1) return null;

  const updatedProduct = { ...products[index], ...data, id } as Product;
  products[index] = updatedProduct;
  saveProducts(products);
  return updatedProduct;
}

export function deleteProduct(id: string): boolean {
  const products = readProducts();
  const remainingProducts = products.filter((product) => product.id !== id);

  if (remainingProducts.length === products.length) return false;

  saveProducts(remainingProducts);
  return true;
}

// Keep the current storefront caller working while it moves to getProducts().
export const fetchProducts = getProducts;
