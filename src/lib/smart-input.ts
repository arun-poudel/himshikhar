export type AreaUnit =
  | "ropani"
  | "aana"
  | "paisa"
  | "daam"
  | "bigha"
  | "kattha"
  | "dhur"
  | "sqft"
  | "sqm"
  | "sqhaat";

const AREA_SQFT_FACTORS: Record<AreaUnit, number> = {
  ropani: 5476,
  aana: 342.25,
  paisa: 85.5625,
  daam: 21.390625,
  bigha: 72900,
  kattha: 3645,
  dhur: 182.25,
  sqft: 1,
  sqm: 10.7639104167,
  sqhaat: 2.25,
};

const AREA_ALIASES: Record<string, AreaUnit> = {
  ropani: "ropani",
  aana: "aana",
  paisa: "paisa",
  daam: "daam",
  bigha: "bigha",
  kattha: "kattha",
  dhur: "dhur",
  sqft: "sqft",
  "sq.ft": "sqft",
  sf: "sqft",
  sqm: "sqm",
  "sq.m": "sqm",
  sm: "sqm",
  sqmtr: "sqm",
  sqhaat: "sqhaat",
  "sq.haat": "sqhaat",
};

const LINEAR_FT_FACTORS: Record<string, number> = {
  haat: 1.5,
  hat: 1.5,
  ft: 1,
  feet: 1,
  foot: 1,
  m: 3.280839895013123,
  meter: 3.280839895013123,
  meters: 3.280839895013123,
  mtr: 3.280839895013123,
};

/** Safe recursive-descent arithmetic parser supporting +, -, *, x, ×, /, and (). */
function evaluateMath(expr: string): number | null {
  const normalized = expr.replace(/[x×]/gi, "*").replace(/\s+/g, "");
  if (!normalized) return null;

  let pos = 0;

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;

    while (pos < normalized.length && (normalized[pos] === "+" || normalized[pos] === "-")) {
      const op = normalized[pos++];
      const right = parseTerm();
      if (right === null) return null;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;

    while (pos < normalized.length && (normalized[pos] === "*" || normalized[pos] === "/")) {
      const op = normalized[pos++];
      const right = parseFactor();
      if (right === null) return null;
      if (op === "/") {
        if (right === 0) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseFactor(): number | null {
    if (normalized[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (normalized[pos] === "-") {
      pos++;
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (normalized[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (val === null || normalized[pos] !== ")") return null;
      pos++;
      return val;
    }

    const start = pos;
    let seenDot = false;
    while (pos < normalized.length) {
      const ch = normalized[pos];
      if (ch >= "0" && ch <= "9") {
        pos++;
      } else if (ch === "." && !seenDot) {
        seenDot = true;
        pos++;
      } else {
        break;
      }
    }
    if (pos === start) return null;
    const num = Number.parseFloat(normalized.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  }

  const result = parseExpression();
  if (result === null || pos !== normalized.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

/**
 * Evaluate a Figma-style numeric/unit expression for a field.
 * Returns `null` if the expression is invalid or ambiguous (e.g. single linear length `50 haat`).
 */
export function evaluateSmartExpression(
  raw: string,
  currentValue: number,
  targetUnit?: AreaUnit,
): number | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;

  // 1. Mohada x Pichhad linear dimensions:
  //    e.g. "30/40 haat", "30*50 haat", "30 haat * 40 haat", "30ft x 40ft", "20/30 ft"
  const linearNames = Object.keys(LINEAR_FT_FACTORS)
    .sort((a, b) => b.length - a.length)
    .join("|");
  const dimRegex = new RegExp(
    `^(\\d+(?:\\.\\d+)?)\\s*(${linearNames})?\\s*([*x×/])\\s*(\\d+(?:\\.\\d+)?)\\s*(${linearNames})$`,
    "i",
  );
  const dimMatch = trimmed.match(dimRegex);
  if (dimMatch) {
    const n1 = Number.parseFloat(dimMatch[1]);
    const u1 = dimMatch[2]?.toLowerCase();
    const n2 = Number.parseFloat(dimMatch[4]);
    const u2 = dimMatch[5].toLowerCase();
    const f2 = LINEAR_FT_FACTORS[u2];
    const f1 = u1 ? LINEAR_FT_FACTORS[u1] : f2;
    if (!Number.isFinite(n1) || !Number.isFinite(n2) || !f1 || !f2) return null;
    const sqft = n1 * f1 * (n2 * f2);
    return targetUnit ? sqft / AREA_SQFT_FACTORS[targetUnit] : sqft;
  }

  // Reject single linear value without a second dimension (e.g. "50 haat")
  const singleLinearRegex = new RegExp(`^\\d+(?:\\.\\d+)?\\s*(${linearNames})$`, "i");
  if (singleLinearRegex.test(trimmed)) {
    return null;
  }

  // 2. Area unit suffix (e.g. "20/30 dhur", "20*30 dhur", "2 kattha", "1500 sqft")
  const areaNames = Object.keys(AREA_ALIASES)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(".", "\\."))
    .join("|");
  const areaMatch = trimmed.match(new RegExp(`^(.+?)\\s*(${areaNames})$`, "i"));
  if (areaMatch) {
    const exprVal = evaluateMath(areaMatch[1]);
    const unitKey = AREA_ALIASES[areaMatch[2].toLowerCase()];
    if (exprVal === null || !unitKey) return null;
    const sqft = exprVal * AREA_SQFT_FACTORS[unitKey];
    return targetUnit ? sqft / AREA_SQFT_FACTORS[targetUnit] : sqft;
  }

  // 3. Percentage scaling (e.g. "50%", "200%", "+10%", "-10%")
  const pctMatch = trimmed.match(/^([+-]?)(\d+(?:\.\d+)?)%$/);
  if (pctMatch) {
    const sign = pctMatch[1];
    const pct = Number.parseFloat(pctMatch[2]);
    if (!Number.isFinite(pct)) return null;
    if (sign === "+") return currentValue * (1 + pct / 100);
    if (sign === "-") return currentValue * (1 - pct / 100);
    return currentValue * (pct / 100);
  }

  // 4. Relative math starting with +, *, or / (e.g. "+24", "*1.5", "/2")
  if (/^[+*/]/.test(trimmed)) {
    const op = trimmed[0];
    const rhs = evaluateMath(trimmed.slice(1));
    if (rhs === null) return null;
    if (op === "+") return currentValue + rhs;
    if (op === "*") return currentValue * rhs;
    if (op === "/") return rhs === 0 ? null : currentValue / rhs;
  }

  // 5. Pure math expression (e.g. "1440/12", "20/30", "45-5", "30*50")
  return evaluateMath(trimmed);
}
