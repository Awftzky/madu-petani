import { useCallback, useEffect, useState } from "react";
import HomeScreen from "./page/HomeScreen";
import AboutScreen from "./page/AboutScreen";
import OrderScreen from "./page/OrderScreen";
import ProductDetailScreen from "./page/ProductDetailScreen";
import ProductScreen from "./page/ProductScreen";
import AdminLoginScreen from "./page/AdminLoginScreen";
import AdminDashboardScreen from "./page/AdminDashboardScreen";
import Navbar from "./components/layout/Navbar";
import SiteFooter from "./components/layout/SiteFooter";
import { addProductImages } from "./data/products";
import { getProducts } from "./services/productsApi";

function App() {
  const [products, setProducts] = useState([]);
  const [requestStatus, setRequestStatus] = useState("loading");

  const loadProducts = useCallback(async () => {
    setRequestStatus("loading");

    try {
      const productData = await getProducts();
      setProducts(addProductImages(productData));
      setRequestStatus("success");
    } catch {
      setRequestStatus("error");
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const productData = await getProducts();
      setProducts(addProductImages(productData));
      setRequestStatus("success");
    } catch {
      setRequestStatus("error");
    }
  }, []);

  useEffect(() => {
    loadProducts();
    const refreshWhenStorageChanges = (event) => {
      if (event.key === "madu-petani-products" || event.key === null) {
        refreshProducts();
      }
    };

    window.addEventListener("products-updated", refreshProducts);
    window.addEventListener("storage", refreshWhenStorageChanges);
    return () => {
      window.removeEventListener("products-updated", refreshProducts);
      window.removeEventListener("storage", refreshWhenStorageChanges);
    };
  }, [loadProducts, refreshProducts]);

  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const page = pathname.replace(/\.html$/, "");
  const productRouteMatch = page.match(/^\/products\/([^/]+)$/);

  let currentPage = "home";
  let screen = <HomeScreen products={products} />;
  let isAdminRoute = false;

  if (page === "/admin/login") {
    isAdminRoute = true;
    screen = <AdminLoginScreen />;
  } else if (page === "/admin") {
    isAdminRoute = true;
    screen = <AdminDashboardScreen />;
  } else if (page === "/products") {
    currentPage = "products";
    screen = <ProductScreen products={products} />;
  } else if (page === "/about") {
    currentPage = "about";
    screen = <AboutScreen />;
  } else if (productRouteMatch || page === "/product-detail") {
    currentPage = "products";
    const requestedId = productRouteMatch
      ? decodeURIComponent(productRouteMatch[1])
      : new URLSearchParams(window.location.search).get("product");
    const selectedProduct = products.find(
      (product) => product.id === requestedId,
    );
    screen = selectedProduct ? (
      <ProductDetailScreen product={selectedProduct} />
    ) : (
      <main className="mx-auto min-h-[70vh] max-w-6xl px-5 py-12 sm:px-8">
        <h1 className="m-0 font-display text-3xl font-bold text-brand-ink">
          Produk tidak ditemukan
        </h1>
        <a
          className="mt-5 inline-flex font-semibold text-brand-ink underline decoration-brand-gold underline-offset-4"
          href="/products"
        >
          Kembali ke produk
        </a>
      </main>
    );
  } else if (page === "/order") {
    currentPage = "order";
    screen = <OrderScreen products={products} />;
  }

  let content = screen;

  if (requestStatus === "loading" && !isAdminRoute) {
    content = (
      <main
        className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-5 py-10 sm:px-8 sm:py-14"
        role="status"
        aria-live="polite"
      >
        <p className="m-0 text-lg font-semibold text-brand-forest">
          Memuat daftar produk...
        </p>
      </main>
    );
  } else if (requestStatus === "error" && !isAdminRoute) {
    content = (
      <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-5 py-10 sm:px-8 sm:py-14">
        <section className="rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8">
          <h1 className="m-0 font-display text-2xl font-bold text-brand-ink">
            Daftar produk belum dapat dimuat
          </h1>
          <p className="mb-5 mt-3 leading-7 text-brand-muted" role="alert">
            Terjadi kendala saat mengambil data produk. Silakan coba lagi.
          </p>
          <button
            className="inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            type="button"
            onClick={loadProducts}
          >
            Coba Lagi
          </button>
        </section>
      </main>
    );
  }

  if (isAdminRoute) return content;

  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      <Navbar currentPage={currentPage} products={products} />
      {content}
      <SiteFooter />
    </div>
  );
}

export default App;
