import type { QualityTier } from "@/db";

export const SQFT_PER_DHUR = 182.25;
export const DHUR_PER_KATTHA = 20;
export const SQFT_PER_KATTHA = SQFT_PER_DHUR * DHUR_PER_KATTHA; // 3645
export const BASELINE_AREA_FACTOR = 900 * 2;
export const BASELINE_LAND_DHUR = 9.5;

export interface HousePreset {
  id: string;
  dhur: number;
  floors: number;
  builtup: number;
}

export const HOUSE_PRESETS: HousePreset[] = [
  { id: "p1", dhur: 7.5, floors: 2.5, builtup: 1000 },
  { id: "p2", dhur: 5.5, floors: 1.5, builtup: 800 },
  { id: "p3", dhur: 8.5, floors: 3, builtup: 1850 },
  { id: "p4", dhur: 5.5, floors: 1, builtup: 650 },
  { id: "p5", dhur: 9.5, floors: 2, builtup: 900 },
  { id: "p6", dhur: 7.5, floors: 2.5, builtup: 1650 },
  { id: "p7", dhur: 6.5, floors: 2, builtup: 1200 },
  { id: "p8", dhur: 6.5, floors: 2.5, builtup: 1450 },
];

export type ScaleType = "area" | "lumpArea" | "lumpLand" | "fixed";

export interface MaterialItem {
  id: string;
  nameEn: string;
  nameNp: string;
  unitEn: string;
  unitNp: string;
  baseQty: number;
  scaleType: ScaleType;
  roundTo: number;
  color: string;
  rates: Record<QualityTier, number>;
}

