export async function fetchProducts() {
  // TEST ERROR URL
  const response = await fetch("/mock-api/products.json");

  if (!response.ok) {
    throw new Error("Gagal memuat produk.");
  }

  const products = await response.json();

  if (!Array.isArray(products)) {
    throw new Error("Data produk tidak valid.");
  }

  return products;
}
