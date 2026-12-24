import { describe, expect, it } from "vitest";
import honeyProductsImage from "../assets/images/products/madu.webp";
import dorsataKolakaImage from "../assets/images/products/dorsata-kolaka.webp";
import { addProductImages, formatPrice, getProductsSortedByPrice, resolveProductImage } from "./products";
import type { Product } from "../types";

describe("formatPrice", () => {
  it("formats a confirmed price in rupiah", () => {
    const price = 95000;

    const result = formatPrice(price);

    expect(result).toBe("Rp95.000");
  });

  it("keeps zero as a valid price", () => {
    const price = 0;

    const result = formatPrice(price);

    expect(result).toBe("Rp0");
  });

  it.each([null, undefined])("shows the Indonesian placeholder for a price of %s", (price) => {
    const result = formatPrice(price);

    expect(result).toBe("Belum tersedia");
  });
});

describe("getProductsSortedByPrice", () => {
  const high: Product = { id: "high", name: "Madu A", price: 95000 };
  const low: Product = { id: "low", name: "Madu B", price: 70000 };
  const unknown: Product = { id: "unknown", name: "Madu C", price: null };

  it("sorts confirmed prices from lowest to highest without changing the input", () => {
    const products = [high, low];

    const result = getProductsSortedByPrice(products);

    expect(result).toEqual([low, high]);
    expect(products).toEqual([high, low]);
  });

  it("puts a product with an unknown price after confirmed prices", () => {
    const products = [unknown, high, low];

    const result = getProductsSortedByPrice(products);

    expect(result).toEqual([low, high, unknown]);
  });

  it("returns an empty list for an empty catalog", () => {
    const products: Product[] = [];

    const result = getProductsSortedByPrice(products);

    expect(result).toEqual([]);
  });
});

describe("resolveProductImage", () => {
  it("maps older bundled JPEG and WebP URLs to the current files", () => {
    const urls = ["/assets/madu-oldHash.jpg", "/assets/dorsata-kolaka-oldHash.webp"];

    const result = urls.map(resolveProductImage);

    expect(result).toEqual([honeyProductsImage, dorsataKolakaImage]);
  });

  it("maps a default image saved by the development server", () => {
    const url = "/src/assets/images/products/madu.jpg";

    const result = resolveProductImage(url);

    expect(result).toBe(honeyProductsImage);
  });

  it("preserves a stored upload or an external image URL", () => {
    const upload = "data:image/png;base64,example";
    const external = "https://example.com/assets/madu-example.jpg";

    const result = [upload, external].map(resolveProductImage);

    expect(result).toEqual([upload, external]);
  });
});


describe("addProductImages", () => {
  it("keeps a missing CMS photo empty even for a previously seeded product", () => {
    const products: Product[] = [
      { id: "dorsata-kolaka", name: "Dorsata Kolaka", category: null, imagePath: null },
    ];
    expect(addProductImages(products)[0].image).toBeNull();
  });

  it("normalizes legacy relative upload paths to the API", () => {
    expect(resolveProductImage("media/photo.jpg")).toBe(resolveProductImage("/media/photo.jpg"));
  });
});
