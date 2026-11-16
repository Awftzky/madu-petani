import { useEffect, useState } from "react";
import { formatPrice } from "../data/products";
import { getCompanyProfile } from "../services/companyApi";

const ProductDetailScreen = ({ product }) => {
  const [company, setCompany] = useState(() => getCompanyProfile());

  useEffect(() => {
    document.title = `${product.name} | MADU PETANI`;
  }, [product.name]);

  useEffect(() => {
    const refreshCompany = () => setCompany(getCompanyProfile());
    const refreshFromStorage = (event) => {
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

  const category = product.category || "TBD";
  const nectar = product.nectarType || product.nectar || "TBD";
  const volume =
    typeof product.sizeMl === "number"
      ? `${product.sizeMl} ml`
      : product.size || "TBD";
  const price = formatPrice(product.price ?? product.priceRupiah);
  const origin = product.origin || "TBD";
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
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-brand-muted">
        <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
          <li>
            <a
              className="font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
              href="/products"
            >
              Produk
            </a>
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
            src={product.image || product.imageUrl || product.imagePath}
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
                  Pesan via WhatsApp
                </a>
              ) : (
                <button
                  className="inline-flex flex-1 cursor-not-allowed items-center justify-center rounded-full bg-brand-gold/50 px-5 py-3 text-center font-bold text-brand-ink/60"
                  type="button"
                  disabled
                  title="Nomor WhatsApp belum tersedia"
                >
                  Pesan via WhatsApp
                </button>
              )}
              <a
                className="inline-flex flex-1 items-center justify-center rounded-full border border-brand-forest/30 px-5 py-3 text-center font-bold text-brand-ink no-underline transition hover:bg-brand-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                href={`/order?product=${encodeURIComponent(product.id)}`}
              >
                Pesan via Form
              </a>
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
                  {badge.title}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-7" aria-label="Informasi detail produk">
            <details className="group border-b border-brand-border py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink marker:hidden">
                Deskripsi &amp; Profil Rasa
                <span className="text-brand-amber transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mb-1 mt-4 leading-7 text-brand-muted">
                {product.flavorProfile || product.description || product.shortDescription ||
                  "Deskripsi dan profil rasa: TBD."}
              </p>
            </details>
            <details className="group border-b border-brand-border py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink marker:hidden">
                Manfaat &amp; Cara Konsumsi
                <span className="text-brand-amber transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mb-1 mt-4 leading-7 text-brand-muted">
                {product.benefitsAndUsage || "Informasi manfaat dan cara konsumsi: TBD."}
              </p>
            </details>
            <details className="group border-b border-brand-border py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink marker:hidden">
                Asal Panen &amp; Penyimpanan
                <span className="text-brand-amber transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div className="mt-4 space-y-2 leading-7 text-brand-muted">
                <p className="m-0">
                  <strong className="text-brand-ink">Asal panen:</strong> {origin}
                </p>
                <p className="m-0">
                  <strong className="text-brand-ink">Cerita panen:</strong>{" "}
                  {product.harvestStory || "TBD"}
                </p>
                <p className="m-0">
                  <strong className="text-brand-ink">Penyimpanan:</strong>{" "}
                  {product.storageInstructions || product.storage || "TBD"}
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
