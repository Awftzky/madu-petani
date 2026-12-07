import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router";
import honeyProductsImage from "../../assets/images/products/madu.webp";
import { displayText } from "../../data/displayText";
import { formatPrice } from "../../data/products";
import type { Product } from "../../types";

interface NavbarSearchProps {
  products?: Product[];
}

const NavbarSearch = ({ products = [] }: NavbarSearchProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    const closeWhenOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !searchRef.current?.contains(event.target)) {
        setIsFocused(false);
      }
    };

    document.addEventListener("pointerdown", closeWhenOutside);
    return () => document.removeEventListener("pointerdown", closeWhenOutside);
  }, []);

  const results = useMemo(() => {
    const normalizedQuery = debouncedQuery.toLocaleLowerCase("id-ID");

    if (normalizedQuery.length < 2) return [];

    return products
      .filter((product) =>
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
          .includes(normalizedQuery),
      )
      .slice(0, 5);
  }, [debouncedQuery, products]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") setIsFocused(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = query.trim();
    setIsFocused(false);
    navigate(search ? `/products?search=${encodeURIComponent(search)}` : "/products");
  };

  const showResults =
    isFocused &&
    query.trim().length >= 2 &&
    query.trim() === debouncedQuery;

  return (
    <div ref={searchRef} className="relative min-w-0 flex-1">
      <form onSubmit={handleSubmit} role="search">
        <label className="sr-only" htmlFor="navbar-product-search">
          Cari produk
        </label>
        <div className="flex items-center rounded-full border border-brand-border bg-brand-cream px-4 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-brand-gold/50">
          <input
            id="navbar-product-search"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-brand-ink outline-none placeholder:text-brand-muted"
            type="search"
            name="search"
            value={query}
            placeholder="Cari produk"
            autoComplete="off"
            aria-controls="navbar-search-results"
            aria-expanded={showResults}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="ml-2 rounded-full p-1 text-brand-ink transition hover:bg-brand-gold/30 focus-visible:outline-2 focus-visible:outline-brand-gold"
            type="submit"
            aria-label="Cari produk"
          >
            <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </form>

      {showResults && (
        <div
          id="navbar-search-results"
          className="absolute right-0 top-full z-50 mt-2 max-h-[min(70vh,26rem)] w-full min-w-[min(22rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-brand-border bg-brand-white p-2 shadow-xl"
        >
          {results.length > 0 ? (
            <ul className="m-0 list-none p-0">
              {results.map((product) => {
                const image = product.image || product.imagePath || honeyProductsImage;
                const size =
                  typeof product.sizeMl === "number"
                    ? `${product.sizeMl} ml`
                    : displayText(product.size);
                const badgeClass =
                  product.category === "Madu Hutan"
                    ? "bg-brand-forest text-brand-white"
                    : product.category === "Madu Ternak"
                      ? "bg-brand-gold text-brand-ink"
                      : "bg-brand-cream text-brand-muted";

                return (
                  <li key={product.id}>
                    <Link
                      className="flex items-center gap-3 rounded-xl p-2 text-brand-ink no-underline transition hover:bg-brand-cream focus-visible:outline-2 focus-visible:outline-brand-gold"
                      to={`/products/${encodeURIComponent(product.id)}`}
                      onClick={() => {
                        setQuery("");
                        setIsFocused(false);
                      }}
                    >
                      <img
                        className="h-10 w-10 shrink-0 rounded-lg bg-brand-cream object-cover"
                        src={image}
                        alt={product.imageAlt || product.name}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">
                          {product.name}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span className={`rounded-full px-2 py-0.5 font-semibold ${badgeClass}`}>
                            {displayText(product.category)}
                          </span>
                          <span className="text-brand-muted">
                            {size} · {formatPrice(product.price)}
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="m-0 px-3 py-4 text-sm text-brand-muted">
              Produk yang cocok tidak ditemukan.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default NavbarSearch;
