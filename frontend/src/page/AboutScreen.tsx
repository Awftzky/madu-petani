import { useEffect, useState } from "react";
import { Link } from "react-router";
import { displayText } from "../data/displayText";
import { getCompanyProfile } from "../services/companyApi";
import type { CompanyProfile } from "../types";

const AboutScreen = () => {
  const [company, setCompany] = useState<CompanyProfile>(() => getCompanyProfile());

  useEffect(() => {
    document.title = "Tentang Kami | MADU PETANI";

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

  const pillars = Array.isArray(company.trustPillars) ? company.trustPillars : [];
  const brandName = company.brandName || "MADU PETANI";

  return (
    <main>
      <header className="bg-brand-forest text-brand-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
            Tentang {brandName}
          </p>
          <h1 className="m-0 max-w-4xl font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            {displayText(company.aboutTitle || brandName)}
          </h1>
          <p className="mb-0 mt-5 max-w-2xl text-base leading-8 text-brand-white/80 sm:text-lg">
            {displayText(company.brandOverview || company.heroSubtitle)}
          </p>
        </div>
      </header>

      <section className="bg-brand-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <figure className="m-0 overflow-hidden rounded-[2rem] bg-brand-white p-3 shadow-sm">
            <img
              className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              src={company.aboutImageUrl || company.heroImageUrl}
              alt={company.aboutImageAlt || `Produk ${brandName}`}
            />
          </figure>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
              Asal madu dan cerita usaha
            </p>
            <h2 className="m-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              Cerita kami
            </h2>
            <p className="mb-0 mt-5 whitespace-pre-line leading-8 text-brand-muted">
              {displayText(company.brandStory)}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-2">
        <article className="rounded-2xl border border-brand-border bg-brand-white p-6 sm:p-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
            Arah kami
          </p>
          <h2 className="m-0 font-display text-2xl font-bold text-brand-ink">Visi</h2>
          <p className="mb-0 mt-4 whitespace-pre-line leading-7 text-brand-muted">
            {displayText(company.vision)}
          </p>
        </article>
        <article className="rounded-2xl border border-brand-border bg-brand-white p-6 sm:p-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
            Pegangan kami
          </p>
          <h2 className="m-0 font-display text-2xl font-bold text-brand-ink">Nilai-Nilai</h2>
          <p className="mb-0 mt-4 whitespace-pre-line leading-7 text-brand-muted">
            {displayText(company.values)}
          </p>
        </article>
      </section>

      <section className="bg-brand-forest text-brand-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
            Cara kami bekerja
          </p>
          <h2 className="mb-8 mt-0 max-w-2xl font-display text-3xl font-bold sm:text-4xl">
            Prinsip yang kami jaga
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, index) => (
              <article
                key={`${pillar.title}-${index}`}
                className="rounded-2xl border border-brand-white/15 bg-brand-white/5 p-5 sm:p-6"
              >
                <span className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold font-bold text-brand-ink" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3 className="m-0 font-display text-xl font-bold">{displayText(pillar.title)}</h3>
                <p className="mb-0 mt-3 text-sm leading-6 text-brand-white/75">
                  {displayText(pillar.description)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-cream">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-amber">
              Kunjungi dan hubungi kami
            </p>
            <h2 className="m-0 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              Informasi usaha
            </h2>
            <dl className="mb-0 mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-semibold text-brand-muted">Alamat usaha</dt>
                <dd className="mb-0 mt-1 whitespace-pre-line font-medium leading-7 text-brand-ink">
                  {displayText(company.addressText)}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-brand-muted">Jam operasional</dt>
                <dd className="mb-0 mt-1 whitespace-pre-line font-medium leading-7 text-brand-ink">
                  {displayText(company.operatingHours)}
                </dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink no-underline transition hover:bg-brand-gold-hover" to="/products">
              Lihat produk
            </Link>
            <Link className="inline-flex rounded-full border border-brand-forest px-6 py-3 font-bold text-brand-forest no-underline transition hover:border-brand-forest-hover hover:bg-brand-forest-hover hover:text-brand-white" to="/order">
              Hubungi kami
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutScreen;