export const MATERIALS: MaterialItem[] = [
  {
    id: "sand",
    nameEn: "Sand",
    nameNp: "बालुवा",
    unitEn: "Tipper",
    unitNp: "टिप",
    baseQty: 10,
    scaleType: "area",
    roundTo: 1,
    color: "#c9b199",
    rates: { basic: 24000, medium: 27000, premium: 31000 },
  },
  {
    id: "electrical",
    nameEn: "Electrical Installation",
    nameNp: "बिजुली वायरिङ",
    unitEn: "Whole",
    unitNp: "सम्पूर्ण",
    baseQty: 1,
    scaleType: "lumpArea",
    roundTo: 1,
    color: "#ef1a0f",
    rates: { basic: 340000, medium: 450000, premium: 620000 },
  },
  {
    id: "bricks",
    nameEn: "Bricks",
    nameNp: "इँटा",
    unitEn: "Pcs",
    unitNp: "गोटा",
    baseQty: 40000,
    scaleType: "area",
    roundTo: 500,
    color: "#7c2d00",
    rates: { basic: 18, medium: 22, premium: 26 },
  },
  {
    id: "tiles",
    nameEn: "Tiles/Marble",
    nameNp: "टायल / मार्बल",
    unitEn: "Sq. Ft",
    unitNp: "वर्ग फिट",
    baseQty: 700,
    scaleType: "area",
    roundTo: 25,
    color: "#77939b",
    rates: { basic: 950, medium: 1500, premium: 2400 },
  },
  {
    id: "doors",
    nameEn: "Doors",
    nameNp: "ढोकाहरू",
    unitEn: "Pcs",
    unitNp: "वटा",
    baseQty: 9,
    scaleType: "area",
    roundTo: 1,
    color: "#b08e6b",
    rates: { basic: 55000, medium: 85000, premium: 125000 },
  },
  {
    id: "cement",
    nameEn: "Cement",
    nameNp: "सिमेन्ट",
    unitEn: "Sacks",
    unitNp: "बोरा",
    baseQty: 950,
    scaleType: "area",
    roundTo: 10,
    color: "#7d6e60",
    rates: { basic: 740, medium: 850, premium: 960 },
  },
  {
    id: "waterTank",
    nameEn: "Water Tank",
    nameNp: "पानी ट्याङ्की",
    unitEn: "Whole",
    unitNp: "सम्पूर्ण",
    baseQty: 1,
    scaleType: "fixed",
    roundTo: 1,
    color: "#111827",
    rates: { basic: 135000, medium: 190000, premium: 260000 },
  },
  {
    id: "upvcWindow",
    nameEn: "UPVC Window",
    nameNp: "यूपीभीसी झ्याल",
    unitEn: "Pcs",
    unitNp: "वटा",
    baseQty: 12,
    scaleType: "area",
    roundTo: 1,
    color: "#6b7280",
    rates: { basic: 15000, medium: 20000, premium: 28000 },
  },
  {
    id: "kitchenCabinet",
    nameEn: "Kitchen Cabinet",
    nameNp: "किचन क्याबिनेट",
    unitEn: "Pc",
    unitNp: "सेट",
    baseQty: 1,
    scaleType: "fixed",
    roundTo: 1,
    color: "#ea8c2d",
    rates: { basic: 65000, medium: 90000, premium: 165000 },
  },
  {
    id: "aggregates",
    nameEn: "Pebbles/Aggregates",
    nameNp: "गिट्टी",
    unitEn: "Tipper",
    unitNp: "टिप",
    baseQty: 7,
    scaleType: "area",
    roundTo: 1,
    color: "#b5a392",
    rates: { basic: 24000, medium: 27000, premium: 31000 },
  },
  {
    id: "compoundWork",
    nameEn: "Compound Work",
    nameNp: "कम्पाउन्ड काम",
    unitEn: "Whole",
    unitNp: "सम्पूर्ण",
    baseQty: 1,
    scaleType: "lumpLand",
    roundTo: 1,
    color: "#8ab4df",
    rates: { basic: 180000, medium: 250000, premium: 360000 },
  },
  {
    id: "boundaryWall",
    nameEn: "Boundary Wall",
    nameNp: "कम्पाउन्ड वाल",
    unitEn: "Whole",
    unitNp: "सम्पूर्ण",
    baseQty: 1,
    scaleType: "lumpLand",
    roundTo: 1,
    color: "#cfd6dc",
    rates: { basic: 340000, medium: 450000, premium: 600000 },
  },
  {
    id: "mainGate",
    nameEn: "Main Gate",
    nameNp: "मेन गेट",
    unitEn: "Pc",
    unitNp: "वटा",
    baseQty: 1,
    scaleType: "fixed",
    roundTo: 1,
    color: "#475569",
    rates: { basic: 60000, medium: 85000, premium: 135000 },
  },
  {
    id: "laborCost",
    nameEn: "Labor Cost",
    nameNp: "ज्याला खर्च",
    unitEn: "Whole",
    unitNp: "सम्पूर्ण",
    baseQty: 1,
    scaleType: "lumpArea",
    roundTo: 1,
    color: "#a8c2d6",
    rates: { basic: 1150000, medium: 1400000, premium: 1750000 },
  },
  {
    id: "paint",
    nameEn: "Paint",
    nameNp: "रङरोगन (पेन्ट)",
    unitEn: "Sq. Ft",
    unitNp: "वर्ग फिट",
    baseQty: 900,
    scaleType: "area",
    roundTo: 50,
    color: "#ccc99e",
    rates: { basic: 420, medium: 600, premium: 880 },
  },
  {
    id: "plumbing",
    nameEn: "Plumbing",
    nameNp: "प्लम्बिङ",
    unitEn: "Whole",
    unitNp: "सम्पूर्ण",
    baseQty: 1,
    scaleType: "lumpArea",
    roundTo: 1,
    color: "#5a4638",
    rates: { basic: 115000, medium: 150000, premium: 235000 },
  },
  {
    id: "rod",
    nameEn: "Rod",
    nameNp: "छड / डण्डी",
    unitEn: "Kg",
    unitNp: "केजी",
    baseQty: 13500,
    scaleType: "area",
    roundTo: 100,
    color: "#9aa4ad",
    rates: { basic: 102, medium: 115, premium: 130 },
  },
];

