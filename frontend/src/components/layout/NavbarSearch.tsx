import ProductImage from "../products/ProductImage";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { displayText } from "../../data/displayText";
import { formatPrice } from "../../data/products";
import type { Product } from "../../types";

interface NavbarSearchProps {
  products: Product[];
  open: boolean;
  onClose: () => void;
}

const NavbarSearch = ({ products, open, onClose }: NavbarSearchProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [query]);

  useLayoutEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = query.trim();
    onClose();
    navigate(search ? `/products?search=${encodeURIComponent(search)}` : "/products");
  };

  const showResults =
    open &&
    query.trim().length >= 2 &&
    query.trim() === debouncedQuery;

  return (
    <div
      id="navbar-search-panel"
      inert={!open}
      className="pointer-events-none absolute right-3 top-full mt-2 w-[calc(100%-1.5rem)] max-w-72 md:right-6 lg:right-8"
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`ml-auto flex h-11 items-center overflow-hidden rounded-full border text-brand-forest shadow-md transition-[width,background-color,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/40 motion-reduce:transition-none ${
          open
            ? "pointer-events-auto w-full border-brand-border bg-brand-white opacity-100"
            : "w-11 border-transparent bg-brand-cream opacity-0"
        }`}
      >
        <label className="sr-only" htmlFor="navbar-product-search">
          Cari produk
        </label>
        <button
          className="grid h-full w-11 shrink-0 place-items-center rounded-full hover:bg-brand-cream focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-gold"
          type="submit"
          aria-label="Cari produk"
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
            <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <input
          ref={inputRef}
          id="navbar-product-search"
          className="min-w-0 flex-1 bg-transparent py-2.5 pr-1 text-sm text-brand-ink outline-none placeholder:text-brand-muted [&::-webkit-search-cancel-button]:hidden"
          type="search"
          name="search"
          value={query}
          placeholder="Cari produk"
          autoComplete="off"
          onChange={handleChange}
        />
        {query && (
          <button
            type="button"
            className="grid h-full w-11 shrink-0 place-items-center rounded-full hover:bg-brand-cream focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-gold"
            aria-label="Kosongkan pencarian"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </form>

      {showResults && (
        <div
          id="navbar-search-results"
          className="pointer-events-auto mt-2 max-h-[min(50dvh,26rem)] overflow-y-auto overscroll-contain rounded-2xl border border-brand-border bg-brand-white p-1 shadow-lg"
        >
          {results.length > 0 ? (
            <ul className="m-0 list-none p-0">
              {results.map((product) => {
                const image = product.image || product.imagePath;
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
                        onClose();
                      }}
                    >
                      <ProductImage
                        className="h-10 w-10 shrink-0 rounded-lg bg-brand-cream object-cover"
                        fallbackClassName="overflow-hidden !p-0 !text-[8px]"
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
