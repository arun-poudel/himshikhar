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

export interface BOQRow extends MaterialItem {
  quality: QualityTier;
  rate: number;
  isCustomRate: boolean;
  qty: number;
  amount: number;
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

    let qty = mat.baseQty;
    let amount = 0;

    if (mat.scaleType === "area") {
      const rawQty = mat.baseQty * areaFactor;
      qty = Math.max(mat.roundTo, Math.round(rawQty / mat.roundTo) * mat.roundTo);
      amount = qty * rate;
    } else if (mat.scaleType === "lumpArea") {
      qty = 1;
      amount = Math.round((rate * areaFactor) / 1000) * 1000;
    } else if (mat.scaleType === "lumpLand") {
      qty = 1;
      amount = Math.round((rate * landFactor) / 1000) * 1000;
    } else {
      qty = mat.baseQty;
      amount = qty * rate;
    }

    grandTotal += amount;
    return {
      ...mat,
      quality,
      rate,
      isCustomRate,
      qty,
      amount,
    };
  });

  return { dhur, floors, builtup, rows, grandTotal };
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
  const kattha = Math.floor(totalDhur / DHUR_PER_KATTHA);
  const dhur = Number((totalDhur % DHUR_PER_KATTHA).toFixed(2));
  if (kattha > 0 && dhur > 0) {
    return lang === "np" ? `${kattha} कट्ठा ${dhur} धुर` : `${kattha} Kattha ${dhur} Dhur`;
  }
  if (kattha > 0) {
    return lang === "np" ? `${kattha} कट्ठा` : `${kattha} Kattha`;
  }
  return lang === "np" ? `${totalDhur} धुर` : `${totalDhur} Dhur`;
}