export interface CustomBOQRowInput {
  id: string;
  nameEn: string;
  nameNp?: string;
  unitEn: string;
  unitNp?: string;
  qty: number;
  rates: Record<QualityTier, number>;
  color?: string;
}

export interface BOQRow extends MaterialItem {
  quality: QualityTier;
  rate: number;
  isCustomRate: boolean;
  isCustomQty: boolean;
  isCustomName: boolean;
  isCustomAdded?: boolean;
  qty: number;
  amount: number;
}

function appendCustomAndSortRows(
  baseRows: BOQRow[],
  params: {
    itemQualities: Record<string, QualityTier>;
    customRates?: Record<string, Partial<Record<QualityTier, number>>>;
    customQuantities?: Record<string, number>;
    customNames?: Record<string, string>;
    customUnits?: Record<string, string>;
    customRows?: CustomBOQRowInput[];
    rowOrder?: string[];
  },
): { rows: BOQRow[]; extraTotal: number } {
  let extraTotal = 0;
  const addedRows: BOQRow[] = (params.customRows ?? []).map((item, idx) => {
    const quality: QualityTier = params.itemQualities[item.id] ?? "medium";
    const override = params.customRates?.[item.id]?.[quality];
    const isCustomRate = typeof override === "number" && override > 0;
    const rate = isCustomRate ? override : item.rates[quality];

    const qtyOverride = params.customQuantities?.[item.id];
    const isCustomQty =
      typeof qtyOverride === "number" && Number.isFinite(qtyOverride) && qtyOverride >= 0;
    const qty = isCustomQty ? qtyOverride : item.qty;
    const amount = qty * rate;

    const customName = params.customNames?.[item.id]?.trim();
    const isCustomName = Boolean(customName);
    const customUnit = params.customUnits?.[item.id]?.trim();

    extraTotal += amount;
    return {
      id: item.id,
      nameEn: customName || item.nameEn,
      nameNp: customName || item.nameNp || item.nameEn,
      unitEn: customUnit || item.unitEn,
      unitNp: customUnit || item.unitNp || item.unitEn,
      baseQty: item.qty,
      scaleType: "fixed",
      roundTo: 1,
      color: item.color ?? FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length],
      rates: item.rates,
      quality,
      rate,
      isCustomRate,
      isCustomQty,
      isCustomName,
      isCustomAdded: true,
      qty,
      amount,
    };
  });

  const combined = [...baseRows, ...addedRows];
  const order = params.rowOrder;
  if (!order || order.length === 0) {
    return { rows: combined, extraTotal };
  }

  const indexMap = new Map(order.map((id, i) => [id, i]));
  const sorted = [...combined].sort((a, b) => {
    const ai = indexMap.get(a.id);
    const bi = indexMap.get(b.id);
    if (ai !== undefined && bi !== undefined) return ai - bi;
    if (ai !== undefined) return -1;
    if (bi !== undefined) return 1;
    return 0;
  });

  return { rows: sorted, extraTotal };
}

export interface BOQResult {
  dhur: number;
  floors: number;
  builtup: number;
  rows: BOQRow[];
  grandTotal: number;
}

