import { useEffect } from "react";
import { useSearchParams } from "react-router";
import ProductGrid from "../components/products/ProductGrid";
import { getProductsSortedByPrice } from "../data/products";
import { useProducts } from "../providers/ProductsProvider";
import type { ProductCategory } from "../types";

type CategoryFilter = "Semua" | ProductCategory;

const categories: CategoryFilter[] = ["Semua", "Madu Hutan", "Madu Ternak"];

const ProductScreen = () => {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");
  const selectedCategory: CategoryFilter =
    requestedCategory === "Madu Hutan" || requestedCategory === "Madu Ternak"
      ? requestedCategory
      : "Semua";

  useEffect(() => {
    document.title = "Produk | MADU PETANI";
  }, []);

  const searchTerm = searchParams.get("search")?.trim() || "";
  const searchQuery = searchTerm.toLocaleLowerCase("id-ID");
  const filteredProducts = products.filter((product) => {
    const categoryMatches =
      selectedCategory === "Semua" || product.category === selectedCategory;
    const searchMatches =
      !searchQuery ||
      [
        product.name,
        product.nectarType,
        product.nectar,
        product.category,
        product.origin,
      ]
        .filter((value) => typeof value === "string")
        .join(" ")
        .toLocaleLowerCase("id-ID")
        .includes(searchQuery);

    return categoryMatches && searchMatches;
  });
  const sortedProducts = getProductsSortedByPrice(filteredProducts);

  return (
    <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <section className="mb-8 rounded-[2rem] bg-brand-white px-6 py-9 sm:px-10 sm:py-12">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
          Katalog MADU PETANI
        </p>
        <h1 className="m-0 font-display text-4xl font-bold tracking-tight text-brand-ink sm:text-5xl">
          Koleksi Madu Kami
        </h1>
        <p className="mb-0 mt-4 max-w-2xl leading-7 text-brand-muted">
          Pilih kategori atau gunakan pencarian untuk menemukan produk madu.
        </p>
      </section>

      <section aria-label="Penyaringan produk">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex max-w-full gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Saring produk menurut kategori"
          >
            {categories.map((category) => {
              const isSelected = selectedCategory === category;

              return (
                <button
                  key={category}
                  className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold ${
                    isSelected
                      ? "bg-brand-forest text-brand-white"
                      : "border border-brand-border bg-brand-white text-brand-ink hover:bg-brand-cream"
                  }`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    const nextParams = new URLSearchParams(searchParams);
                    if (category === "Semua") nextParams.delete("category");
                    else nextParams.set("category", category);
                    setSearchParams(nextParams);
                  }}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <p className="m-0 text-sm text-brand-muted" aria-live="polite">
            {searchTerm && <>Pencarian: “{searchTerm}” · </>}
            {sortedProducts.length} produk
          </p>
        </div>

        {sortedProducts.length > 0 ? (
          <ProductGrid products={sortedProducts} />
        ) : (
          <p className="rounded-2xl bg-brand-white p-6 text-brand-muted">
            Produk tidak ditemukan. Coba kategori atau kata pencarian lain.
          </p>
        )}
      </section>
    </main>
  );
};

export default ProductScreen;
