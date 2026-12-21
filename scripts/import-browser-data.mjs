import { readFile } from "node:fs/promises";

const [file, apiUrl, option] = process.argv.slice(2);
if (!file || !apiUrl || (option && option !== "--apply") || process.argv.length > 5) {
  throw new Error("Gunakan: node scripts/import-browser-data.mjs <cadangan.json> <url-api> [--apply]");
}

const api = new URL(apiUrl);
if (api.protocol !== "https:" && !(api.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(api.hostname))) {
  throw new Error("Gunakan HTTPS untuk API di luar komputer lokal.");
}

const apply = option === "--apply";
const token = process.env.MADU_ADMIN_TOKEN;
if (!token) throw new Error("Isi MADU_ADMIN_TOKEN dengan token pengelola dari lingkungan tujuan.");

const input = JSON.parse(await readFile(file, "utf8"));
if (!Array.isArray(input.products) || (input.profile !== null && (typeof input.profile !== "object" || Array.isArray(input.profile)))) {
  throw new Error("Cadangan harus memuat daftar products dan profil profile.");
}

async function request(path, method = "GET", body) {
  const form = body instanceof FormData;
  const response = await fetch(`${api.href.replace(/\/$/, "")}${path}`, {
    method,
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
    headers: {
      ...(method !== "GET" && { Authorization: `Bearer ${token}` }),
      ...(body && !form && { "Content-Type": "application/json" }),
    },
    body: form ? body : body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method} ${path} gagal (HTTP ${response.status}). ${(await response.text()).slice(0, 450)}`);
  return response.json();
}

function slugOf(product) {
  const slug = product.id;
  if (typeof slug !== "string" || slug.length > 200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || /^\d+$/.test(slug)) {
    throw new Error(`Tautan produk tidak valid untuk "${product.name}".`);
  }
  return slug;
}

function photoData(value) {
  if (typeof value !== "string" || !value.startsWith("data:")) return null;
  const match = /^data:image\/(jpeg|png|webp);base64,([a-z0-9+/=]+)$/i.exec(value);
  if (!match) throw new Error("Foto lama harus berupa JPG, PNG, atau WebP.");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > 1024 * 1024) throw new Error("Foto lama lebih besar dari 1 MB.");
  return new Blob([bytes], { type: `image/${match[1]}` });
}

async function importPhoto(value) {
  const photo = photoData(value);
  if (!photo) return value ?? null;
  const form = new FormData();
  form.append("file", photo);
  return (await request("/media", "POST", form)).path;
}

const existing = await request("/products");
const names = new Set();
const slugs = new Set();
const targets = new Set();
const planned = input.products.map((product) => {
  if (typeof product?.name !== "string" || product.name.trim().length < 3) throw new Error("Ada nama produk yang tidak valid.");
  const name = product.name.trim();
  const nameKey = name.toLowerCase();
  const slug = slugOf(product);
  if (names.has(nameKey) || slugs.has(slug)) throw new Error(`Data duplikat di cadangan: ${name}.`);
  names.add(nameKey);
  slugs.add(slug);

  const byName = existing.find((row) => row.name.trim().toLowerCase() === nameKey);
  const bySlug = existing.find((row) => row.slug === slug);
  const byId = existing.find((row) => row.id === product.backendId);
  const match = bySlug ?? byName;
  if ((byId && byId.id !== match?.id) || (byName && bySlug && byName.id !== bySlug.id)) {
    throw new Error(`Pencocokan produk "${name}" ambigu. Periksa ID, nama, dan tautannya sebelum mengimpor.`);
  }
  if (match && targets.has(match.id)) throw new Error(`Beberapa produk menunjuk data server yang sama: ${name}.`);
  if (match) targets.add(match.id);
  return { product, match, slug, name };
});

const { id: _profileId, ...profile } = input.profile ?? {};
if (profile.whatsappNumber === "") profile.whatsappNumber = null;
else if (typeof profile.whatsappNumber === "string") profile.whatsappNumber = profile.whatsappNumber.replace(/[^0-9]/g, "") || null;

function payloadFor({ product, match, slug, name }) {
  const image = product.image || product.imageUrl || product.imagePath;
  return { id: match?.id, product: {
    slug, name, imagePath: image ?? null,
    category: product.category === "TBD" ? null : product.category,
    nectarType: product.nectarType ?? product.nectar,
    origin: product.origin,
    sizeMl: product.sizeMl,
    priceRupiah: product.price ?? product.priceRupiah,
    description: product.description ?? product.shortDescription,
    imageAlt: product.imageAlt,
    isFeatured: product.isFeatured,
    flavorProfile: product.flavorProfile,
    benefitsAndUsage: product.benefitsAndUsage,
    harvestStory: product.harvestStory,
    storageInstructions: product.storageInstructions ?? product.storage,
  } };
}

const products = planned.map(payloadFor);
const previewImage = (value) => photoData(value) ? `/media/${"0".repeat(64)}.png` : value;
const previewProfile = { ...profile };
for (const key of ["heroImageUrl", "aboutImageUrl"]) {
  if (profile[key]) previewProfile[key] = previewImage(profile[key]);
}
await request("/products/import", "POST", {
  products: products.map(({ id, product }) => ({
    id, product: { ...product, imagePath: previewImage(product.imagePath) },
  })),
  profile: input.profile ? previewProfile : undefined,
});

for (const { match, slug, name } of planned) {
  console.log(`${match ? `UBAH #${match.id}` : "TAMBAH"} ${name} (${slug})`);
}
if (input.profile) console.log("UBAH profil perusahaan");

if (apply) {
  for (const { product } of products) {
    product.imagePath = await importPhoto(product.imagePath);
  }
  if (input.profile) {
    for (const key of ["heroImageUrl", "aboutImageUrl"]) {
      if (profile[key]) profile[key] = await importPhoto(profile[key]);
    }
  }
  await request("/products/import?apply=true", "POST", {
    products, profile: input.profile ? profile : undefined,
  });
}
console.log(apply ? "Impor selesai." : "Pratinjau selesai. Gunakan --apply hanya setelah memeriksa hasil.");