export function computeBOQ(params: {
  dhur: number;
  floors: number;
  builtup: number;
  itemQualities: Record<string, QualityTier>;
  customRates?: Record<string, Partial<Record<QualityTier, number>>>;
  customQuantities?: Record<string, number>;
  customNames?: Record<string, string>;
  customUnits?: Record<string, string>;
  customRows?: CustomBOQRowInput[];
  rowOrder?: string[];
}): BOQResult {
  const dhur = Math.max(1, params.dhur || BASELINE_LAND_DHUR);
  const floors = Math.max(0.5, params.floors || 2);
  const builtup = Math.max(300, params.builtup || 900);

  const areaFactor = (builtup * floors) / BASELINE_AREA_FACTOR;
  const landFactor = Math.sqrt(dhur / BASELINE_LAND_DHUR);

  let grandTotal = 0;

  const rows: BOQRow[] = MATERIALS.map((mat) => {
    const quality: QualityTier = params.itemQualities[mat.id] ?? "medium";
    const override = params.customRates?.[mat.id]?.[quality];
    const isCustomRate = typeof override === "number" && override > 0;
    const rate = isCustomRate ? override : mat.rates[quality];

    const qtyOverride = params.customQuantities?.[mat.id];
    const isCustomQty =
      typeof qtyOverride === "number" && Number.isFinite(qtyOverride) && qtyOverride >= 0;

    let qty = mat.baseQty;
    let amount = 0;

    if (mat.scaleType === "area") {
      const rawQty = mat.baseQty * areaFactor;
      qty = Math.max(mat.roundTo, Math.round(rawQty / mat.roundTo) * mat.roundTo);
      if (isCustomQty) qty = qtyOverride;
      amount = qty * rate;
    } else if (mat.scaleType === "lumpArea") {
      qty = 1;
      amount = Math.round((rate * areaFactor) / 1000) * 1000;
      if (isCustomQty) {
        qty = qtyOverride;
        amount = Math.round(amount * qty);
      }
    } else if (mat.scaleType === "lumpLand") {
      qty = 1;
      amount = Math.round((rate * landFactor) / 1000) * 1000;
      if (isCustomQty) {
        qty = qtyOverride;
        amount = Math.round(amount * qty);
      }
    } else {
      qty = isCustomQty ? qtyOverride : mat.baseQty;
      amount = qty * rate;
    }

    const customName = params.customNames?.[mat.id]?.trim();
    const isCustomName = Boolean(customName);
    const customUnit = params.customUnits?.[mat.id]?.trim();

    grandTotal += amount;
    return {
      ...mat,
      nameEn: customName || mat.nameEn,
      nameNp: customName || mat.nameNp,
      unitEn: customUnit || mat.unitEn,
      unitNp: customUnit || mat.unitNp,
      quality,
      rate,
      isCustomRate,
      isCustomQty,
      isCustomName,
      qty,
      amount,
    };
  });

  const { rows: finalRows, extraTotal } = appendCustomAndSortRows(rows, params);
  return { dhur, floors, builtup, rows: finalRows, grandTotal: grandTotal + extraTotal };
}

export function formatRs(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatLakhCrore(amount: number, lang: "en" | "np" = "en"): string {
  if (amount >= 10_000_000) {
    const cr = (amount / 10_000_000).toFixed(2);
    return lang === "np" ? `${cr} करोड` : `${cr} Cr`;
  }
  const lk = (amount / 100_000).toFixed(2);
  return lang === "np" ? `${lk} लाख` : `${lk} Lakhs`;
}

export function formatLandText(totalDhur: number, lang: "en" | "np" = "en"): string {
  const roundedDhur = Number(totalDhur.toFixed(1));
  const kattha = Math.floor(roundedDhur / DHUR_PER_KATTHA);
  const dhur = Number((roundedDhur % DHUR_PER_KATTHA).toFixed(1));
  if (kattha > 0 && dhur > 0) {
    return lang === "np" ? `${kattha} कट्ठा ${dhur} धुर` : `${kattha} Kattha ${dhur} Dhur`;
  }
  if (kattha > 0) {
    return lang === "np" ? `${kattha} कट्ठा` : `${kattha} Kattha`;
  }
  return lang === "np" ? `${roundedDhur} धुर` : `${roundedDhur} Dhur`;
}

/* -------------------------------------------------------------------------
   Official JSON Preset Support
   ------------------------------------------------------------------------- */

export const PRESETS_SETTING_KEY = "official_presets_json";

export interface OfficialPresetItem {
  title: string;
  quantity: string;
  Basic: string;
  Medium: string;
  Premium: string;
}

export interface OfficialPreset {
  preset: string;
  details: string;
  items: OfficialPresetItem[];
}

export interface NormalizedPreset {
  id: string;
  title: string;
  details: string;
  dhur: number;
  floors: number;
  builtup: number;
  items: OfficialPresetItem[];
}

const FALLBACK_PALETTE = [
  "#64748b",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
];

const EXTRA_ITEM_META: Record<
  string,
  { id: string; nameNp: string; unitNp: string; color: string }
> = {
  "rooftop stairs": {
    id: "rooftopStairs",
    nameNp: "छतको सिँढी",
    unitNp: "वटा",
    color: "#64748b",
  },
};

export function parseRupees(raw: string | number): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  const cleaned = String(raw).replace(/,/g, "");
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const num = Number.parseFloat(match[1]);
  return Number.isFinite(num) ? num : 0;
}

