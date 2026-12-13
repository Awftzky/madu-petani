import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { clearAdminToken, getCurrentAdmin } from "../services/authApi";
import {
  deleteConfirmedProduct,
  maxProductNumber,
  saveConfirmedProduct,
  suggestProductDraft,
} from "../services/adminProductsApi";
import { addProductImages, formatPrice } from "../data/products";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "../services/productsApi";
import {
  getCompanyProfile,
  updateCompanyProfile,
} from "../services/companyApi";
import type {
  CompanyProfile,
  Product,
  ProductCategory,
  ProductInput,
  TrustPillar,
} from "../types";

interface ProductFormValues {
  name: string;
  category: ProductCategory | "";
  nectarType: string;
  origin: string;
  sizeMl: string;
  price: string;
  description: string;
  image: string | null;
}

interface CompanyFormValues {
  brandName: string;
  announcementText: string;
  whatsappNumber: string;
  heroTitle: string;
  heroSubtitle: string;
  brandOverview: string;
  aboutTitle: string;
  brandStory: string;
  vision: string;
  values: string;
  trustSectionTitle: string;
  trustPillars: TrustPillar[];
  addressText: string;
  operatingHours: string;
}

interface AdminNotice {
  type: "error" | "success";
  text: string;
}

const emptyProductForm: ProductFormValues = {
  name: "",
  category: "",
  nectarType: "",
  origin: "",
  sizeMl: "",
  price: "",
  description: "",
  image: null,
};

const emptyCompanyForm: CompanyFormValues = {
  brandName: "MADU PETANI",
  announcementText: "",
  whatsappNumber: "",
  heroTitle: "",
  heroSubtitle: "",
  brandOverview: "",
  aboutTitle: "",
  brandStory: "",
  vision: "",
  values: "",
  trustSectionTitle: "",
  trustPillars: [],
  addressText: "",
  operatingHours: "",
};

const inputClassName =
  "mt-2 block w-full rounded-lg border border-brand-border bg-brand-white px-3 py-2.5 text-brand-ink outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-gold/30";

function companyToForm(profile: CompanyProfile): CompanyFormValues {
  const formValue = (value: string | null | undefined) =>
    value === "TBD" || value == null ? "" : String(value);

  return {
    brandName: formValue(profile.brandName),
    announcementText: formValue(profile.announcementText),
    whatsappNumber: formValue(profile.whatsappNumber),
    heroTitle: formValue(profile.heroTitle),
    heroSubtitle: formValue(profile.heroSubtitle),
    brandOverview: formValue(profile.brandOverview),
    aboutTitle: formValue(profile.aboutTitle),
    brandStory: formValue(profile.brandStory),
    vision: formValue(profile.vision),
    values: formValue(profile.values),
    trustSectionTitle: formValue(profile.trustSectionTitle),
    trustPillars: Array.isArray(profile.trustPillars)
      ? profile.trustPillars.map((pillar) => ({
          title: formValue(pillar.title),
          description: formValue(pillar.description),
        }))
      : [],
    addressText: formValue(profile.addressText),
    operatingHours: formValue(profile.operatingHours),
  };
}

function productVolume(product: Product): string {
  return typeof product.sizeMl === "number"
    ? `${product.sizeMl} ml`
    : product.size && product.size !== "TBD"
      ? product.size
      : "Belum diisi";
}

function productPrice(product: Product): string {
  const price = product.price ?? product.priceRupiah;
  return price == null ? "Belum ditetapkan" : formatPrice(price);
}

