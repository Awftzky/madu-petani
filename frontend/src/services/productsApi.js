const API_BASE_URL = "http://localhost:3001/products";

// 1. GET ALL
export async function fetchProducts() {
  const response = await fetch(API_BASE_URL);

  if (!response.ok) {
    throw new Error("Gagal memuat produk dari server.");
  }

  const products = await response.json();

  if (!Array.isArray(products)) {
    throw new Error("Data produk tidak valid.");
  }

  return products;
}

// 2. POST
export async function createProduct(payload) {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || "Gagal menambahkan produk.";
    throw new Error(message);
  }

  return data;
}

// 3. PATCH:
export async function updateProduct(id, payload) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || "Gagal memperbarui produk.";
    throw new Error(message);
  }

  return data;
}

// 4. DELETE
export async function deleteProduct(id) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Gagal menghapus produk.");
  }

  return true;
}