export function parseQuantity(raw: string): { qty: number; unit: string } {
  const trimmed = String(raw ?? "").trim();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (!match) {
    return { qty: 1, unit: trimmed || "Whole" };
  }
  const qty = Math.max(1, Number.parseFloat(match[1]) || 1);
  const unit = match[2].trim() || "Whole";
  return { qty, unit };
}

export function parsePresetDetails(details: string): { floors: number; builtup: number } {
  const floorMatch = details.match(/FLOOR\s*\|\s*(\d+(?:\.\d+)?)/i);
  const areaMatch = details.match(/BUILTUP\s*AREA\s*\|\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
  const floors = floorMatch ? Number.parseFloat(floorMatch[1]) || 2 : 2;
  const builtup = areaMatch
    ? Number.parseFloat(areaMatch[1].replace(/,/g, "")) || 1000
    : 1000;
  return { floors, builtup };
}

export function parsePresetLandDhur(presetTitle: string): number {
  const dhurMatch = presetTitle.match(/(\d+(?:\.\d+)?)\s*dhur/i);
  if (dhurMatch) return Number.parseFloat(dhurMatch[1]) || BASELINE_LAND_DHUR;

  const katthaMatch = presetTitle.match(/(\d+(?:\.\d+)?)\s*kattha/i);
  if (katthaMatch) return (Number.parseFloat(katthaMatch[1]) || 1) * DHUR_PER_KATTHA;

  const aanaMatch = presetTitle.match(/(\d+(?:\.\d+)?)\s*aana/i);
  if (aanaMatch) {
    const aana = Number.parseFloat(aanaMatch[1]) || 4;
    return Number(((aana * 342.25) / SQFT_PER_DHUR).toFixed(1));
  }

  return BASELINE_LAND_DHUR;
}

export function getItemMeta(
  title: string,
  unit: string,
  index: number,
): { id: string; nameNp: string; unitNp: string; color: string } {
  const key = title.trim().toLowerCase();
  const known = MATERIALS.find((m) => m.nameEn.toLowerCase() === key);
  if (known) {
    return {
      id: known.id,
      nameNp: known.nameNp,
      unitNp: known.unitNp,
      color: known.color,
    };
  }
  if (EXTRA_ITEM_META[key]) {
    return EXTRA_ITEM_META[key];
  }
  const slug =
    key
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `item-${index + 1}`;
  return {
    id: slug,
    nameNp: title,
    unitNp: unit,
    color: FALLBACK_PALETTE[index % FALLBACK_PALETTE.length],
  };
}

export function normalizePresets(list: OfficialPreset[]): NormalizedPreset[] {
  return list.map((item, idx) => {
    const { floors, builtup } = parsePresetDetails(item.details);
    const dhur = parsePresetLandDhur(item.preset);
    return {
      id: `p${idx + 1}`,
      title: item.preset,
      details: item.details,
      dhur,
      floors,
      builtup,
      items: item.items,
    };
  });
}

export function validatePresetsJson(
  rawText: string,
): { ok: true; presets: OfficialPreset[] } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { ok: false, error: "JSON must be a non-empty array of presets." };
    }
    for (let i = 0; i < parsed.length; i += 1) {
      const p = parsed[i] as Partial<OfficialPreset>;
      if (
        !p ||
        typeof p.preset !== "string" ||
        typeof p.details !== "string" ||
        !Array.isArray(p.items) ||
        p.items.length === 0
      ) {
        return {
          ok: false,
          error: `Preset #${i + 1} is missing "preset", "details", or "items".`,
        };
      }
      for (let j = 0; j < p.items.length; j += 1) {
        const it = p.items[j] as Partial<OfficialPresetItem>;
        if (
          !it ||
          typeof it.title !== "string" ||
          typeof it.quantity !== "string" ||
          it.Basic === undefined ||
          it.Medium === undefined ||
          it.Premium === undefined
        ) {
          return {
            ok: false,
            error: `Item #${j + 1} in "${p.preset}" is missing title, quantity, or Basic/Medium/Premium.`,
          };
        }
      }
    }
    return { ok: true, presets: parsed as OfficialPreset[] };
  } catch {
    return { ok: false, error: "Invalid JSON syntax." };
  }
}

