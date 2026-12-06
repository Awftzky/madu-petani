import { memo } from "react";
import { Link } from "react-router";
import { formatPrice } from "../../data/products";
import type { Product } from "../../types";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const category = product.category || "TBD";
  const nectar = product.nectarType || product.nectar || "TBD";
  const volume =
    typeof product.sizeMl === "number"
      ? `${product.sizeMl} ml`
      : product.size || "TBD";
  const price = formatPrice(product.price ?? product.priceRupiah);
  const categoryClass =
    category === "Madu Hutan"
      ? "bg-brand-forest text-brand-white"
      : category === "Madu Ternak"
        ? "bg-brand-gold text-brand-ink"
        : "bg-brand-cream text-brand-muted";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-white shadow-sm">
      <Link
        className="group block overflow-hidden bg-brand-cream"
        to={`/products/${encodeURIComponent(product.id)}`}
        aria-label={`Lihat detail ${product.name}`}
      >
        <img
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={product.image || product.imageUrl || product.imagePath || undefined}
          alt={product.imageAlt || product.name}
          loading="lazy"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <span className={`mb-3 w-fit rounded-full px-3 py-1 text-xs font-bold ${categoryClass}`}>
          {category}
        </span>
        <h3 className="m-0 font-display text-xl font-bold leading-snug text-brand-ink">
          {product.name}
        </h3>
        <p className="mb-5 mt-3 text-sm text-brand-muted">
          Nektar {nectar} <span aria-hidden="true">·</span> {volume}
        </p>
        <p className="mb-5 mt-0 text-lg font-bold text-brand-ink">
          {price === "TBD" ? "TBD" : price}
        </p>
        <Link
          className="mt-auto inline-flex items-center justify-center rounded-lg bg-brand-gold px-4 py-3 text-sm font-bold text-brand-ink no-underline transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
          to={`/products/${encodeURIComponent(product.id)}`}
        >
          Lihat detail
        </Link>
      </div>
    </article>
  );
};

export default memo(ProductCard);
