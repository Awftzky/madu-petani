import {
  Navigate,
  Outlet,
  type RouteObject,
} from "react-router";
// import AnnouncementBar from "../components/layout/AnnouncementBar";
import Navbar from "../components/layout/Navbar";
import SiteFooter from "../components/layout/SiteFooter";
import { ProductsProvider, useProducts } from "../providers/ProductsProvider";
import { CompanyProvider, useCompany } from "../providers/CompanyProvider";
import HomeScreen from "../page/HomeScreen";
import { isAdminAuthenticated } from "../services/authApi";
import RouteMotion from "./RouteMotion";

function PublicLayout() {
  const { products } = useProducts();
  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      {/* <AnnouncementBar /> */}
      <Navbar products={products} />
      <Outlet />
      <SiteFooter />
    </div>
  );
}

function StoreData({ catalog = false, profile = false }: { catalog?: boolean; profile?: boolean }) {
  const { requestStatus, loadProducts } = useProducts();

  const { companyStatus, loadCompany } = useCompany();
  const loading = (catalog && requestStatus === "loading") || (profile && companyStatus === "loading");
  const catalogFailed = catalog && requestStatus === "error";
  const profileFailed = profile && companyStatus === "error";
  if (!loading && !catalogFailed && !profileFailed) return <Outlet />;

  return (
    loading ? (
        <main
          className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-5 py-10 sm:px-8 sm:py-14"
          role="status"
          aria-live="polite"
        >
          <p className="m-0 text-lg font-semibold text-brand-forest">
            Memuat informasi toko...
          </p>
        </main>
      ) : (
        <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center px-5 py-10 sm:px-8 sm:py-14">
          <section className="rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8">
            <h1 className="m-0 font-display text-2xl font-bold text-brand-ink">
              Informasi toko belum dapat dimuat
            </h1>
            <p className="mb-5 mt-3 leading-7 text-brand-muted" role="alert">
              Terjadi kendala saat mengambil data toko. Silakan coba lagi.
            </p>
            <button
              className="inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              type="button"
              onClick={() => {
                if (catalogFailed) void loadProducts();
                if (profileFailed) void loadCompany();
              }}
            >
              Coba Lagi
            </button>
          </section>
        </main>
      )
  );
}

function ProtectedAdminLayout() {
  return isAdminAuthenticated() ? (
    <Outlet />
  ) : (
    <Navigate to="/admin/login" replace />
  );
}

const routes: RouteObject[] = [
  {
    errorElement: (
      <main>
        <h2>Terjadi kesalahan</h2>
        <p>Halaman tidak dapat ditampilkan. Silakan muat ulang dan coba lagi.</p>
      </main>
    ),
    hydrateFallbackElement: (
      <p className="p-5 text-brand-forest" role="status">
        Memuat halaman...
      </p>
    ),
    element: (
      <ProductsProvider>
        <CompanyProvider>
          <RouteMotion />
        </CompanyProvider>
      </ProductsProvider>
    ),
    children: [
      {
        element: <PublicLayout />,
        children: [
          {
            element: <StoreData catalog />,
            children: [{
              path: "/products",
              lazy: { Component: async () => (await import("../page/ProductScreen")).default },
            }],
          },
          {
            element: <StoreData profile />,
            children: [
              { path: "/", element: <HomeScreen /> },
              {
                path: "/about",
                lazy: { Component: async () => (await import("../page/AboutScreen")).default },
              },
            ],
          },
          {
            element: <StoreData catalog profile />,
            children: [
              {
                path: "/products/:id",
                lazy: { Component: async () => (await import("../page/ProductDetailScreen")).default },
              },
              {
                path: "/order",
                lazy: { Component: async () => (await import("../page/OrderScreen")).default },
              },
            ],
          },
        ],
      },
      {
        path: "/admin/login",
        lazy: { Component: async () => (await import("../page/AdminLoginScreen")).default },
      },
      {
        path: "/admin",
        element: <ProtectedAdminLayout />,
        children: [
          {
            index: true,
            lazy: { Component: async () => (await import("../page/AdminDashboardScreen")).default },
          },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
];

export default routes;
