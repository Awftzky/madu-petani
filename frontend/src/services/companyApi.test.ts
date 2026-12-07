import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCompanyProfile, updateCompanyProfile } from "./companyApi";

const storageKey = "madu-petani-company-profile";
const storage = new Map<string, string>();
const dispatchEvent = vi.fn();

beforeEach(() => {
  storage.clear();
  dispatchEvent.mockClear();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
    dispatchEvent,
  });
});

afterEach(() => vi.unstubAllGlobals());

describe("company profile revisions", () => {
  it("defaults to distributor copy and provides four editable cards", () => {
    const profile = getCompanyProfile();

    expect(profile.heroSubtitle).toContain("Distributor");
    expect(profile.brandStory).toContain("jumlah kilogram");
    expect(profile.trustSectionTitle).toBe("Kenapa Memilih Madu Petani?");
    expect(profile.trustPillars).toHaveLength(4);
  });

  it("refreshes old defaults and preserves custom text even in a partially edited card", () => {
    storage.set(storageKey, JSON.stringify({
      heroSubtitle: "Produk madu dari Sulawesi.",
      brandOverview: "Ringkasan dari admin.",
      brandStory: "TBD",
      trustPillars: [
        { title: "Langsung dari Petani Lokal", description: "Keterangan dari admin." },
        { title: "Pilihan dari admin", description: "Keterangan kualitas mengikuti informasi tiap produk." },
      ],
    }));

    const profile = getCompanyProfile();

    expect(profile.heroSubtitle).toContain("Distributor");
    expect(profile.brandStory).toContain("jumlah kilogram");
    expect(profile.brandOverview).toBe("Ringkasan dari admin.");
    expect(profile.trustPillars).toEqual([
      { title: "Madu Hutan dan Madu Ternak", description: "Keterangan dari admin." },
      { title: "Pilihan dari admin", description: expect.stringContaining("nektar") },
    ]);
  });

  it("provides editable cards when an older profile has an empty list", () => {
    storage.set(storageKey, JSON.stringify({ trustPillars: [] }));

    expect(getCompanyProfile().trustPillars).toHaveLength(4);
  });

  it("persists the heading and cards, then notifies storefront listeners", () => {
    const changes = {
      trustSectionTitle: "Mengenal pilihan madu kami",
      trustPillars: [{ title: "Madu dari Sulawesi", description: "Keterangan terbaru." }],
      brandStory: "TBD",
    };

    updateCompanyProfile(changes);

    expect(getCompanyProfile()).toMatchObject(changes);
    expect(dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: "company-profile-updated" }),
    );
  });
});