const AdminDashboardScreen = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"products" | "company">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<ProductFormValues>(emptyProductForm);
  const [productMessage, setProductMessage] = useState("");
  const [productNotes, setProductNotes] = useState("");
  const [draftNotice, setDraftNotice] = useState<AdminNotice | null>(null);
  const [draftApplied, setDraftApplied] = useState(false);
  const [draftLoading, setDraftLoading] = useState(false);
  const draftRequest = useRef<AbortController | null>(null);
  const pendingBackendId = useRef<number | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [companyForm, setCompanyForm] = useState<CompanyFormValues>(emptyCompanyForm);
  const [companyMessage, setCompanyMessage] = useState("");
  const [notice, setNotice] = useState<AdminNotice | null>(null);

  const updateTrustPillar = (index: number, field: keyof TrustPillar, value: string) => {
    setCompanyForm((currentForm) => ({
      ...currentForm,
      trustPillars: currentForm.trustPillars.map((pillar, pillarIndex) =>
        pillarIndex === index ? { ...pillar, [field]: value } : pillar,
      ),
    }));
  };

  useEffect(() => {
    document.title = "Kelola Toko | MADU PETANI";
    return () => draftRequest.current?.abort();
  }, []);

  useEffect(() => {
    let active = true;
    void getCurrentAdmin().catch(() => {
      if (!active) return;
      clearAdminToken();
      navigate("/admin/login", { replace: true });
    });

    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    const refreshProducts = () => {
      try {
        setProducts(addProductImages(getProducts()));
        setProductsLoading(false);
      } catch {
        setProducts([]);
        setProductsLoading(false);
        setNotice({ type: "error", text: "Daftar produk belum dapat dibuka. Coba muat ulang halaman." });
      }
    };
    const refreshCompany = () => {
      try {
        setCompanyForm(companyToForm(getCompanyProfile()));
      } catch {
        setCompanyMessage("Informasi toko belum dapat dibuka. Coba muat ulang halaman.");
      }
    };

    refreshProducts();
    refreshCompany();
    window.addEventListener("products-updated", refreshProducts);
    window.addEventListener("company-profile-updated", refreshCompany);

    return () => {
      window.removeEventListener("products-updated", refreshProducts);
      window.removeEventListener("company-profile-updated", refreshCompany);
    };
  }, []);

  const openProductForm = (product: Product | null = null) => {
    pendingBackendId.current = product?.backendId ?? null;
    setProductNotes("");
    setDraftNotice(null);
    setDraftApplied(false);
    setEditingProductId(product?.id ?? null);
    setProductForm(
      product
        ? {
            name: product.name || "",
            category: product.category === "TBD" ? "" : product.category || "",
            nectarType: product.nectarType || product.nectar || "",
            origin: product.origin || "",
            sizeMl: product.sizeMl == null ? "" : String(product.sizeMl),
            price:
              (product.price ?? product.priceRupiah) == null
                ? ""
                : String(product.price ?? product.priceRupiah),
            description: product.description || product.shortDescription || "",
            image: product.image || product.imageUrl || product.imagePath || null,
          }
        : emptyProductForm,
    );
    setProductMessage("");
    setNotice(null);
    setProductFormOpen(true);
  };

  const closeProductForm = () => {
    draftRequest.current?.abort();
    draftRequest.current = null;
    setDraftLoading(false);
    setProductFormOpen(false);
  };

  const handleProductDraft = async () => {
    if (draftRequest.current || savingProduct) return;
    const notes = productNotes.trim();
    if (notes.length < 3 || notes.length > 500) {
      setDraftNotice({ type: "error", text: "Isi catatan produk dengan 3 sampai 500 karakter." });
      return;
    }

    const controller = new AbortController();
    draftRequest.current = controller;
    setDraftLoading(true);
    setDraftNotice(null);
    try {
      const draft = await suggestProductDraft(notes, controller.signal);
      if (controller.signal.aborted) return;

      const category = !productForm.category ? draft.category : null;
      const sizeMl = !productForm.sizeMl && draft.sizeMl !== null ? String(draft.sizeMl) : "";
      const price = !productForm.price && draft.priceRupiah !== null ? String(draft.priceRupiah) : "";
      if (!category && !sizeMl && !price) {
        setDraftNotice({ type: "success", text: "Belum ada saran untuk kolom kosong. Anda dapat melanjutkan secara manual." });
        return;
      }

      setProductForm((current) => ({
        ...current,
        category: current.category || category || "",
        sizeMl: current.sizeMl || sizeMl,
        price: current.price || price,
      }));
      setDraftApplied(true);
      setDraftNotice({ type: "success", text: "Draf terisi. Tinjau kembali isian sebelum menekan Simpan Produk." });
    } catch (error) {
      if (!controller.signal.aborted) {
        const text = error instanceof Error ? error.message : "Draf belum dapat dibuat. Coba lagi.";
        setDraftNotice({ type: "error", text });
      }
    } finally {
      if (draftRequest.current === controller) {
        draftRequest.current = null;
        setDraftLoading(false);
      }
    }
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProductMessage("Pilih foto dalam bentuk gambar.");
      event.target.value = "";
      return;
    }
    if (file.size > 1024 * 1024) {
      setProductMessage("Ukuran foto paling besar 1 MB agar dapat disimpan.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const imageData = reader.result;
      if (typeof imageData === "string") {
        setProductForm((current) => ({ ...current, image: imageData }));
        setProductMessage("");
      } else {
        setProductMessage("Foto belum bisa dibaca. Silakan pilih foto lain.");
      }
    };
    reader.onerror = () => {
      setProductMessage("Foto belum bisa dibaca. Silakan pilih foto lain.");
    };
    reader.readAsDataURL(file);
  };

  const handleProductCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const category = event.target.value;
    setProductForm((current) => ({
      ...current,
      category:
        category === "Madu Hutan" || category === "Madu Ternak" ? category : "",
    }));
  };

  const handleProductSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savingProduct || draftRequest.current) return;
    const name = productForm.name.trim();
    const sizeMl = productForm.sizeMl === "" ? null : Number(productForm.sizeMl);
    const price = productForm.price === "" ? null : Number(productForm.price);
    const backendId = pendingBackendId.current;
    const useProductApi = draftApplied || backendId !== null;

    if (!name) {
      setProductMessage("Nama madu perlu diisi.");
      return;
    }
    if (!productForm.category) {
      setProductMessage("Pilih kategori madu terlebih dahulu.");
      return;
    }
    if (sizeMl !== null && (!Number.isInteger(sizeMl) || sizeMl < 1)) {
      setProductMessage("Ukuran harus berupa angka lebih dari 0.");
      return;
    }
    if (price !== null && (!Number.isInteger(price) || price < 0)) {
      setProductMessage("Harga harus berupa angka bulat 0 atau lebih.");
      return;
    }
    if (useProductApi && name.length < 3) {
      setProductMessage("Nama madu harus terdiri dari minimal 3 karakter.");
      return;
    }
    if (useProductApi && sizeMl !== null && sizeMl > maxProductNumber) {
      setProductMessage("Ukuran terlalu besar. Periksa kembali jumlah dalam mililiter.");
      return;
    }
    if (useProductApi && price !== null && (price < 1 || price > maxProductNumber)) {
      setProductMessage("Masukkan harga yang valid mulai dari Rp1, atau kosongkan kolom harga.");
      return;
    }

    const productData: ProductInput = {
      name,
      category: productForm.category,
      nectarType: productForm.nectarType.trim() || null,
      origin: productForm.origin.trim() || null,
      sizeMl,
      size: sizeMl === null ? "TBD" : `${sizeMl} ml`,
      price,
      description: productForm.description.trim() || null,
      shortDescription: productForm.description.trim() || null,
      image: productForm.image || null,
      imageAlt: name,
    };

    setProductMessage("");
    setSavingProduct(true);
    let serverSaved = false;
    try {
      if (useProductApi) {
        const id = await saveConfirmedProduct({
          name,
          category: productForm.category === "TBD" ? null : productForm.category,
          sizeMl,
          priceRupiah: price,
        }, backendId);
        pendingBackendId.current = id;
        productData.backendId = id;
        serverSaved = true;
      }
      if (editingProductId) {
        const updatedProduct = updateProduct(editingProductId, productData);
        if (!updatedProduct) {
          setProductMessage("Produk ini sudah tidak ada di daftar. Muat ulang halaman lalu coba lagi.");
          return;
        }
        setNotice({ type: "success", text: "Perubahan produk berhasil disimpan." });
      } else {
        createProduct(productData);
        setNotice({ type: "success", text: "Produk baru berhasil ditambahkan." });
      }
      closeProductForm();
      setEditingProductId(null);
    } catch (error) {
      if (serverSaved) {
        setProductMessage("Produk tersimpan di server, tetapi daftar di perangkat ini belum diperbarui. Coba simpan lagi.");
      } else {
        setProductMessage(useProductApi && error instanceof Error
          ? error.message
          : "Produk belum tersimpan. Periksa kembali isian lalu coba lagi.");
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleProductDelete = async () => {
    if (!deleteCandidate || deletingProduct) return;

    setDeleteMessage("");
    setDeletingProduct(true);
    let serverDeleted = false;
    try {
      if (deleteCandidate.backendId !== undefined) {
        await deleteConfirmedProduct(deleteCandidate.backendId);
        serverDeleted = true;
      }
      const deleted = deleteProduct(deleteCandidate.id);
      if (!deleted) {
        setNotice({ type: "error", text: "Produk ini sudah tidak ada di daftar toko." });
        setDeleteCandidate(null);
        return;
      }
      setNotice({ type: "success", text: "Produk berhasil dihapus dari daftar toko." });
      setDeleteCandidate(null);
    } catch (error) {
      if (serverDeleted) {
        setDeleteMessage("Produk sudah dihapus dari server, tetapi masih ada di daftar perangkat ini. Coba hapus lagi.");
      } else {
        setDeleteMessage(deleteCandidate.backendId !== undefined && error instanceof Error
          ? error.message
          : "Produk belum dapat dihapus. Silakan coba lagi.");
      }
    } finally {
      setDeletingProduct(false);
    }
  };

  const handleCompanySave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const brandName = companyForm.brandName.trim();
    const trustSectionTitle = companyForm.trustSectionTitle.trim();
    const rawWhatsApp = companyForm.whatsappNumber.trim();
    const whatsappNumber = rawWhatsApp.replace(/\D/g, "");

    if (!brandName) {
      setCompanyMessage("Nama merek perlu diisi.");
      return;
    }
    if (!trustSectionTitle) {
      setCompanyMessage("Judul bagian Kenapa Memilih Madu Petani perlu diisi.");
      return;
    }
    if (
      rawWhatsApp &&
      (!/^[+()\d\s-]+$/.test(rawWhatsApp) || !/^628\d{7,}$/.test(whatsappNumber))
    ) {
      setCompanyMessage("Nomor WhatsApp perlu diawali 628, misalnya 6281234567890.");
      return;
    }

    try {
      updateCompanyProfile({
        brandName,
        announcementText: companyForm.announcementText.trim(),
        whatsappNumber: whatsappNumber || null,
        heroTitle: companyForm.heroTitle.trim() || "TBD",
        heroSubtitle: companyForm.heroSubtitle.trim() || "TBD",
        brandOverview: companyForm.brandOverview.trim() || "TBD",
        aboutTitle: companyForm.aboutTitle.trim() || "TBD",
        brandStory: companyForm.brandStory.trim() || "TBD",
        vision: companyForm.vision.trim() || "TBD",
        values: companyForm.values.trim() || "TBD",
        trustSectionTitle,
        trustPillars: companyForm.trustPillars.map((pillar) => ({
          title: pillar.title.trim() || "TBD",
          description: pillar.description.trim() || "TBD",
        })),
        addressText: companyForm.addressText.trim() || "TBD",
        operatingHours: companyForm.operatingHours.trim() || "TBD",
      });
      setCompanyMessage("");
      setNotice({ type: "success", text: "Perubahan informasi toko berhasil disimpan." });
    } catch {
      setCompanyMessage("Perubahan belum tersimpan. Silakan coba lagi.");
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      <header className="bg-brand-forest text-brand-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
              MADU PETANI
            </p>
            <h1 className="mb-0 mt-1 font-display text-2xl font-bold sm:text-3xl">
              Ruang Pengelola
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="inline-flex items-center justify-center rounded-full border border-brand-white/35 px-5 py-2.5 text-sm font-semibold text-brand-white no-underline transition hover:bg-brand-white/10"
              to="/"
            >
              Lihat Situs Toko
            </Link>
            <button
              className="inline-flex items-center justify-center rounded-full bg-brand-gold px-5 py-2.5 text-sm font-bold text-brand-ink transition hover:bg-brand-gold-hover"
              type="button"
              onClick={handleLogout}
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        {notice && (
          <div
            className={`mb-6 flex items-start justify-between gap-4 rounded-xl p-4 ${
              notice.type === "error"
                ? "bg-red-50 text-red-900"
                : "bg-green-50 text-green-900"
            }`}
            role={notice.type === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            <p className="m-0 font-medium">{notice.text}</p>
            <button
              className="shrink-0 font-semibold underline underline-offset-4"
              type="button"
              onClick={() => setNotice(null)}
            >
              Tutup
            </button>
          </div>
        )}

        <div className="mb-7 border-b border-brand-border">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Bagian pengelolaan toko">
            <button
              className={`rounded-t-xl px-5 py-3 text-sm font-bold transition ${
                activeTab === "products"
                  ? "bg-brand-forest text-brand-white"
                  : "bg-brand-white text-brand-muted hover:text-brand-ink"
              }`}
              id="tab-products"
              type="button"
              aria-pressed={activeTab === "products"}
              onClick={() => setActiveTab("products")}
            >
              Kelola Produk Madu
            </button>
            <button
              className={`rounded-t-xl px-5 py-3 text-sm font-bold transition ${
                activeTab === "company"
                  ? "bg-brand-forest text-brand-white"
                  : "bg-brand-white text-brand-muted hover:text-brand-ink"
              }`}
              id="tab-company"
              type="button"
              aria-pressed={activeTab === "company"}
              onClick={() => setActiveTab("company")}
            >
              Profil Perusahaan &amp; Kontak
            </button>
          </div>
        </div>

        {activeTab === "products" ? (
          <section id="panel-products">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="m-0 font-display text-2xl font-bold sm:text-3xl">
                  Daftar Produk Madu
                </h2>
                <p className="mb-0 mt-2 text-sm text-brand-muted">
                  Atur nama, foto, ukuran, dan harga produk toko.
                </p>
              </div>
              <button
                className="inline-flex items-center justify-center rounded-full bg-brand-gold px-5 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover"
                type="button"
                onClick={() => openProductForm()}
              >
                Tambah Produk Baru
              </button>
            </div>

            {productsLoading ? (
              <p className="rounded-2xl bg-brand-white p-6 text-brand-muted" role="status">
                Menyiapkan daftar produk…
              </p>
            ) : products.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-brand-border bg-brand-white shadow-sm">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="bg-brand-cream text-brand-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Foto</th>
                      <th className="px-4 py-3 font-semibold">Nama Madu</th>
                      <th className="px-4 py-3 font-semibold">Kategori</th>
                      <th className="px-4 py-3 font-semibold">Ukuran</th>
                      <th className="px-4 py-3 font-semibold">Harga</th>
                      <th className="px-4 py-3 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td className="px-4 py-3">
                          <img
                            className="h-14 w-14 rounded-lg bg-brand-cream object-cover"
                            src={product.image || product.imageUrl || product.imagePath || undefined}
                            alt={product.imageAlt || product.name}
                          />
                        </td>
                        <td className="px-4 py-3 font-semibold text-brand-ink">
                          {product.name}
                        </td>
                        <td className="px-4 py-3 text-brand-muted">
                          {product.category && product.category !== "TBD"
                            ? product.category
                            : "Belum dipilih"}
                        </td>
                        <td className="px-4 py-3 text-brand-muted">
                          {productVolume(product)}
                        </td>
                        <td className="px-4 py-3 text-brand-muted">
                          {productPrice(product)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              className="rounded-full border border-brand-border px-3 py-2 font-semibold text-brand-ink hover:bg-brand-cream"
                              type="button"
                              aria-label={`Ubah ${product.name}`}
                              onClick={() => openProductForm(product)}
                            >
                              Ubah
                            </button>
                            <button
                              className="rounded-full border border-red-200 px-3 py-2 font-semibold text-red-800 hover:bg-red-50"
                              type="button"
                              aria-label={`Hapus ${product.name}`}
                              onClick={() => {
                                setDeleteMessage("");
                                setDeleteCandidate(product);
                              }}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-2xl border border-brand-border bg-brand-white p-6 text-brand-muted">
                Belum ada produk. Pilih “Tambah Produk Baru” untuk mulai mengisi daftar.
              </p>
            )}
          </section>
        ) : (
          <section id="panel-company">
            <div className="mb-5">
              <h2 className="m-0 font-display text-2xl font-bold sm:text-3xl">
                Profil Perusahaan &amp; Kontak
              </h2>
              <p className="mb-0 mt-2 text-sm text-brand-muted">
                Informasi di sini akan tampil pada halaman toko.
              </p>
            </div>

            <form
              className="space-y-6 rounded-2xl border border-brand-border bg-brand-white p-6 shadow-sm sm:p-8"
              noValidate
              onSubmit={handleCompanySave}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-brand-name">
                    Nama Merek
                  </label>
                  <input
                    className={inputClassName}
                    id="company-brand-name"
                    value={companyForm.brandName}
                    required
                    onChange={(event) => setCompanyForm({ ...companyForm, brandName: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-whatsapp">
                    Nomor WhatsApp Pemesanan
                  </label>
                  <input
                    className={inputClassName}
                    id="company-whatsapp"
                    type="tel"
                    inputMode="numeric"
                    placeholder="6281234567890"
                    value={companyForm.whatsappNumber}
                    onChange={(event) => setCompanyForm({ ...companyForm, whatsappNumber: event.target.value })}
                    aria-describedby="company-whatsapp-help"
                  />
                  <span id="company-whatsapp-help" className="mt-2 block text-xs text-brand-muted">
                    Tulis nomor dengan awalan 628.
                  </span>
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-about-title">
                    Judul Tentang Kami
                  </label>
                  <input
                    className={inputClassName}
                    id="company-about-title"
                    value={companyForm.aboutTitle}
                    onChange={(event) => setCompanyForm({ ...companyForm, aboutTitle: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-brand-overview">
                    Ringkasan Merek
                  </label>
                  <textarea
                    className={inputClassName}
                    id="company-brand-overview"
                    rows={3}
                    value={companyForm.brandOverview}
                    onChange={(event) => setCompanyForm({ ...companyForm, brandOverview: event.target.value })}
                  />
                </p>
              </div>

              <p className="m-0">
                <label className="block font-semibold" htmlFor="company-announcement">
                  Teks Pengumuman Atas
                </label>
                <input
                  className={inputClassName}
                  id="company-announcement"
                  value={companyForm.announcementText}
                  onChange={(event) => setCompanyForm({ ...companyForm, announcementText: event.target.value })}
                />
              </p>

              <div className="grid gap-5 sm:grid-cols-2">
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-vision">
                    Visi
                  </label>
                  <textarea
                    className={inputClassName}
                    id="company-vision"
                    rows={4}
                    value={companyForm.vision}
                    onChange={(event) => setCompanyForm({ ...companyForm, vision: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-values">
                    Nilai-Nilai
                  </label>
                  <textarea
                    className={inputClassName}
                    id="company-values"
                    rows={4}
                    value={companyForm.values}
                    onChange={(event) => setCompanyForm({ ...companyForm, values: event.target.value })}
                  />
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-hero-title">
                    Judul Bagian Utama
                  </label>
                  <input
                    className={inputClassName}
                    id="company-hero-title"
                    value={companyForm.heroTitle}
                    onChange={(event) => setCompanyForm({ ...companyForm, heroTitle: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-hero-subtitle">
                    Subjudul Bagian Utama
                  </label>
                  <input
                    className={inputClassName}
                    id="company-hero-subtitle"
                    value={companyForm.heroSubtitle}
                    onChange={(event) => setCompanyForm({ ...companyForm, heroSubtitle: event.target.value })}
                  />
                </p>
              </div>

              <p className="m-0">
                <label className="block font-semibold" htmlFor="company-story">
                  Cerita Tentang Kami
                </label>
                <textarea
                  className={inputClassName}
                  id="company-story"
                  rows={5}
                  value={companyForm.brandStory}
                  onChange={(event) => setCompanyForm({ ...companyForm, brandStory: event.target.value })}
                />
              </p>

              <fieldset className="m-0 grid gap-4 border-0 p-0">
                <legend className="font-semibold">Kenapa Memilih Madu Petani</legend>
                <p className="m-0 text-sm text-brand-muted">
                  Judul bagian tampil di Beranda. Isi keunggulan juga tampil di Tentang Kami.
                </p>
                <p className="m-0">
                  <label className="block text-sm font-semibold" htmlFor="company-trust-section-title">
                    Judul Bagian di Beranda
                  </label>
                  <input
                    className={inputClassName}
                    id="company-trust-section-title"
                    value={companyForm.trustSectionTitle}
                    required
                    onChange={(event) => setCompanyForm({ ...companyForm, trustSectionTitle: event.target.value })}
                  />
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {companyForm.trustPillars.map((pillar, index) => (
                    <section key={index} className="rounded-2xl border border-brand-border bg-brand-cream p-4">
                      <label className="block text-sm font-semibold" htmlFor={`company-pillar-title-${index}`}>
                        Judul Keunggulan {index + 1}
                      </label>
                      <input
                        className={inputClassName}
                        id={`company-pillar-title-${index}`}
                        value={pillar.title}
                        onChange={(event) => updateTrustPillar(index, "title", event.target.value)}
                      />
                      <label className="mt-4 block text-sm font-semibold" htmlFor={`company-pillar-description-${index}`}>
                        Keterangan Keunggulan {index + 1}
                      </label>
                      <textarea
                        className={inputClassName}
                        id={`company-pillar-description-${index}`}
                        rows={3}
                        value={pillar.description}
                        onChange={(event) => updateTrustPillar(index, "description", event.target.value)}
                      />
                    </section>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-address">
                    Alamat Usaha
                  </label>
                  <textarea
                    className={inputClassName}
                    id="company-address"
                    rows={3}
                    value={companyForm.addressText}
                    onChange={(event) => setCompanyForm({ ...companyForm, addressText: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="company-hours">
                    Jam Operasional
                  </label>
                  <textarea
                    className={inputClassName}
                    id="company-hours"
                    rows={3}
                    value={companyForm.operatingHours}
                    onChange={(event) => setCompanyForm({ ...companyForm, operatingHours: event.target.value })}
                  />
                </p>
              </div>

              {companyMessage && (
                <p className="m-0 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">
                  {companyMessage}
                </p>
              )}

              <button
                className="inline-flex rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover"
                type="submit"
              >
                Simpan Perubahan
              </button>
            </form>
          </section>
        )}
      </main>

      {productFormOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-forest/60 px-4 py-8 sm:items-center">
          <section
            className="my-auto w-full max-w-2xl rounded-3xl bg-brand-white p-6 shadow-2xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-brand-amber">
                  MADU PETANI
                </p>
                <h2 id="product-form-title" className="m-0 font-display text-2xl font-bold text-brand-ink">
                  {editingProductId ? "Ubah Produk" : "Tambah Produk Baru"}
                </h2>
              </div>
              <button
                className="rounded-full px-3 py-2 font-semibold text-brand-muted hover:bg-brand-cream hover:text-brand-ink"
                type="button"
                disabled={savingProduct}
                onClick={closeProductForm}
              >
                Tutup
              </button>
            </div>

            <form className="space-y-4" noValidate onSubmit={handleProductSave}>
              {!editingProductId && (
                <div className="rounded-2xl border border-brand-border bg-brand-cream p-4">
                  <label className="block font-semibold" htmlFor="product-ai-notes">
                    Catatan Produk
                  </label>
                  <p id="product-ai-help" className="mb-2 mt-1 text-sm text-brand-muted">
                    Opsional. Tulis kategori, ukuran, atau harga yang sudah diketahui untuk mengisi kolom kosong.
                    Hindari memasukkan data pribadi.
                  </p>
                  <textarea
                    className={inputClassName}
                    id="product-ai-notes"
                    rows={3}
                    maxLength={500}
                    aria-describedby="product-ai-help"
                    value={productNotes}
                    disabled={draftLoading || savingProduct}
                    onChange={(event) => setProductNotes(event.target.value)}
                  />
                  <button
                    className="mt-3 rounded-full bg-brand-forest px-4 py-2 text-sm font-semibold text-brand-white hover:bg-brand-forest-hover disabled:opacity-60"
                    type="button"
                    disabled={draftLoading || savingProduct}
                    onClick={handleProductDraft}
                  >
                    {draftLoading ? "Sedang membuat draf…" : "Isi Draf dengan AI"}
                  </button>
                  <div role="status">
                    {draftNotice && (
                      <p className={`mb-0 mt-3 text-sm ${draftNotice.type === "error" ? "text-red-800" : "text-brand-forest"}`}>
                        {draftNotice.text}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="product-name">
                    Nama Madu
                  </label>
                  <input
                    className={inputClassName}
                    id="product-name"
                    value={productForm.name}
                    disabled={savingProduct}
                    required
                    onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="product-category">
                    Kategori
                  </label>
                  <select
                    className={inputClassName}
                    id="product-category"
                    value={productForm.category}
                    disabled={draftLoading || savingProduct}
                    required
                    onChange={handleProductCategoryChange}
                  >
                    <option value="">Pilih kategori</option>
                    <option value="Madu Hutan">Madu Hutan</option>
                    <option value="Madu Ternak">Madu Ternak</option>
                  </select>
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="product-nectar">
                    Jenis Nektar
                  </label>
                  <input
                    className={inputClassName}
                    id="product-nectar"
                    value={productForm.nectarType}
                    disabled={savingProduct}
                    onChange={(event) => setProductForm({ ...productForm, nectarType: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="product-origin">
                    Asal Panen
                  </label>
                  <input
                    className={inputClassName}
                    id="product-origin"
                    value={productForm.origin}
                    disabled={savingProduct}
                    onChange={(event) => setProductForm({ ...productForm, origin: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="product-size">
                    Ukuran (ml)
                  </label>
                  <input
                    className={inputClassName}
                    id="product-size"
                    type="number"
                    min="1"
                    step="1"
                    value={productForm.sizeMl}
                    disabled={draftLoading || savingProduct}
                    onChange={(event) => setProductForm({ ...productForm, sizeMl: event.target.value })}
                  />
                </p>
                <p className="m-0">
                  <label className="block font-semibold" htmlFor="product-price">
                    Harga (Rp)
                  </label>
                  <input
                    className={inputClassName}
                    id="product-price"
                    type="number"
                    min="0"
                    step="1"
                    value={productForm.price}
                    disabled={draftLoading || savingProduct}
                    onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                  />
                </p>
              </div>

              <p className="m-0">
                <label className="block font-semibold" htmlFor="product-description">
                  Deskripsi
                </label>
                <textarea
                  className={inputClassName}
                  id="product-description"
                  rows={4}
                  value={productForm.description}
                  disabled={savingProduct}
                  onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
                />
              </p>

              <div>
                <input
                  className="peer sr-only"
                  id="product-photo"
                  type="file"
                  accept="image/*"
                  aria-describedby="product-photo-help"
                  disabled={savingProduct}
                  onChange={handlePhotoChange}
                />
                <label
                  className="inline-flex cursor-pointer rounded-full border border-brand-border bg-brand-cream px-4 py-2.5 font-semibold text-brand-ink hover:bg-brand-gold/20 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-forest"
                  htmlFor="product-photo"
                >
                  Foto Madu · Pilih Foto
                </label>
                <p id="product-photo-help" className="mb-0 mt-2 text-xs text-brand-muted">
                  Pilih foto dari perangkat Anda. Ukuran paling besar 1 MB.
                </p>
                {productForm.image ? (
                  <div className="mt-4 flex items-center gap-4">
                    <img
                      className="h-24 w-24 rounded-xl bg-brand-cream object-cover"
                      src={productForm.image}
                      alt={`Pratinjau foto ${productForm.name || "madu"}`}
                    />
                    <button
                      className="text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
                      type="button"
                      disabled={savingProduct}
                      onClick={() => setProductForm({ ...productForm, image: null })}
                    >
                      Hapus foto
                    </button>
                  </div>
                ) : (
                  <p className="mb-0 mt-3 text-sm text-brand-muted">Belum ada foto yang dipilih.</p>
                )}
              </div>

              {productMessage && (
                <p className="m-0 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">
                  {productMessage}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-brand-border pt-5">
                <button
                  className="rounded-full border border-brand-border px-5 py-3 font-semibold text-brand-ink hover:bg-brand-cream"
                  type="button"
                  disabled={savingProduct}
                  onClick={closeProductForm}
                >
                  Batal
                </button>
                <button
                  className="rounded-full bg-brand-gold px-6 py-3 font-bold text-brand-ink transition hover:bg-brand-gold-hover disabled:opacity-60"
                  type="submit"
                  disabled={draftLoading || savingProduct}
                >
                  {savingProduct ? "Sedang menyimpan…" : "Simpan Produk"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteCandidate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-brand-forest/60 px-4 py-8">
          <section
            className="w-full max-w-md rounded-3xl bg-brand-white p-6 shadow-2xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
          >
            <h2 id="delete-confirm-title" className="m-0 font-display text-2xl font-bold">
              Hapus produk ini?
            </h2>
            <p className="mb-0 mt-3 leading-7 text-brand-muted">
              Produk “{deleteCandidate.name}” akan dihapus dari daftar toko.
            </p>
            {deleteMessage && <p className="mb-0 mt-3 text-sm text-red-800" role="alert">{deleteMessage}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button
                className="rounded-full border border-brand-border px-5 py-3 font-semibold text-brand-ink hover:bg-brand-cream"
                type="button"
                disabled={deletingProduct}
                onClick={() => setDeleteCandidate(null)}
              >
                Batal
              </button>
              <button
                className="rounded-full bg-red-700 px-5 py-3 font-bold text-white hover:bg-red-800 disabled:opacity-60"
                type="button"
                disabled={deletingProduct}
                onClick={handleProductDelete}
              >
                {deletingProduct ? "Sedang menghapus…" : "Ya, Hapus"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardScreen;
