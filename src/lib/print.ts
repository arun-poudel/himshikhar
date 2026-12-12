const PRINT_COUNTS_KEY = "himshikhar_print_counts";
const memoryCounts: Record<string, number> = {};

function sliceGraphemes(text: string, maxLen: number): string {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" });
    const segments: string[] = [];
    for (const { segment } of segmenter.segment(text)) {
      segments.push(segment);
      if (segments.length >= maxLen) break;
    }
    return segments.join("");
  }
  return Array.from(text).slice(0, maxLen).join("");
}

/**
 * Sanitize a raw title into a short, Unicode-safe, grapheme-safe filename slug.
 * Strips only filesystem-unsafe characters so Nepali/Devanagari names are preserved.
 */
export function sanitizeShortName(raw: string, fallback: string, maxLen = 24): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const sliced = sliceGraphemes(cleaned, maxLen).replace(/^-+|-+$/g, "");
  return sliced || fallback;
}

function readPrintCounts(): Record<string, number> {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(PRINT_COUNTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === "object") {
          return parsed as Record<string, number>;
        }
      }
    }
  } catch {
    // Fallback to in-memory map when storage is unavailable
  }
  return { ...memoryCounts };
}

function writePrintCounts(counts: Record<string, number>): void {
  Object.assign(memoryCounts, counts);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(PRINT_COUNTS_KEY, JSON.stringify(counts));
    }
  } catch {
    // Ignore storage errors in private mode / restricted environments
  }
}

/**
 * Generate a unique short filename (`base`, `base-2`, `base-3`, ...)
 * using the provided counts map (or persisted print counts).
 */
export function getUniquePrintTitle(
  baseName: string,
  countsMap?: Record<string, number>,
): string {
  const counts = countsMap ?? readPrintCounts();
  const nextCount = (counts[baseName] ?? 0) + 1;
  counts[baseName] = nextCount;
  if (!countsMap) {
    writePrintCounts(counts);
  }
  return nextCount === 1 ? baseName : `${baseName}-${nextCount}`;
}

/**
 * Temporarily set `document.title` to a short, unique filename before `window.print()`,
 * restoring the original title on `afterprint` (with a 60s safety timeout).
 */
export function printWithUniqueTitle(rawName: string, fallback: string): void {
  const baseName = sanitizeShortName(rawName, fallback);
  const uniqueTitle = getUniquePrintTitle(baseName);
  const prevTitle = document.title;
  document.title = uniqueTitle;

  let restored = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const restore = () => {
    if (restored) return;
    restored = true;
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    document.title = prevTitle;
  };

  window.addEventListener("afterprint", restore, { once: true });
  timer = setTimeout(restore, 60_000);
  window.print();
}
