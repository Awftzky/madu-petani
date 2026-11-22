import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { formatPrice } from "../data/products";
import { useProducts } from "../providers/ProductsProvider";
import { getCompanyProfile } from "../services/companyApi";
import type { CompanyProfile } from "../types";

interface OrderFormValues {
  fullName: string;
  phone: string;
  email: string;
  product: string;
  quantity: string;
  message: string;
}

const OrderScreen = () => {
  const { products } = useProducts();
  const [searchParams] = useSearchParams();
  const requestedProductId = searchParams.get("product") || "";
  const initialProduct = products.some(
    (product) => product.id === requestedProductId,
  )
    ? requestedProductId
    : "";

  const [formValues, setFormValues] = useState<OrderFormValues>({
    fullName: "",
    phone: "",
    email: "",
    product: initialProduct,
    quantity: "",
    message: "",
  });
  const [status, setStatus] = useState("");
  const [company, setCompany] = useState<CompanyProfile>(() => getCompanyProfile());

  useEffect(() => {
    setFormValues((currentValues) => ({ ...currentValues, product: initialProduct }));
  }, [initialProduct]);

  const whatsappNumber = String(company.whatsappNumber || "").replace(/\D/g, "");
  const hasWhatsAppNumber = /^628\d+$/.test(whatsappNumber);
  const businessAddress = company.addressText?.trim() || "TBD";
  const operatingHours = company.operatingHours?.trim() || "TBD";
  const instagramUrl =
    company.instagramUrl || "https://www.instagram.com/madupetani_";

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
    document.title = "Pesan / Kontak | MADU PETANI";
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
    setStatus("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    if (!form.checkValidity()) {
      setStatus("Mohon lengkapi data wajib dan periksa kembali alamat email.");
      form.querySelector<HTMLElement>(":invalid")?.focus();
      return;
    }

    const selectedProduct = products.find(
      (product) => product.id === formValues.product,
    );
    if (!selectedProduct) {
      setStatus("Pilih produk yang ingin dipesan.");
      return;
    }
    setStatus(
      `Data pesanan ${selectedProduct.name} sebanyak ${formValues.quantity} produk sudah disiapkan. Pengiriman formulir belum aktif.`,
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <section className="mb-9 rounded-[2rem] bg-brand-forest px-6 py-9 text-brand-white sm:px-10 sm:py-12">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
          {company.brandName || "MADU PETANI"}
        </p>
        <h1 className="m-0 font-display text-4xl font-bold text-brand-white sm:text-5xl">
          Pesan / Kontak
        </h1>
        <p className="mb-0 mt-4 max-w-2xl leading-7 text-brand-white/75">
          Isi formulir berikut untuk menyampaikan pertanyaan atau permintaan
          pesanan.
        </p>
        <p
          aria-live="polite"
          role="status"
          className="mb-0 mt-3 text-sm text-brand-white/75"
        >
          {status || "Pengiriman formulir belum aktif: TBD."}
        </p>
      </section>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)]">
        <section className="rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 mt-0 font-display text-2xl font-bold text-brand-ink">
            Formulir Pesan / Kontak
          </h2>
          <form className="space-y-5" noValidate onSubmit={handleSubmit}>
            <p className="m-0">
              <label className="block font-semibold text-brand-ink" htmlFor="full-name">
                Nama lengkap
              </label>
              <input
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
                type="text"
                id="full-name"
                name="fullName"
                autoComplete="name"
                value={formValues.fullName}
                onChange={handleChange}
                required
              />
            </p>

            <p className="m-0">
              <label className="block font-semibold text-brand-ink" htmlFor="phone">
                Nomor WhatsApp / telepon
              </label>
              <input
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
                type="tel"
                id="phone"
                name="phone"
                autoComplete="tel"
                value={formValues.phone}
                onChange={handleChange}
                required
              />
            </p>

            <p className="m-0">
              <label className="block font-semibold text-brand-ink" htmlFor="email">
                Email
              </label>
              <input
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={formValues.email}
                onChange={handleChange}
                required
              />
            </p>

            <p className="m-0">
              <label className="block font-semibold text-brand-ink" htmlFor="product">
                Pilih produk
              </label>
              <select
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
                id="product"
                name="product"
                value={formValues.product}
                onChange={handleChange}
                required
              >
                <option value="">-- Pilih produk --</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({formatPrice(product.price ?? product.priceRupiah)})
                  </option>
                ))}
              </select>
            </p>

            <p className="m-0">
              <label className="block font-semibold text-brand-ink" htmlFor="quantity">
                Jumlah
              </label>
              <input
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
                type="number"
                id="quantity"
                name="quantity"
                min="1"
                value={formValues.quantity}
                onChange={handleChange}
                required
              />
            </p>

            <p className="m-0">
              <label className="block font-semibold text-brand-ink" htmlFor="message">
                Pesan / catatan
              </label>
              <textarea
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30"
                id="message"
                name="message"
                rows={5}
                value={formValues.message}
                onChange={handleChange}
              />
            </p>

            <button
              className="inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              type="submit"
            >
              Kirim
            </button>
          </form>
        </section>

        <aside className="rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-4 mt-0 font-display text-2xl font-bold text-brand-ink">
            Kontak MADU PETANI
          </h2>
          <p className="mb-5 leading-7 text-brand-muted">
            Hubungi {company.brandName || "MADU PETANI"} melalui kanal resmi berikut.
          </p>
          <a
            className="font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4 hover:text-brand-amber"
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Kunjungi Instagram MADU PETANI
          </a>
          <dl className="mb-0 mt-7 grid grid-cols-[auto_1fr] gap-x-4 gap-y-4 border-t border-brand-border pt-5 text-sm leading-6">
            <dt className="text-brand-muted">Alamat usaha</dt>
            <dd className="m-0 font-medium text-brand-ink">{businessAddress}</dd>
            <dt className="text-brand-muted">Jam operasional</dt>
            <dd className="m-0 font-medium text-brand-ink">{operatingHours}</dd>
            <dt className="text-brand-muted">WhatsApp</dt>
            <dd className="m-0 font-medium text-brand-ink">
              {hasWhatsAppNumber ? (
                <a
                  className="underline decoration-brand-gold underline-offset-4"
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +{whatsappNumber}
                </a>
              ) : (
                "TBD"
              )}
            </dd>
          </dl>
        </aside>
      </div>
    </main>
  );
};

export default OrderScreen;
