import { describe, expect, it } from "vite-plus/test";
import { computeBOQ } from "../src/features/calculator/data.ts";
import { calculateEmi } from "../src/features/tools/EmiCalculator.tsx";
import { convertLandFromSqft } from "../src/features/tools/LandConverter.tsx";
import { offlineTransliterate } from "../src/lib/nepali-transliterate.ts";
import worker from "../worker/index.ts";

describe("Construction BOQ Engine", () => {
  it("matches the verified 9.5 Dhur / 900 Sq.Ft / 2 Floor Medium baseline (Rs. 93,59,000)", () => {
    const res = computeBOQ({
      dhur: 9.5,
      floors: 2,
      builtup: 900,
      itemQualities: {},
    });
    expect(res.grandTotal).toBe(9359000);
    expect(res.rows).toHaveLength(17);
  });
});

describe("Land Unit Converter", () => {
  it("converts 1 Kattha (3645 Sq.Ft) to 20 Dhur and 0.05 Bigha", () => {
    const res = convertLandFromSqft(3645);
    expect(res.kattha).toBeCloseTo(1, 5);
    expect(res.dhur).toBeCloseTo(20, 5);
    expect(res.bigha).toBeCloseTo(0.05, 5);
  });

  it("converts 1 Ropani (5476 Sq.Ft) to 16 Aana, 64 Paisa, 256 Daam", () => {
    const res = convertLandFromSqft(5476);
    expect(res.ropani).toBeCloseTo(1, 5);
    expect(res.aana).toBeCloseTo(16, 5);
    expect(res.paisa).toBeCloseTo(64, 5);
    expect(res.daam).toBeCloseTo(256, 5);
  });
});

describe("EMI Calculator", () => {
  it("computes monthly EMI and amortization schedule", () => {
    const res = calculateEmi(1_000_000, 12, 12);
    expect(Math.round(res.emi)).toBe(88849);
    expect(res.schedule).toHaveLength(1);
    expect(res.schedule[0].balance).toBe(0);
  });
});

describe("Offline Nepali Transliteration", () => {
  it("transliterates common Nepali Romanized words offline", () => {
    expect(offlineTransliterate("nepali")[0]).toBe("नेपाली");
    expect(offlineTransliterate("namaste")[0]).toBe("नमस्ते");
  });
});

describe("Worker API", () => {
  it("handles /api/transliterate with empty text", async () => {
    const response = await worker.fetch(
      new Request("http://localhost/api/transliterate?text="),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean; candidates: string[] };
    expect(body.ok).toBe(true);
    expect(body.candidates).toEqual([]);
  });
});
