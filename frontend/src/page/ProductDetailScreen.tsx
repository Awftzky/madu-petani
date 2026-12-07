import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { displayText } from "../data/displayText";
import { formatPrice } from "../data/products";
import { useProducts } from "../providers/ProductsProvider";
import { getCompanyProfile } from "../services/companyApi";
import type { CompanyProfile } from "../types";

const ProductDetailScreen = () => {
  const { id } = useParams();
  const { products } = useProducts();
  const product = products.find((item) => item.id === id);
  const [company, setCompany] = useState<CompanyProfile>(() => getCompanyProfile());

  useEffect(() => {
    document.title = product ? `${product.name} | MADU PETANI` : "Produk | MADU PETANI";
  }, [product]);

  useEffect(() => {
    const refreshCompany = () => setCompany(getCompanyProfile());
    const refreshFromStorage = (event: StorageEvent) => {
      if (event.key === "madu-petani-company-profile" || event.key === null) {
        refreshCompany();
      }
    };

    window.addEventListener("company-profile-updated", refreshCompany);
    window.addEventListener("storage", refreshFromStorage);
    return () => {
      window.removeEventListener("company-profile-updated", refreshCompany);
      window.removeEventListener("storage", refreshFromStorage);
    };
  }, []);

  if (!product) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-start justify-center px-5 py-12 sm:px-8">
        <h1 className="m-0 font-display text-3xl font-bold text-brand-ink">Produk tidak ditemukan</h1>
        <p className="mt-3 text-brand-muted">Produk ini mungkin sudah tidak tersedia.</p>
        <Link className="font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4" to="/products">
          Kembali ke katalog
        </Link>
      </main>
    );
  }

  const category = displayText(product.category);
  const nectar = displayText(product.nectarType || product.nectar);
  const volume =
    typeof product.sizeMl === "number"
      ? `${product.sizeMl} ml`
      : displayText(product.size);
  const price = formatPrice(product.price ?? product.priceRupiah);
  const origin = displayText(product.origin);
  const whatsappNumber = String(company.whatsappNumber || "").replace(/\D/g, "");
  const hasWhatsAppNumber = /^628\d+$/.test(whatsappNumber);
  const whatsappMessage = [
    `Halo ${company.brandName || "MADU PETANI"}, saya ingin memesan:`,
    `Produk: ${product.name}`,
    `Volume: ${volume}`,
    `Harga: ${price}`,
  ].join("\n");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const trustBadges = Array.isArray(company.trustPillars)
    ? company.trustPillars.slice(0, 3)
    : [];
  const categoryClass =
    category === "Madu Hutan"
      ? "bg-brand-forest text-brand-white"
      : category === "Madu Ternak"
        ? "bg-brand-gold text-brand-ink"
        : "bg-brand-cream text-brand-muted";

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <nav aria-label="Jejak navigasi" className="mb-6 text-sm text-brand-muted">
        <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
          <li>
            <Link
              className="font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
              to="/products"
            >
              Produk
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="max-w-[16rem] truncate text-brand-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <article className="grid overflow-hidden rounded-[2rem] border border-brand-border bg-brand-white shadow-sm lg:grid-cols-[1.15fr_0.85fr]">
        <figure className="m-0 flex min-h-80 items-center bg-brand-cream p-5 sm:p-8 lg:p-10">
          <img
            className="aspect-[4/3] w-full rounded-2xl object-cover"
            src={product.image || product.imageUrl || product.imagePath || undefined}
            alt={product.imageAlt || product.name}
          />
        </figure>

        <div className="flex flex-col p-6 sm:p-9 lg:p-10">
          <span className={`mb-4 w-fit rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] ${categoryClass}`}>
            {category}
          </span>
          <h1 className="m-0 font-display text-3xl font-bold leading-tight text-brand-ink sm:text-4xl">
            {product.name}
          </h1>

          <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 border-y border-brand-border py-6 text-sm sm:text-base">
            <dt className="text-brand-muted">Asal panen</dt>
            <dd className="m-0 font-medium text-brand-ink">{origin}</dd>
            <dt className="text-brand-muted">Jenis nektar</dt>
            <dd className="m-0 font-medium text-brand-ink">{nectar}</dd>
            <dt className="text-brand-muted">Volume</dt>
            <dd className="m-0 font-medium text-brand-ink">{volume}</dd>
            <dt className="text-brand-muted">Harga</dt>
            <dd className="m-0 font-bold text-brand-ink">{price}</dd>
          </dl>

          <section className="mt-6 rounded-2xl bg-brand-cream p-5 sm:p-6" aria-labelledby="order-heading">
            <h2 id="order-heading" className="m-0 font-display text-2xl font-bold text-brand-ink">
              Pesan produk
            </h2>
            <p className="mb-5 mt-2 text-sm leading-6 text-brand-muted">
              Pesan langsung melalui WhatsApp atau lanjutkan ke formulir kontak.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              {hasWhatsAppNumber ? (
                <a
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-brand-gold px-5 py-3 text-center font-bold text-brand-ink no-underline transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pesan lewat WhatsApp
                </a>
              ) : (
                <button
                  className="inline-flex flex-1 cursor-not-allowed items-center justify-center rounded-full bg-brand-gold/50 px-5 py-3 text-center font-bold text-brand-ink/60"
                  type="button"
                  disabled
                  title="Nomor WhatsApp belum tersedia"
                >
                  Pesan lewat WhatsApp
                </button>
              )}
              <Link
                className="inline-flex flex-1 items-center justify-center rounded-full border border-brand-forest/30 px-5 py-3 text-center font-bold text-brand-ink no-underline transition hover:bg-brand-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                to={`/order?product=${encodeURIComponent(product.id)}`}
              >
                Pesan lewat formulir
              </Link>
            </div>
            {!hasWhatsAppNumber && (
              <p className="mb-0 mt-3 text-xs text-brand-muted">
                Nomor WhatsApp belum tersedia.
              </p>
            )}
            <ul className="mt-5 flex list-none flex-wrap gap-2 p-0" aria-label="Keunggulan MADU PETANI">
              {trustBadges.map((badge) => (
                <li
                  key={badge.title}
                  className="rounded-full border border-brand-border bg-brand-white px-3 py-2 text-xs font-semibold text-brand-forest"
                >
                  {displayText(badge.title)}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-7" aria-label="Informasi detail produk">
            <details className="group border-b border-brand-border py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink marker:hidden">
                Deskripsi &amp; Profil Rasa
                <span className="text-brand-amber motion-safe:transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mb-1 mt-4 leading-7 text-brand-muted">
                {product.flavorProfile || product.description || product.shortDescription ||
                  "Deskripsi dan profil rasa belum tersedia."}
              </p>
            </details>
            <details className="group border-b border-brand-border py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink marker:hidden">
                Manfaat &amp; Cara Konsumsi
                <span className="text-brand-amber motion-safe:transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mb-1 mt-4 leading-7 text-brand-muted">
                {product.benefitsAndUsage || "Informasi manfaat dan cara konsumsi belum tersedia."}
              </p>
            </details>
            <details className="group border-b border-brand-border py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink marker:hidden">
                Asal Panen &amp; Penyimpanan
                <span className="text-brand-amber motion-safe:transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div className="mt-4 space-y-2 leading-7 text-brand-muted">
                <p className="m-0">
                  <strong className="text-brand-ink">Asal panen:</strong> {origin}
                </p>
                <p className="m-0">
                  <strong className="text-brand-ink">Cerita panen:</strong>{" "}
                  {displayText(product.harvestStory)}
                </p>
                <p className="m-0">
                  <strong className="text-brand-ink">Penyimpanan:</strong>{" "}
                  {displayText(product.storageInstructions || product.storage)}
                </p>
              </div>
            </details>
          </section>
        </div>
      </article>
    </main>
  );
};

export default ProductDetailScreen;
