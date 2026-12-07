import { useEffect, useState } from "react";
import { Link } from "react-router";
import halalLogo from "../../assets/images/halal.webp";
import logo from "../../assets/images/profile/logo.webp";
import supplierLogo from "../../assets/images/profile/madu_sulawesi.jpg";
import { displayText } from "../../data/displayText";
import { getCompanyProfile } from "../../services/companyApi";
import type { CompanyProfile } from "../../types";

const highlights = [
  "DISTRIBUTOR MADU",
  "MADU DARI SULAWESI",
  "DIKEMAS OLEH MADU PETANI",
  "MADU HUTAN & TERNAK",
];

const navigationLinks = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/products" },
  { label: "Tentang Kami", href: "/about" },
  { label: "Pesan / Kontak", href: "/order" },
];

const collectionLinks = [
  { label: "Madu Hutan", href: "/products?category=Madu%20Hutan" },
  { label: "Madu Ternak", href: "/products?category=Madu%20Ternak" },
  { label: "Asal Madu", href: "/about" },
];

const InstagramLink = () => (
  <a
    className="font-semibold underline decoration-brand-ink/30 underline-offset-4 transition hover:text-brand-forest"
    href="https://www.instagram.com/madupetani_"
    target="_blank"
    rel="noopener noreferrer"
  >
    Instagram MADU PETANI
  </a>
);

const TrustStrip = () => (
  <section
    className="value-marquee overflow-hidden bg-brand-forest py-4 text-brand-white"
    aria-label="Sekilas tentang MADU PETANI"
  >
    <div className="value-marquee-track flex w-max" aria-live="off">
      {[0, 1].map((copy) => (
        <div
          key={copy}
          className="flex shrink-0 items-center gap-6 px-6 sm:gap-8 sm:px-8"
          aria-hidden={copy === 1 ? "true" : undefined}
        >
          {highlights.map((highlight) => (
            <span
              key={highlight}
              className="flex items-center gap-3 whitespace-nowrap"
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-brand-gold"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 2.8 19 5v6.2c0 4.5-2.9 7.8-7 10-4.1-2.2-7-5.5-7-10V5l7-2.2Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m8.8 11.8 2.1 2.1 4.4-4.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-display text-sm font-bold uppercase tracking-[0.12em] sm:text-base">
                {highlight}
              </span>
              <span className="text-brand-gold" aria-hidden="true">
                •
              </span>
            </span>
          ))}
        </div>
      ))}
    </div>
  </section>
);

