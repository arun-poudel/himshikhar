import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type LandUnitKey =
  | "ropani"
  | "aana"
  | "paisa"
  | "daam"
  | "bigha"
  | "kattha"
  | "dhur"
  | "sqft"
  | "sqm";

// Exact conversion factors to Sq. Feet
export const SQFT_FACTORS: Record<LandUnitKey, number> = {
  ropani: 5476,
  aana: 342.25,
  paisa: 85.5625,
  daam: 21.390625,
  bigha: 72900,
  kattha: 3645,
  dhur: 182.25,
  sqft: 1,
  sqm: 10.7639104167,
};

export function convertLandFromSqft(sqft: number): Record<LandUnitKey, number> {
  const safe = Number.isFinite(sqft) && sqft >= 0 ? sqft : 0;
  return {
    ropani: safe / SQFT_FACTORS.ropani,
    aana: safe / SQFT_FACTORS.aana,
    paisa: safe / SQFT_FACTORS.paisa,
    daam: safe / SQFT_FACTORS.daam,
    bigha: safe / SQFT_FACTORS.bigha,
    kattha: safe / SQFT_FACTORS.kattha,
    dhur: safe / SQFT_FACTORS.dhur,
    sqft: safe,
    sqm: safe / SQFT_FACTORS.sqm,
  };
}

const TERAI_UNITS: Array<{ key: LandUnitKey; label: string }> = [
  { key: "bigha", label: "Bigha (बिघा)" },
  { key: "kattha", label: "Kattha (कट्ठा)" },
  { key: "dhur", label: "Dhur (धुर)" },
  { key: "sqft", label: "Sq. Feet (वर्ग फिट)" },
  { key: "sqm", label: "Sq. Meter (वर्ग मि.)" },
];

const HILLY_UNITS: Array<{ key: LandUnitKey; label: string }> = [
  { key: "ropani", label: "Ropani (रोपनी)" },
  { key: "aana", label: "Aana (आना)" },
  { key: "paisa", label: "Paisa (पैसा)" },
  { key: "daam", label: "Daam (दाम)" },
];

export function LandConverter() {
  const [region, setRegion] = useState<"terai" | "hilly">("terai");
  const [sqft, setSqft] = useState<number>(3645); // Default: 1 Kattha (Terai)
  const [activeKey, setActiveKey] = useState<LandUnitKey | null>(null);
  const [rawInput, setRawInput] = useState("");

  const values = convertLandFromSqft(sqft);

  const handleChange = (key: LandUnitKey, text: string) => {
    setActiveKey(key);
    setRawInput(text);
    const num = Number.parseFloat(text);
    if (Number.isFinite(num) && num >= 0) {
      setSqft(num * SQFT_FACTORS[key]);
    } else if (text === "") {
      setSqft(0);
    }
  };

  const renderField = (item: { key: LandUnitKey; label: string }) => {
    const displayVal =
      activeKey === item.key
        ? rawInput
        : Number(values[item.key].toFixed(4)).toString();
    return (
      <label key={item.key} className="flex flex-col gap-1.5 text-xs font-semibold">
        <span>{item.label}</span>
        <input
          type="number"
          min={0}
          step="any"
          value={displayVal}
          onFocus={() => {
            setActiveKey(item.key);
            setRawInput(Number(values[item.key].toFixed(4)).toString());
          }}
          onBlur={() => setActiveKey(null)}
          onChange={(e) => handleChange(item.key, e.target.value)}
          className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium"
        />
      </label>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Land Unit Converter</CardTitle>
            <CardDescription>
              Terai (Bigha / Kattha / Dhur) & Hilly (Ropani / Aana / Paisa / Daam)
            </CardDescription>
          </div>
          <div className="inline-flex rounded-full bg-background p-1">
            <button
              type="button"
              onClick={() => setRegion("terai")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                region === "terai" ? "bg-[#9fe870] text-[#163300]" : "text-muted-foreground"
              }`}
            >
              Terai (Default)
            </button>
            <button
              type="button"
              onClick={() => setRegion("hilly")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                region === "hilly" ? "bg-[#9fe870] text-[#163300]" : "text-muted-foreground"
              }`}
            >
              Hilly
            </button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          {region === "terai" ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {TERAI_UNITS.map(renderField)}
              </div>
              <div className="border-t pt-4">
                <p className="mb-3 text-xs font-bold uppercase text-muted-foreground">
                  Hilly Units Equivalent
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {HILLY_UNITS.map(renderField)}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {HILLY_UNITS.map(renderField)}
              </div>
              <div className="border-t pt-4">
                <p className="mb-3 text-xs font-bold uppercase text-muted-foreground">
                  Terai & Standard Units Equivalent
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {TERAI_UNITS.map(renderField)}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Unit Information at a glance */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className={region === "terai" ? "border-2 border-[#0e0f0c] bg-[#e2f6d5]" : ""}>
          <CardHeader>
            <CardTitle className="text-base">Unit Information at a glance (Terai Area)</CardTitle>
            <CardDescription>1 Kattha is equivalent to:</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-card p-3">
              <div className="font-heading text-xl font-black">20</div>
              <div className="text-xs text-muted-foreground">Dhur</div>
            </div>
            <div className="rounded-2xl bg-card p-3">
              <div className="font-heading text-xl font-black">338.63</div>
              <div className="text-xs text-muted-foreground">Sq. Mtr</div>
            </div>
            <div className="rounded-2xl bg-card p-3">
              <div className="font-heading text-xl font-black">3645</div>
              <div className="text-xs text-muted-foreground">Sq. Feet</div>
            </div>
          </CardContent>
        </Card>

        <Card className={region === "hilly" ? "border-2 border-[#0e0f0c] bg-[#e2f6d5]" : ""}>
          <CardHeader>
            <CardTitle className="text-base">Unit Information at a glance (Hilly Area)</CardTitle>
            <CardDescription>1 Ropani (74 ft × 74 ft) is equivalent to:</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
            {[
              ["16", "Aana"],
              ["64", "Paisa"],
              ["256", "Daam"],
              ["508.72", "Sq. Mtr"],
              ["5476", "Sq. Feet"],
            ].map(([val, unit]) => (
              <div key={unit} className="rounded-2xl bg-card p-2.5">
                <div className="font-heading text-lg font-black">{val}</div>
                <div className="text-[11px] text-muted-foreground">{unit}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
