import type { CompanyProfile } from "../types";
import { resolveProductImage } from "../data/products";
import { adminRequest } from "./adminProductsApi";
import { API_BASE_URL } from "./authApi";

const message = "Informasi toko belum dapat dimuat.";

async function readProfile(response: Response): Promise<CompanyProfile> {
  if (!response.ok) throw new Error(message);
  const profile = (await response.json()) as CompanyProfile;
  return {
    ...profile,
    heroImageUrl: resolveProductImage(profile.heroImageUrl),
    aboutImageUrl: resolveProductImage(profile.aboutImageUrl),
  };
}

export async function getCompanyProfile(signal?: AbortSignal): Promise<CompanyProfile> {
  return readProfile(await fetch(`${API_BASE_URL}/company-profile`, { signal, cache: "no-store" }));
}

export async function updateCompanyProfile(data: Partial<CompanyProfile>): Promise<CompanyProfile> {
  return readProfile(await adminRequest("/company-profile", {
    method: "PATCH",
    body: JSON.stringify(data),
  }, "Perubahan belum tersimpan. Silakan coba lagi."));
}