const SiteFooter = () => {
  const [company, setCompany] = useState<CompanyProfile>(() =>
    getCompanyProfile(),
  );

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

  const whatsappNumber = String(company.whatsappNumber || "").replace(
    /\D/g,
    "",
  );
  const hasWhatsAppNumber = /^628\d{7,}$/.test(whatsappNumber);
  const whatsappMessage = `Halo ${company.brandName || "MADU PETANI"}, saya ingin bertanya tentang pilihan madu yang tersedia.`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const address = displayText(company.addressText?.trim());
  const operatingHours = displayText(company.operatingHours?.trim());

  return (
    <>
      <TrustStrip />
      <footer className="bg-brand-gold text-brand-ink">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 sm:py-14 md:grid-cols-2 xl:grid-cols-4">
          <section aria-labelledby="footer-brand-heading">
            <div className="flex items-center gap-3">
              <img
                className="h-12 w-12 rounded-full object-cover"
                src={logo}
                alt="Logo MADU PETANI"
              />
              <h2
                id="footer-brand-heading"
                className="m-0 font-display text-2xl font-bold tracking-[0.08em]"
              >
                {company.brandName || "MADU PETANI"}
              </h2>
            </div>
            <nav aria-label="Navigasi bagian bawah" className="mt-6">
              <ul className="m-0 grid list-none gap-3 p-0 text-sm">
                {navigationLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      className="font-semibold underline decoration-brand-ink/30 underline-offset-4 transition hover:text-brand-forest"
                      to={link.href}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </section>

          <section aria-labelledby="footer-collection-heading">
            <h2
              id="footer-collection-heading"
              className="m-0 font-display text-xl font-bold tracking-[0.08em]"
            >
              KOLEKSI MADU
            </h2>
            <ul className="mt-6 grid list-none gap-3 p-0 text-sm">
              {collectionLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    className="font-semibold underline decoration-brand-ink/30 underline-offset-4 transition hover:text-brand-forest"
                    to={link.href}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="footer-find-heading">
            <h2
              id="footer-find-heading"
              className="m-0 font-display text-xl font-bold tracking-[0.08em]"
            >
              TEMUKAN KAMI
            </h2>
            <dl className="mb-0 mt-6 grid gap-4 text-sm leading-6">
              <div>
                <dt className="font-bold">Alamat</dt>
                <dd className="mb-0 mt-1 whitespace-pre-line">{address}</dd>
              </div>
              <div>
                <dt className="font-bold">Jam operasional</dt>
                <dd className="mb-0 mt-1 whitespace-pre-line">
                  {operatingHours}
                </dd>
              </div>
              <div>
                <dt className="font-bold">WhatsApp</dt>
                <dd className="mb-0 mt-1">
                  {hasWhatsAppNumber ? (
                    <a
                      className="font-semibold underline decoration-brand-ink/30 underline-offset-4 hover:text-brand-forest"
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      +{whatsappNumber}
                    </a>
                  ) : (
                    "Belum tersedia"
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="footer-order-heading">
            <h2
              id="footer-order-heading"
              className="m-0 font-display text-xl font-bold tracking-[0.08em]"
            >
              HUBUNGI &amp; PESAN
            </h2>
            <p className="mb-0 mt-6 text-sm leading-6">
              Pesan atau tanyakan informasi tentang pilihan madu yang tersedia.
            </p>
            {hasWhatsAppNumber ? (
              <a
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-forest px-5 py-3 font-bold text-brand-white no-underline transition hover:bg-brand-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 8.5c.2 2.4 2.1 4.3 4.5 4.5l1.2-1.2 2 1c-.2 1.3-1.2 2.2-2.5 2.2-3.6-.2-6.5-3.1-6.7-6.7 0-1.3.9-2.3 2.2-2.5l1 2L9 8.5Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
                Hubungi lewat WhatsApp
              </a>
            ) : (
              <button
                className="mt-5 inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-brand-forest px-5 py-3 font-bold text-brand-white/70"
                type="button"
                disabled
                title="Nomor WhatsApp belum tersedia"
              >
                Hubungi lewat WhatsApp
              </button>
            )}
            <div className="mt-5">
              <InstagramLink />
            </div>
          </section>
        </div>

        <div className="border-t border-brand-ink/15">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
            <div>
              <h2 className="m-0 text-xl font-bold">Pemasok Madu</h2>
              <a
                className="mt-2 inline-flex max-w-full items-center gap-3 rounded-lg text-sm text-brand-ink no-underline hover:text-brand-forest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-forest"
                href="https://www.instagram.com/pusatmadusulawesi/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="h-12 w-12 shrink-0 rounded-full"
                  src={supplierLogo}
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                />
                <span className="min-w-0">
                  <span className="block font-bold">PUSAT MADU SULAWESI</span>
                  <span className="block underline decoration-brand-ink/30 underline-offset-4">
                    @pusatmadusulawesi
                  </span>
                </span>
              </a>
            </div>
            <img
              className="h-16 w-auto"
              src={halalLogo}
              alt="Logo Halal Indonesia"
              width={960}
              height={1718}
              loading="lazy"
            />
          </div>
        </div>

        <div className="border-t border-brand-ink/15">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="m-0">
              © 2026 MADU PETANI. Produk Madu Asli Sulawesi.
            </p>
            <Link
              className="w-fit font-semibold underline decoration-brand-ink/30 underline-offset-4 transition hover:text-brand-forest"
              to="/admin/login"
            >
              Masuk Pengelola
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
};

export default SiteFooter;
