import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const [base, directory = "backend/uploads", option] = process.argv.slice(2);
if (!base || (option && option !== "--apply")) {
  throw new Error("Gunakan: node scripts/restore-product-photos.mjs <url-api> [folder-foto] [--apply]");
}
const api = new URL(base);
if (api.protocol !== "https:" && !(api.protocol === "http:" && ["localhost", "127.0.0.1"].includes(api.hostname))) {
  throw new Error("Gunakan HTTPS untuk API selain localhost.");
}
const apply = option === "--apply";
const token = process.env.MADU_ADMIN_TOKEN;
if (apply && !token) throw new Error("Isi MADU_ADMIN_TOKEN dengan JWT pengelola dari API tujuan.");

function request(path, init) {
  return fetch(`${api.href.replace(/\/$/, "")}${path}`, {
    redirect: "error", signal: AbortSignal.timeout(20_000), ...init,
  });
}
const catalog = await request("/products");
if (!catalog.ok) throw new Error(`Katalog gagal dibaca (HTTP ${catalog.status}).`);
const products = await catalog.json();
const paths = new Set(products.map((product) => product.imagePath).filter(
  (path) => typeof path === "string" && /^\/media\/[a-f0-9]{64}\.(jpg|png|webp)$/.test(path),
));
const repairs = [];
for (const path of paths) {
  const remote = await request(path);
  await remote.body?.cancel();
  if (remote.ok && remote.headers.get("content-type")?.startsWith("image/")) continue;
  if (remote.status !== 404) throw new Error(`Respons media tak terduga untuk ${path} (HTTP ${remote.status}).`);
  const name = path.slice("/media/".length);
  const bytes = await readFile(join(directory, name));
  if (createHash("sha256").update(bytes).digest("hex") !== name.split(".")[0]) {
    throw new Error(`Isi file lokal tidak cocok dengan referensi ${name}.`);
  }
  repairs.push({ path, name, bytes });
}
console.log(`${repairs.length} dari ${paths.size} foto perlu dipulihkan.`);
if (apply) {
  for (const { path, name, bytes } of repairs) {
    const form = new FormData();
    form.set("file", new Blob([bytes]), name);
    const upload = await request("/media", {
      method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form,
    });
    if (!upload.ok) throw new Error(`Unggah ${name} gagal (HTTP ${upload.status}).`);
    if ((await upload.json()).path !== path) throw new Error(`API mengembalikan referensi berbeda untuk ${name}.`);
    const restored = await request(path);
    if (!restored.ok || !bytes.equals(Buffer.from(await restored.arrayBuffer()))) {
      throw new Error(`Foto ${name} belum dapat dibaca kembali.`);
    }
    console.log(`Dipulihkan: ${path}`);
  }
} else if (repairs.length) {
  console.log("Pratinjau selesai. Gunakan --apply untuk mengunggah foto yang hilang.");
}
