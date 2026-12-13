export type ProductCategory = "Madu Hutan" | "Madu Ternak" | "TBD";

export interface ProductVariant {
  sizeMl: number;
  priceRupiah: number | null;
  isAvailable: boolean;
}

export interface ProductInput {
  id?: string;
  backendId?: number;
  name?: string;
  category?: ProductCategory | null;
  nectarType?: string | null;
  nectar?: string | null;
  origin?: string | null;
  sizeMl?: number | null;
  size?: string | null;
  price?: number | null;
  priceRupiah?: number | null;
  image?: string | null;
  imageUrl?: string | null;
  imagePath?: string | null;
  imageAlt?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  flavorProfile?: string | null;
  benefitsAndUsage?: string | null;
  harvestStory?: string | null;
  storageInstructions?: string | null;
  storage?: string | null;
  variants?: ProductVariant[] | null;
  galleryImages?: string[] | null;
  isFeatured?: boolean;
  isAvailable?: boolean;
}

export interface Product extends ProductInput {
  id: string;
  name: string;
}

export interface TrustPillar {
  title: string;
  description: string;
}

export interface Testimonial {
  customerName: string;
  variantBought: string;
  quote: string;
}

export interface CompanyProfile {
  brandName: string;
  announcementText: string;
  whatsappNumber: string | null;
  whatsappTemplate: string | null;
  instagramUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageAlt: string;
  brandOverview: string;
  aboutTitle: string;
  aboutImageUrl: string;
  aboutImageAlt: string;
  brandStory: string;
  vision: string;
  values: string;
  addressText: string;
  operatingHours: string;
  trustSectionTitle: string;
  trustPillars: TrustPillar[];
  testimonials: Testimonial[];
}
