import { useCallback, useEffect, useState } from "react";
import HomeScreen from "./page/HomeScreen";
import OrderScreen from "./page/OrderScreen";
import ProductDetailScreen from "./page/ProductDetailScreen";
import ProductScreen from "./page/ProductScreen";
import Navbar from "./components/layout/Navbar";
import SiteFooter from "./components/layout/SiteFooter";
import { addProductImages } from "./data/products";
import { fetchProducts } from "./services/productsApi";

function App() {
  const [products, setProducts] = useState([]);
  const [requestStatus, setRequestStatus] = useState("loading");

  const loadProducts = useCallback(async () => {
    setRequestStatus("loading");

    try {
      const productData = await fetchProducts();
      setProducts(addProductImages(productData));
      setRequestStatus("success");
    } catch {
      setRequestStatus("error");
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const page = pathname.replace(/\.html$/, "");

  let currentPage = "home";
  let screen = <HomeScreen products={products} />;

  if (page === "/products") {
    currentPage = "products";
    screen = <ProductScreen products={products} />;
  } else if (page === "/product-detail") {
    currentPage = "product-detail";
    const requestedId = new URLSearchParams(window.location.search).get(
      "product",
    );
    const selectedProduct =
      products.find((product) => product.id === requestedId) ?? products[0];
    screen = <ProductDetailScreen product={selectedProduct} />;
  } else if (page === "/order") {
    currentPage = "order";
    screen = <OrderScreen products={products} />;
  }

  let content = screen;

  if (requestStatus === "loading") {
    content = (
      <main
        className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-5 py-10 sm:px-8 sm:py-14"
        role="status"
        aria-live="polite"
      >
        <p className="m-0 text-lg font-semibold text-[#1f4136]">
          Memuat daftar produk...
        </p>
      </main>
    );
  } else if (requestStatus === "error") {
    content = (
      <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-5 py-10 sm:px-8 sm:py-14">
        <section className="rounded-2xl border border-[#1f4136]/10 bg-white p-6 shadow-[0_10px_35px_rgba(23,56,47,0.06)] sm:p-8">
          <h1 className="m-0 font-serif text-2xl font-bold text-[#17382f]">
            Daftar produk belum dapat dimuat
          </h1>
          <p className="mb-5 mt-3 leading-7 text-[#555d53]" role="alert">
            Terjadi kendala saat mengambil data produk. Silakan coba lagi.
          </p>
          <button
            className="inline-flex rounded-full bg-[#a94725] px-6 py-3 font-bold text-white transition hover:bg-[#87391e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a94725]"
            type="button"
            onClick={loadProducts}
          >
            Coba Lagi
          </button>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f4eb] text-[#242a24]">
      <Navbar currentPage={currentPage} />
      {content}
      <SiteFooter />
    </div>
  );
}

export default App;
