import { afterEach, describe, expect, it, vi } from "vitest";
import { getCompanyProfile, updateCompanyProfile } from "./companyApi";

const profile = {
  brandName: "MADU PETANI",
  heroImageUrl: "/media/sample.jpg",
  aboutImageUrl: "https://example.test/about.jpg",
  trustSectionTitle: "Pilihan madu",
  trustPillars: [{ title: "Sulawesi", description: "Keterangan dari pengelola" }],
};

afterEach(() => vi.unstubAllGlobals());

describe("company profile REST client", () => {
  it("reads the profile and resolves uploaded images against the API", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(profile));
    vi.stubGlobal("fetch", fetcher);

    await expect(getCompanyProfile()).resolves.toMatchObject({
      ...profile,
      heroImageUrl: expect.stringMatching(/\/media\/sample\.jpg$/),
    });
    expect(fetcher).toHaveBeenCalledWith(expect.stringMatching(/\/company-profile$/), expect.any(Object));
  });

  it("saves the profile using the owner session", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(profile));
    vi.stubGlobal("fetch", fetcher);
    vi.stubGlobal("window", { sessionStorage: { getItem: () => "test-token" } });

    const update = { trustSectionTitle: profile.trustSectionTitle, trustPillars: profile.trustPillars };
    await expect(updateCompanyProfile(update)).resolves.toMatchObject(update);
    expect(fetcher).toHaveBeenCalledWith(expect.stringMatching(/\/company-profile$/), expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify(update),
      headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
    }));
  });

  it("reports endpoint failures without returning a local profile", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    await expect(getCompanyProfile()).rejects.toThrow("Informasi toko belum dapat dimuat.");
  });
});
