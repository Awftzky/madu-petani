import { useEffect, useState } from "react";
import { Link } from "react-router";
import ProductGrid from "../components/products/ProductGrid";
import { useProducts } from "../providers/ProductsProvider";
import { getCompanyProfile } from "../services/companyApi";
import type { CompanyProfile } from "../types";

const HomeScreen = () => {
  const { products } = useProducts();
  const [company, setCompany] = useState<CompanyProfile>(() => getCompanyProfile());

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

  useEffect(() => {
    document.title = "Beranda | MADU PETANI";
  }, []);

  const selectedFeatured = products.filter((product) => product.isFeatured);
  const featuredProducts = (
    selectedFeatured.length ? selectedFeatured : products
  ).slice(0, 4);
  const trustPillars = Array.isArray(company.trustPillars)
    ? company.trustPillars
    : [];
  const testimonials = Array.isArray(company.testimonials)
    ? company.testimonials.slice(0, 4)
    : [];
  const learningProducts = products.slice(0, 3);

  return (
    <main>
      <section className="overflow-hidden bg-brand-forest text-brand-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-20">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
              Madu dari Sulawesi · MADU PETANI
            </p>
            <h1 className="m-0 max-w-2xl font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              {company.heroTitle || company.brandName || "MADU PETANI"}
            </h1>
            <p className="mb-0 mt-6 max-w-xl text-base leading-8 text-brand-white/75 sm:text-lg">
              {company.heroSubtitle || "TBD"}
            </p>

            <ul
              className="mt-7 flex list-none flex-wrap gap-2 p-0"
              aria-label="Keunggulan madu"
            >
              {["100% Murni", "Dari Sulawesi", "Petani Lokal"].map((badge) => (
                <li
                  key={badge}
                  className="rounded-full border border-brand-white/20 bg-brand-white/5 px-4 py-2 text-sm font-semibold text-brand-white"
                >
                  {badge}
                </li>
              ))}
            </ul>

            <Link
              className="mt-8 inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink no-underline transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              to="/products"
            >
              Lihat koleksi madu{" "}
              <span className="ml-2" aria-hidden="true">
                ↗
              </span>
            </Link>
          </div>

          <figure className="relative m-0">
            <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-brand-gold/25" />
            <img
              className="relative aspect-[4/3] w-full rounded-[1.6rem] bg-brand-cream object-cover shadow-2xl"
              src={company.heroImageUrl || company.aboutImageUrl}
              alt={company.heroImageAlt || "Produk madu MADU PETANI"}
              fetchPriority="high"
            />
            <figcaption className="absolute bottom-4 left-5 rounded-xl bg-brand-white px-5 py-3 text-sm font-semibold text-brand-ink shadow-lg sm:left-8">
              {company.brandName || "MADU PETANI"} · Sulawesi
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
              Pilihan produk
            </p>
            <h2 className="m-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              Pilihan Madu Kami
            </h2>
          </div>
          <Link
            className="font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4 hover:text-brand-amber"
            to="/products"
          >
            Lihat semua produk <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {featuredProducts.length > 0 ? (
          <ProductGrid products={featuredProducts} />
        ) : (
          <p className="rounded-2xl bg-brand-white p-6 text-brand-muted">
            Produk akan ditampilkan setelah tersedia.
          </p>
        )}
      </section>

      <section className="bg-brand-forest text-brand-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
            Dari petani Sulawesi
          </p>
          <h2 className="mb-8 mt-0 max-w-2xl font-display text-3xl font-bold sm:text-4xl">
            Kenapa Memilih Madu Petani?
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trustPillars.map((pillar, index) => (
              <article
                key={pillar.title}
                className="rounded-2xl border border-brand-white/15 bg-brand-white/5 p-5 sm:p-6"
              >
                <span
                  className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold font-bold text-brand-ink"
                  aria-hidden="true"
                >
                  0{index + 1}
                </span>
                <h3 className="m-0 font-display text-xl font-bold">
                  {pillar.title}
                </h3>
                <p className="mb-0 mt-3 text-sm leading-6 text-brand-white/70">
                  {pillar.description || "Informasi selengkapnya: TBD."}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <figure className="m-0 overflow-hidden rounded-[2rem] bg-brand-white p-3 shadow-sm">
            <img
              className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              src={company.aboutImageUrl || company.heroImageUrl}
              loading="lazy"
              alt={
                company.aboutImageAlt ||
                "Madu dan produk MADU PETANI dari Sulawesi"
              }
            />
          </figure>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
              Asal dan cerita
            </p>
            <h2 className="m-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              {company.aboutTitle || "Cerita MADU PETANI"}
            </h2>
            <p className="mb-0 mt-5 max-w-xl whitespace-pre-line leading-8 text-brand-muted">
              {company.brandStory || "TBD"}
            </p>
            <Link
              className="mt-6 inline-flex font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4 hover:text-brand-amber"
              to="/products"
            >
              Jelajahi produk{" "}
              <span className="ml-2" aria-hidden="true">
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
            Kenali sebelum menikmati
          </p>
          <h2 className="m-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Manfaat dan Cara Menikmati Madu
          </h2>
          <p className="mb-0 mt-4 leading-7 text-brand-muted">
            Baca informasi manfaat dan cara konsumsi berdasarkan keterangan tiap
            produk.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {learningProducts.map((product) => (
            <article
              key={product.id}
              className="flex h-full flex-col rounded-2xl border border-brand-border bg-brand-white p-6"
            >
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-amber">
                {product.nectarType
                  ? `Nektar ${product.nectarType}`
                  : "Informasi produk"}
              </p>
              <h3 className="m-0 font-display text-xl font-bold text-brand-ink">
                {product.name}
              </h3>
              <p className="mb-5 mt-3 flex-1 leading-7 text-brand-muted">
                {product.benefitsAndUsage ||
                  product.shortDescription ||
                  "Informasi manfaat dan cara konsumsi: TBD."}
              </p>
              <Link
                className="w-fit font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4 hover:text-brand-amber"
                to={`/products/${encodeURIComponent(product.id)}`}
              >
                Pelajari produk
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-brand-border bg-brand-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
            Cerita pelanggan
          </p>
          <h2 className="mb-8 mt-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Kata Mereka
          </h2>
          {testimonials.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {testimonials.map((testimonial, index) => (
                <article
                  key={`${testimonial.customerName}-${index}`}
                  className="flex h-full flex-col rounded-2xl border border-brand-border bg-brand-cream p-6"
                >
                  <p className="m-0 flex-1 leading-7 text-brand-ink">
                    “{testimonial.quote}”
                  </p>
                  <p className="mb-0 mt-5 text-sm font-bold text-brand-forest">
                    {testimonial.customerName}
                  </p>
                  {testimonial.variantBought && (
                    <p className="mb-0 mt-1 text-xs text-brand-muted">
                      {testimonial.variantBought}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="m-0 rounded-2xl bg-brand-cream p-6 text-brand-muted">
              Testimoni pelanggan akan ditampilkan setelah tersedia.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default HomeScreen;
