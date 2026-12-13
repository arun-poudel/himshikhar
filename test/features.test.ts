import { describe, expect, it } from "vite-plus/test";
import officialPresetsRaw from "../src/data/construction_presets.json";
import {
  computeBOQ,
  computePresetBOQ,
  normalizePresets,
  parseQuantity,
  parseRupees,
  validatePresetsJson,
  type OfficialPreset,
} from "../src/features/calculator/data.ts";
import { calculateEmi } from "../src/features/tools/EmiCalculator.tsx";
import { convertLandFromSqft } from "../src/features/tools/LandConverter.tsx";
import { offlineTransliterate } from "../src/lib/nepali-transliterate.ts";
import { getUniquePrintTitle, sanitizeShortName } from "../src/lib/print.ts";
import { evaluateSmartExpression } from "../src/lib/smart-input.ts";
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

  it("applies customQuantities, customNames, and customUnits in computeBOQ and computePresetBOQ", () => {
    const customRes = computeBOQ({
      dhur: 9.5,
      floors: 2,
      builtup: 900,
      itemQualities: {},
      customQuantities: { sand: 15 },
      customNames: { upvc_window: "Wooden Window" },
      customUnits: { sand: "Trip" },
    });
    const sandRow = customRes.rows.find((r) => r.id === "sand");
    expect(sandRow?.qty).toBe(15);
    expect(sandRow?.isCustomQty).toBe(true);
    expect(sandRow?.unitEn).toBe("Trip");
    expect(sandRow?.amount).toBe(15 * 27000);

    const presets = normalizePresets(officialPresetsRaw as OfficialPreset[]);
    const presetRes = computePresetBOQ({
      preset: presets[0],
      itemQualities: {},
      customQuantities: { sand: 12 },
      customNames: { sand: "River Sand" },
    });
    const presetSand = presetRes.rows.find((r) => r.id === "sand");
    expect(presetSand?.qty).toBe(12);
    expect(presetSand?.isCustomQty).toBe(true);
    expect(presetSand?.nameEn).toBe("River Sand");
    expect(presetSand?.isCustomName).toBe(true);
    expect(presetSand?.amount).toBe(12 * (presetSand?.rate ?? 0));
  });

  it("appends customRows and applies rowOrder sorting in BOQ results", () => {
    const res = computeBOQ({
      dhur: 9.5,
      floors: 2,
      builtup: 900,
      itemQualities: {},
      customRows: [
        {
          id: "custom_kitchen",
          nameEn: "Modular Kitchen",
          unitEn: "Whole",
          qty: 1,
          rates: { basic: 200000, medium: 250000, premium: 350000 },
        },
      ],
      rowOrder: ["custom_kitchen", "rod", "sand"],
    });
    expect(res.rows).toHaveLength(18);
    expect(res.rows[0].id).toBe("custom_kitchen");
    expect(res.rows[0].isCustomAdded).toBe(true);
    expect(res.rows[1].id).toBe("rod");
    expect(res.rows[2].id).toBe("sand");
    expect(res.grandTotal).toBe(9359000 + 250000);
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

describe("Smart Figma-Style Expression & Unit Parser", () => {
  it("evaluates pure math expressions without units", () => {
    expect(evaluateSmartExpression("1440/12", 0)).toBe(120);
    expect(evaluateSmartExpression("20/30", 0)).toBeCloseTo(0.6667, 4);
    expect(evaluateSmartExpression("(45-5)*2", 0)).toBe(80);
  });

  it("evaluates relative and percentage expressions", () => {
    expect(evaluateSmartExpression("+24", 10)).toBe(34);
    expect(evaluateSmartExpression("*1.5", 10)).toBe(15);
    expect(evaluateSmartExpression("50%", 200)).toBe(100);
  });

  it("treats / as Mohada x Pichhad dimension multiplication for linear units", () => {
    expect(evaluateSmartExpression("30/40 haat", 0, "sqft")).toBeCloseTo(2700, 4);
    expect(evaluateSmartExpression("30/40 haat", 0, "dhur")).toBeCloseTo(14.8148, 4);
    expect(evaluateSmartExpression("30*50 haat", 0, "dhur")).toBeCloseTo(18.5185, 4);
    expect(evaluateSmartExpression("30 haat * 40 haat", 0, "dhur")).toBeCloseTo(14.8148, 4);
    expect(evaluateSmartExpression("30ft x 40ft", 0, "sqft")).toBeCloseTo(1200, 4);
    expect(evaluateSmartExpression("30/40 ft", 0, "dhur")).toBeCloseTo(6.5844, 4);
  });

  it("rejects single linear unit values without a second dimension", () => {
    expect(evaluateSmartExpression("50 haat", 10, "dhur")).toBeNull();
  });

  it("converts area-suffixed expressions into target units", () => {
    expect(evaluateSmartExpression("20*30 dhur", 0, "kattha")).toBeCloseTo(30, 4);
    expect(evaluateSmartExpression("2 kattha", 0, "dhur")).toBeCloseTo(40, 4);
    expect(evaluateSmartExpression("20/30 dhur", 0, "dhur")).toBeCloseTo(0.6667, 4);
  });
});

describe("Official JSON Presets", () => {
  it("parses rupees, quantities (including lump-sum Whole), and all official presets", () => {
    expect(parseRupees("Rs. 1,425,000")).toBe(1425000);
    expect(parseQuantity("Whole")).toEqual({ qty: 1, unit: "Whole" });
    expect(parseQuantity("10 Tipper")).toEqual({ qty: 10, unit: "Tipper" });

    const presets = normalizePresets(officialPresetsRaw as OfficialPreset[]);
    expect(presets.length).toBeGreaterThanOrEqual(8);
    expect(presets[0].id).toBe("p1");
    expect(presets[0].items).toHaveLength(18);
  });

  it("computes exact official preset totals with zero rounding drift and handles custom items", () => {
    const presets = normalizePresets(officialPresetsRaw as OfficialPreset[]);
    const first = presets[0];
    const expectedMedium = first.items.reduce(
      (sum, item) => sum + parseRupees(item.Medium),
      0,
    );

    const boq = computePresetBOQ({
      preset: first,
      itemQualities: {},
    });
    expect(boq.grandTotal).toBe(expectedMedium);
    expect(boq.rows.some((r) => r.id === "rooftopStairs" && r.nameNp === "छतको सिँढी")).toBe(
      true,
    );

    // Custom unknown item fallback
    const customRes = validatePresetsJson(
      JSON.stringify([
        {
          preset: "Custom 5 Dhur",
          details: "FLOOR | 1 | BUILTUP AREA | 600 Sq. Ft.",
          items: [
            {
              title: "Solar Heater",
              quantity: "Whole",
              Basic: "Rs. 45,000",
              Medium: "Rs. 60,000",
              Premium: "Rs. 85,000",
            },
          ],
        },
      ]),
    );
    expect(customRes.ok).toBe(true);
    if (customRes.ok) {
      const customBoq = computePresetBOQ({
        preset: normalizePresets(customRes.presets)[0],
        itemQualities: {},
      });
      expect(customBoq.grandTotal).toBe(60000);
      expect(customBoq.rows[0].id).toBe("solar-heater");
      expect(customBoq.rows[0].qty).toBe(1);
    }

    const bad = validatePresetsJson("{invalid");
    expect(bad.ok).toBe(false);
  });
});

describe("Unique Save-as-PDF Print Titles", () => {
  it("preserves Nepali/Devanagari names, trims trailing hyphens, and handles grapheme truncation", () => {
    expect(sanitizeShortName("Ram Bahadur Thapa", "samjhauta")).toBe("Ram-Bahadur-Thapa");
    expect(sanitizeShortName("राम बहादुर", "samjhauta")).toBe("राम-बहादुर");
    expect(sanitizeShortName("  ///   ", "samjhauta")).toBe("samjhauta");
    expect(sanitizeShortName("राम-बहादुर-चौधरी-निर्माण", "samjhauta", 7)).toBe("राम-बहादुर");
    expect(sanitizeShortName("ram-bahadur-", "samjhauta", 12)).toBe("ram-bahadur");
  });

  it("generates unique incrementing titles without collisions", () => {
    const counts: Record<string, number> = {};
    expect(getUniquePrintTitle("samjhauta", counts)).toBe("samjhauta");
    expect(getUniquePrintTitle("samjhauta", counts)).toBe("samjhauta-2");
    expect(getUniquePrintTitle("samjhauta", counts)).toBe("samjhauta-3");
    expect(getUniquePrintTitle("nepali-doc", counts)).toBe("nepali-doc");
    expect(getUniquePrintTitle("nepali-doc", counts)).toBe("nepali-doc-2");
  });
});
