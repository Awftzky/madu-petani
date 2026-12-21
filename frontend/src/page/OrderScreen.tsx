import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { Field, FieldGroup, FieldLabel, Input, NativeSelect, Textarea } from "../components/ui/form-fields";
import { displayText } from "../data/displayText";
import { formatPrice } from "../data/products";
import { useProducts } from "../providers/ProductsProvider";
import { useCompany } from "../providers/CompanyProvider";

interface OrderFormValues {
  fullName: string;
  phone: string;
  email: string;
  product: string;
  quantity: string;
  message: string;
}

const fieldMessages: Record<string, string> = {
  "full-name": "Isi nama lengkap dengan paling banyak 100 karakter.",
  phone: "Masukkan nomor telepon yang valid dengan 8–15 digit.",
  email: "Masukkan alamat surel yang valid.",
  product: "Pilih produk yang ingin dipesan.",
  quantity: "Masukkan jumlah dalam angka bulat, minimal 1.",
  message: "Tulis catatan dengan paling banyak 1.000 karakter.",
};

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
  const [invalidField, setInvalidField] = useState("");
  const { company } = useCompany();

  useEffect(() => {
    setFormValues((currentValues) => ({ ...currentValues, product: initialProduct }));
  }, [initialProduct]);

  const whatsappNumber = String(company?.whatsappNumber || "").replace(/\D/g, "");
  const hasWhatsAppNumber = /^628\d{7,12}$/.test(whatsappNumber);
  const businessAddress = displayText(company?.addressText?.trim());
  const operatingHours = displayText(company?.operatingHours?.trim());
  const instagramUrl =
    company?.instagramUrl || "https://www.instagram.com/madupetani_";


  useEffect(() => {
    document.title = "Pesan / Kontak | MADU PETANI";
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
    setStatus("");
    setInvalidField("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    const fullName = formValues.fullName.trim();
    const phone = formValues.phone.trim();
    const email = formValues.email.trim();
    const quantity = Number(formValues.quantity);
    const selectedProduct = products.find(
      (product) => product.id === formValues.product,
    );
    const invalid = form.querySelector<HTMLElement>(":invalid")?.id
      || (!fullName ? "full-name" : "")
      || (!/^\+?[0-9(][0-9() .-]*$/.test(phone) || !/^\d{8,15}$/.test(phone.replace(/\D/g, "")) ? "phone" : "")
      || (!selectedProduct ? "product" : "")
      || (!Number.isSafeInteger(quantity) || quantity < 1 ? "quantity" : "");
    if (invalid) {
      setInvalidField(invalid);
      setStatus(fieldMessages[invalid]);
      form.querySelector<HTMLElement>(`#${invalid}`)?.focus();
      return;
    }

    setInvalidField("");
    if (!hasWhatsAppNumber || !selectedProduct) {
      setStatus("Nomor WhatsApp toko belum tersedia. Silakan hubungi kami melalui kanal resmi lainnya.");
      return;
    }
    const message = [
      `Halo ${company?.brandName || "MADU PETANI"}, saya ingin memesan madu.`,
      "",
      `Nama: ${fullName}`,
      `Nomor WhatsApp / telepon: ${phone}`,
      `Surel: ${email}`,
      "",
      `Produk: ${selectedProduct.name}`,
      `Jumlah: ${quantity}`,
      `Catatan: ${formValues.message.trim() || "—"}`,
    ].join("\n");
    window.location.assign(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`);
  };

  const validationProps = (id: string) => ({
    "aria-invalid": invalidField === id || undefined,
    "aria-describedby": invalidField === id ? "order-form-status" : undefined,
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <section className="mb-9 rounded-[2rem] bg-brand-forest px-6 py-9 text-brand-white sm:px-10 sm:py-12">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
          {company?.brandName || "MADU PETANI"}
        </p>
        <h1 className="m-0 font-display text-4xl font-bold text-brand-white sm:text-5xl">
          Pesan / Kontak
        </h1>
        <p className="mb-0 mt-4 max-w-2xl leading-7 text-brand-white/75">
          Isi formulir berikut untuk menyampaikan pertanyaan atau permintaan
          pesanan.
        </p>
        <p
          id="order-form-status"
          aria-live="polite"
          role="status"
          className="mb-0 mt-3 text-sm text-brand-white/75"
        >
          {status || (hasWhatsAppNumber
            ? "Anda dapat meninjau pesan di WhatsApp sebelum mengirimnya."
            : "Nomor WhatsApp toko belum tersedia.")}
        </p>
      </section>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)]">
        <section className="rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 mt-0 font-display text-2xl font-bold text-brand-ink">
            Formulir Pesan / Kontak
          </h2>
          <form className="space-y-5" noValidate onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="full-name">Nama lengkap</FieldLabel>
                <Input
                  id="full-name"
                  name="fullName"
                  autoComplete="name"
                  maxLength={100}
                  value={formValues.fullName}
                  onChange={handleChange}
                  {...validationProps("full-name")}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="phone">Nomor WhatsApp / telepon</FieldLabel>
                <Input
                  type="tel"
                  id="phone"
                  name="phone"
                  autoComplete="tel"
                  maxLength={30}
                  value={formValues.phone}
                  onChange={handleChange}
                  {...validationProps("phone")}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Alamat surel</FieldLabel>
                <Input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  value={formValues.email}
                  onChange={handleChange}
                  {...validationProps("email")}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="product">Pilih produk</FieldLabel>
                <NativeSelect
                  id="product"
                  name="product"
                  value={formValues.product}
                  onChange={handleChange}
                  {...validationProps("product")}
                  required
                >
                  <option value="">-- Pilih produk --</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({formatPrice(product.price ?? product.priceRupiah)})
                    </option>
                  ))}
                </NativeSelect>
              </Field>

              <Field>
                <FieldLabel htmlFor="quantity">Jumlah</FieldLabel>
                <Input
                  type="number"
                  id="quantity"
                  name="quantity"
                  min="1"
                  step="1"
                  value={formValues.quantity}
                  onChange={handleChange}
                  {...validationProps("quantity")}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="message">Pesan / catatan</FieldLabel>
                <Textarea
                  id="message"
                  name="message"
                  rows={5}
                  maxLength={1000}
                  value={formValues.message}
                  onChange={handleChange}
                  {...validationProps("message")}
                />
              </Field>
            </FieldGroup>

            <button
              className="inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={!hasWhatsAppNumber}
              aria-describedby="order-form-status"
            >
              Lanjut ke WhatsApp
            </button>
          </form>
        </section>

        <aside className="rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-4 mt-0 font-display text-2xl font-bold text-brand-ink">
            Kontak MADU PETANI
          </h2>
          <p className="mb-5 leading-7 text-brand-muted">
            Hubungi {company?.brandName || "MADU PETANI"} melalui kanal resmi berikut.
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
                "Belum tersedia"
              )}
            </dd>
          </dl>
        </aside>
      </div>
    </main>
  );
};

export default OrderScreen;
