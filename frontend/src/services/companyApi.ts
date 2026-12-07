import type { CompanyProfile } from "../types";
import { resolveProductImage } from "../data/products";
import heroImage from "../assets/images/products/madu.webp";
import aboutImage from "../assets/images/products/dorsata-kolaka.webp";

const STORAGE_KEY = "madu-petani-company-profile";

const trustPillars: CompanyProfile["trustPillars"] = [
  {
    title: "Madu dari Sulawesi",
    description: "Kami mendistribusikan madu yang berasal dari Sulawesi.",
  },
  {
    title: "Dikemas Mandiri",
    description: "Madu dikemas kembali oleh MADU PETANI dengan merek sendiri.",
  },
  {
    title: "Madu Hutan dan Madu Ternak",
    description: "Katalog memuat pilihan madu hutan dan madu ternak.",
  },
  {
    title: "Informasi Produk",
    description: "Lihat keterangan asal, jenis nektar, ukuran, dan harga yang tersedia di katalog.",
  },
];

const previousTrustPillars: CompanyProfile["trustPillars"] = [
  {
    title: "100% Murni Tanpa Campuran",
    description: "Informasi kemurnian produk ditampilkan sesuai data yang tersedia.",
  },
  {
    title: "Panen Lestari Sulawesi",
    description: "Mengangkat madu dari Sulawesi dan praktik panen yang lestari.",
  },
  {
    title: "Langsung dari Petani Lokal",
    description: "Mengenal madu melalui cerita petani dan asal panennya.",
  },
  {
    title: "Kualitas Alami Terjaga",
    description: "Keterangan kualitas mengikuti informasi tiap produk.",
  },
];

const initialCompanyProfile: CompanyProfile = {
  brandName: "MADU PETANI",
  announcementText: "MADU PETANI • Produk madu dari Sulawesi",
  whatsappNumber: null,
  whatsappTemplate: null,
  instagramUrl: "https://www.instagram.com/madupetani_",
  heroTitle: "MADU PETANI",
  heroSubtitle: "Distributor madu dari Sulawesi yang mengemas produknya secara mandiri.",
  heroImageUrl: heroImage,
  heroImageAlt: "Ragam produk madu MADU PETANI",
  brandOverview: "MADU PETANI mendistribusikan madu dari Sulawesi dengan merek sendiri.",
  aboutTitle: "Cerita Madu dari Sulawesi",
  aboutImageUrl: aboutImage,
  aboutImageAlt: "Produk madu Dorsata-Kolaka MADU PETANI",
  brandStory: "MADU PETANI membeli madu dalam jumlah kilogram. Kami mengemasnya secara mandiri dan memasarkannya kembali dengan merek MADU PETANI.",
  vision: "TBD",
  values: "TBD",
  addressText: "TBD",
  operatingHours: "TBD",
  trustSectionTitle: "Kenapa Memilih Madu Petani?",
  trustPillars,
  testimonials: [],
};

function refreshDefaultPillar(pillar: CompanyProfile["trustPillars"][number]) {
  // A saved card can contain both default and custom text.
  const titleIndex = previousTrustPillars.findIndex((previous) => previous.title === pillar.title);
  const descriptionIndex = previousTrustPillars.findIndex(
    (previous) => previous.description === pillar.description,
  );
  return {
    title: trustPillars[titleIndex]?.title ?? pillar.title,
    description: trustPillars[descriptionIndex]?.description ?? pillar.description,
  };
}

export function getCompanyProfile(): CompanyProfile {
  const savedProfile = window.localStorage.getItem(STORAGE_KEY);

  if (savedProfile !== null) {
    try {
      const profile: unknown = JSON.parse(savedProfile);

      if (profile && typeof profile === "object" && !Array.isArray(profile)) {
        const saved = { ...initialCompanyProfile, ...(profile as Partial<CompanyProfile>) };
        const isLegacy = !("trustSectionTitle" in profile);
        const savedPillars = Array.isArray(saved.trustPillars) && saved.trustPillars.length
          ? saved.trustPillars
          : trustPillars;
        return {
          ...saved,
          heroSubtitle: isLegacy && saved.heroSubtitle === "Produk madu dari Sulawesi."
            ? initialCompanyProfile.heroSubtitle
            : saved.heroSubtitle,
          brandOverview: isLegacy && saved.brandOverview === "Produk madu dari Sulawesi."
            ? initialCompanyProfile.brandOverview
            : saved.brandOverview,
          brandStory: isLegacy && saved.brandStory === "TBD"
            ? initialCompanyProfile.brandStory
            : saved.brandStory,
          heroImageUrl: resolveProductImage(saved.heroImageUrl),
          aboutImageUrl: resolveProductImage(saved.aboutImageUrl),
          trustPillars: isLegacy ? savedPillars.map(refreshDefaultPillar) : savedPillars,
        };
      }
    } catch {
      // Replace invalid saved data with the confirmed starting profile.
    }
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCompanyProfile));
  return { ...initialCompanyProfile };
}

export function updateCompanyProfile(data: Partial<CompanyProfile>): CompanyProfile {
  const profile = { ...getCompanyProfile(), ...data };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("company-profile-updated"));
  return profile;
}
