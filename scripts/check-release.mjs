const [site] = process.argv.slice(2);
if (!site) throw new Error('Gunakan: node scripts/check-release.mjs <url-storefront>');

const base = new URL(site);
if (!['http:', 'https:'].includes(base.protocol)) throw new Error('Gunakan URL storefront HTTP(S).');

async function read(path, type) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(10_000) });
  if (!response.ok || !response.headers.get('content-type')?.includes(type)) {
    throw new Error(`${path} gagal dimuat (HTTP ${response.status}).`);
  }
  return response;
}

const profile = await (await read('/api/company-profile', 'application/json')).json();
if (!/^628\d{7,12}$/.test(profile.whatsappNumber ?? '')) {
  throw new Error('Isi nomor WhatsApp resmi melalui Profil Perusahaan di CMS sebelum rilis.');
}
const products = await (await read('/api/products', 'application/json')).json();
if (!products.length) throw new Error('Katalog belum berisi produk.');
await read(`/products/${encodeURIComponent(products[0].slug ?? products[0].id)}`, 'text/html');
await read('/admin/login', 'text/html');

const media = new Set([
  profile.heroImageUrl, profile.aboutImageUrl, ...products.map((product) => product.imagePath),
]);
for (const path of media) {
  if (path?.startsWith('/media/')) await (await read(`/api${path}`, 'image/')).body?.cancel();
}
console.log('API, katalog, tautan langsung, foto unggahan, dan konfigurasi WhatsApp lulus.');
