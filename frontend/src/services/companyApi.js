import heroImage from "../assets/images/products/madu.jpg";
import aboutImage from "../assets/images/products/dorsata-kolaka.jpg";

const STORAGE_KEY = "madu-petani-company-profile";

const trustPillars = [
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

const initialCompanyProfile = {
  brandName: "MADU PETANI",
  announcementText: "MADU PETANI • Produk madu dari Sulawesi",
  whatsappNumber: null,
  whatsappTemplate: null,
  instagramUrl: "https://www.instagram.com/madupetani_",
  heroTitle: "MADU PETANI",
  heroSubtitle: "Produk madu dari Sulawesi.",
  heroImageUrl: heroImage,
  heroImageAlt: "Ragam produk madu MADU PETANI",
  brandOverview: "Produk madu dari Sulawesi.",
  aboutTitle: "Cerita Madu dari Sulawesi",
  aboutImageUrl: aboutImage,
  aboutImageAlt: "Produk madu Dorsata-Kolaka MADU PETANI",
  brandStory: "TBD",
  vision: "TBD",
  values: "TBD",
  addressText: "TBD",
  operatingHours: "TBD",
  trustPillars,
  testimonials: [],
};

export function getCompanyProfile() {
  const savedProfile = window.localStorage.getItem(STORAGE_KEY);

  if (savedProfile !== null) {
    try {
      const profile = JSON.parse(savedProfile);

      if (profile && typeof profile === "object" && !Array.isArray(profile)) {
        return { ...initialCompanyProfile, ...profile };
      }
    } catch {
      // Replace invalid saved data with the confirmed starting profile.
    }
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCompanyProfile));
  return { ...initialCompanyProfile };
}

export function updateCompanyProfile(data) {
  const profile = { ...getCompanyProfile(), ...data };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("company-profile-updated"));
  return profile;
}