export function computePresetBOQ(params: {
  preset: NormalizedPreset;
  itemQualities: Record<string, QualityTier>;
  customRates?: Record<string, Partial<Record<QualityTier, number>>>;
  customQuantities?: Record<string, number>;
  customNames?: Record<string, string>;
  customUnits?: Record<string, string>;
  customRows?: CustomBOQRowInput[];
  rowOrder?: string[];
}): BOQResult {
  let grandTotal = 0;

  const rows: BOQRow[] = params.preset.items.map((item, idx) => {
    const { qty: parsedQty, unit } = parseQuantity(item.quantity);
    const meta = getItemMeta(item.title, unit, idx);
    const quality: QualityTier = params.itemQualities[meta.id] ?? "medium";

    const amounts: Record<QualityTier, number> = {
      basic: parseRupees(item.Basic),
      medium: parseRupees(item.Medium),
      premium: parseRupees(item.Premium),
    };
    const defaultRates: Record<QualityTier, number> = {
      basic: amounts.basic / parsedQty,
      medium: amounts.medium / parsedQty,
      premium: amounts.premium / parsedQty,
    };

    const override = params.customRates?.[meta.id]?.[quality];
    const isCustomRate = typeof override === "number" && override > 0;
    const rate = isCustomRate ? override : defaultRates[quality];

    const qtyOverride = params.customQuantities?.[meta.id];
    const isCustomQty =
      typeof qtyOverride === "number" && Number.isFinite(qtyOverride) && qtyOverride >= 0;
    const qty = isCustomQty ? qtyOverride : parsedQty;

    // Use exact JSON amount directly when unmodified so official totals have zero rounding drift
    const amount = !isCustomRate && !isCustomQty ? amounts[quality] : qty * rate;

    const customName = params.customNames?.[meta.id]?.trim();
    const isCustomName = Boolean(customName);
    const customUnit = params.customUnits?.[meta.id]?.trim();

    grandTotal += amount;
    return {
      id: meta.id,
      nameEn: customName || item.title,
      nameNp: customName || meta.nameNp,
      unitEn: customUnit || unit,
      unitNp: customUnit || meta.unitNp,
      baseQty: parsedQty,
      scaleType: "fixed",
      roundTo: 1,
      color: meta.color,
      rates: defaultRates,
      quality,
      rate,
      isCustomRate,
      isCustomQty,
      isCustomName,
      qty,
      amount,
    };
  });

  const { rows: finalRows, extraTotal } = appendCustomAndSortRows(rows, params);
  return {
    dhur: params.preset.dhur,
    floors: params.preset.floors,
    builtup: params.preset.builtup,
    rows: finalRows,
    grandTotal: grandTotal + extraTotal,
  };
}
