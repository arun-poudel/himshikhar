import { useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  GripVertical,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { AppLang } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SmartUnitInput } from "@/components/ui/SmartUnitInput";
import officialPresetsRaw from "@/data/construction_presets.json";
import { db, type QualityTier } from "@/db";
import { printWithUniqueTitle } from "@/lib/print";
import {
  computeBOQ,
  computePresetBOQ,
  DHUR_PER_KATTHA,
  formatLakhCrore,
  formatLandText,
  formatRs,
  getItemMeta,
  MATERIALS,
  normalizePresets,
  parseQuantity,
  PRESETS_SETTING_KEY,
  SQFT_PER_DHUR,
  validatePresetsJson,
  type BOQRow,
  type CustomBOQRowInput,
  type OfficialPreset,
} from "./data";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isMobile;
}

export function CalculatorView({ lang }: { lang: AppLang }) {
  const isMobile = useIsMobile();
  const [view, setView] = useState<"presets" | "custom">("presets");
  const [selectedPresetId, setSelectedPresetId] = useState("p1");
  const [customLand, setCustomLand] = useState({
    kattha: 0,
    dhur: 10,
    floors: 2,
    builtup: 1000,
  });
  const [globalQuality, setGlobalQuality] = useState<QualityTier>("medium");
  const [itemQualities, setItemQualities] = useState<Record<string, QualityTier>>({});
  const [customRates, setCustomRates] = useState<
    Record<string, Partial<Record<QualityTier, number>>>
  >({});
  const [customQuantities, setCustomQuantities] = useState<Record<string, number>>({});
  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [customUnits, setCustomUnits] = useState<Record<string, string>>({});
  const [customRows, setCustomRows] = useState<CustomBOQRowInput[]>([]);
  const [rowOrder, setRowOrder] = useState<string[]>([]);

  // Hidden Table Header Edit / Reorder Mode (2s hold on thead)
  const [isTableEditMode, setIsTableEditMode] = useState(false);
  const [pressingHeader, setPressingHeader] = useState(false);
  const [isDeleteSelectMode, setIsDeleteSelectMode] = useState(false);
  const [selectedDeleteRowId, setSelectedDeleteRowId] = useState<string | null>(null);
  const [draggingRowId, setDraggingRowId] = useState<string | null>(null);
  const headerTimerRef = useRef<number | null>(null);
  const headerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didHeaderLongPressRef = useRef(false);

  // Add Custom Row Modal/Sheet
  const [isAddRowOpen, setIsAddRowOpen] = useState(false);
  const [newRowName, setNewRowName] = useState("");
  const [newRowQty, setNewRowQty] = useState(1);
  const [newRowUnit, setNewRowUnit] = useState("Whole");
  const [newRowRate, setNewRowRate] = useState(50000);

  // Quick Rate Modal
  const [editingRateRow, setEditingRateRow] = useState<BOQRow | null>(null);
  const [modalTier, setModalTier] = useState<QualityTier>("medium");
  const [modalRate, setModalRate] = useState(0);

  // Quick QTY Modal
  const [editingQtyRow, setEditingQtyRow] = useState<BOQRow | null>(null);
  const [modalQty, setModalQty] = useState(0);

  // 2s Long-Press Full Row Editor (Sheet on mobile, Modal on desktop)
  const [editingFullRow, setEditingFullRow] = useState<BOQRow | null>(null);
  const [fullName, setFullName] = useState("");
  const [fullQty, setFullQty] = useState(0);
  const [fullUnit, setFullUnit] = useState("");
  const [fullTier, setFullTier] = useState<QualityTier>("medium");
  const [fullRate, setFullRate] = useState(0);
  const [fullAmount, setFullAmount] = useState(0);
  const [pressingRowId, setPressingRowId] = useState<string | null>(null);

  const longPressTimerRef = useRef<number | null>(null);
  const longPressStartRef = useRef<{ x: number; y: number } | null>(null);
  const didLongPressRef = useRef(false);
  const [hoveredSliceId, setHoveredSliceId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");

  const customPresetsSetting = useLiveQuery(
    () => db.settings.get(PRESETS_SETTING_KEY),
    [],
  );

  const activePresets = useMemo(() => {
    if (customPresetsSetting?.value) {
      const res = validatePresetsJson(customPresetsSetting.value);
      if (res.ok) return normalizePresets(res.presets);
    }
    return normalizePresets(officialPresetsRaw as OfficialPreset[]);
  }, [customPresetsSetting?.value]);

  const selectedPreset = useMemo(
    () => activePresets.find((p) => p.id === selectedPresetId) ?? activePresets[0],
    [activePresets, selectedPresetId],
  );

  const savedEstimates = useLiveQuery(
    () => db.estimates.orderBy("updatedAt").reverse().toArray(),
    [],
  );

  const activePlan = useMemo(() => {
    if (view === "presets" && selectedPreset) {
      return {
        dhur: selectedPreset.dhur,
        floors: selectedPreset.floors,
        builtup: selectedPreset.builtup,
      };
    }
    const totalDhur = Math.max(
      1,
      (customLand.kattha || 0) * DHUR_PER_KATTHA + (customLand.dhur || 0),
    );
    return {
      dhur: totalDhur,
      floors: customLand.floors || 2,
      builtup: Math.max(300, customLand.builtup || 900),
    };
  }, [view, selectedPreset, customLand]);

  const effectiveQualities = useMemo(() => {
    const map: Record<string, QualityTier> = {};
    if (view === "presets" && selectedPreset) {
      selectedPreset.items.forEach((item, idx) => {
        const { unit } = parseQuantity(item.quantity);
        const meta = getItemMeta(item.title, unit, idx);
        map[meta.id] = itemQualities[meta.id] ?? globalQuality;
      });
    } else {
      for (const mat of MATERIALS) {
        map[mat.id] = itemQualities[mat.id] ?? globalQuality;
      }
    }
    return map;
  }, [view, selectedPreset, globalQuality, itemQualities]);

  const boq = useMemo(() => {
    if (view === "presets" && selectedPreset) {
      return computePresetBOQ({
        preset: selectedPreset,
        itemQualities: effectiveQualities,
        customRates,
        customQuantities,
        customNames,
        customUnits,
        customRows,
        rowOrder,
      });
    }
    return computeBOQ({
      ...activePlan,
      itemQualities: effectiveQualities,
      customRates,
      customQuantities,
      customNames,
      customUnits,
      customRows,
      rowOrder,
    });
  }, [
    view,
    selectedPreset,
    activePlan,
    effectiveQualities,
    customRates,
    customQuantities,
    customNames,
    customUnits,
    customRows,
    rowOrder,
  ]);

  const handleGlobalTier = (tier: QualityTier) => {
    setGlobalQuality(tier);
    setItemQualities({});
  };

  const handleItemTier = (id: string, tier: QualityTier) => {
    setItemQualities((prev) => ({ ...prev, [id]: tier }));
  };

  const openRateModal = (row: BOQRow) => {
    setEditingRateRow(row);
    setModalTier(row.quality);
    setModalRate(row.rate);
  };

  const saveModalRate = () => {
    if (!editingRateRow) return;
    if (Number.isFinite(modalRate) && modalRate > 0) {
      setCustomRates((prev) => ({
        ...prev,
        [editingRateRow.id]: {
          ...prev[editingRateRow.id],
          [modalTier]: modalRate,
        },
      }));
    }
    setItemQualities((prev) => ({ ...prev, [editingRateRow.id]: modalTier }));
    setEditingRateRow(null);
  };

  const openQtyModal = (row: BOQRow) => {
    setEditingQtyRow(row);
    setModalQty(row.qty);
  };

  const saveModalQty = () => {
    if (!editingQtyRow) return;
    if (Number.isFinite(modalQty) && modalQty >= 0) {
      setCustomQuantities((prev) => ({
        ...prev,
        [editingQtyRow.id]: modalQty,
      }));
    }
    setEditingQtyRow(null);
  };

  const openFullModal = (row: BOQRow) => {
    setEditingFullRow(row);
    setFullName(lang === "np" ? row.nameNp : row.nameEn);
    setFullQty(row.qty);
    setFullUnit(lang === "np" ? row.unitNp : row.unitEn);
    setFullTier(row.quality);
    setFullRate(row.rate);
    setFullAmount(Math.round(row.amount));
  };

  const saveFullModal = () => {
    if (!editingFullRow) return;
    const id = editingFullRow.id;
    const currentDisplayName = lang === "np" ? editingFullRow.nameNp : editingFullRow.nameEn;
    const currentDisplayUnit = lang === "np" ? editingFullRow.unitNp : editingFullRow.unitEn;

    const trimmedName = fullName.trim();
    if (trimmedName && trimmedName !== currentDisplayName) {
      setCustomNames((prev) => ({ ...prev, [id]: trimmedName }));
    }

    const trimmedUnit = fullUnit.trim();
    if (trimmedUnit && trimmedUnit !== currentDisplayUnit) {
      setCustomUnits((prev) => ({ ...prev, [id]: trimmedUnit }));
    }

    if (Number.isFinite(fullQty) && fullQty >= 0 && (fullQty !== editingFullRow.qty || editingFullRow.isCustomQty)) {
      setCustomQuantities((prev) => ({ ...prev, [id]: fullQty }));
    }

    if (
      Number.isFinite(fullRate) &&
      fullRate > 0 &&
      (fullRate !== editingFullRow.rates[fullTier] || editingFullRow.isCustomRate)
    ) {
      setCustomRates((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          [fullTier]: fullRate,
        },
      }));
    }

    setItemQualities((prev) => ({ ...prev, [id]: fullTier }));
    setEditingFullRow(null);
  };

  const resetSingleRowOverrides = (id: string) => {
    setCustomNames((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomUnits((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomQuantities((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomRates((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setEditingFullRow(null);
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressStartRef.current = null;
    setPressingRowId(null);
  };

  useEffect(
    () => () => {
      clearLongPress();
      clearHeaderPress();
    },
    [],
  );

  const clearHeaderPress = () => {
    if (headerTimerRef.current !== null) {
      window.clearTimeout(headerTimerRef.current);
      headerTimerRef.current = null;
    }
    headerStartRef.current = null;
    setPressingHeader(false);
  };

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLTableSectionElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    didHeaderLongPressRef.current = false;
    headerStartRef.current = { x: e.clientX, y: e.clientY };
    setPressingHeader(true);
    headerTimerRef.current = window.setTimeout(() => {
      didHeaderLongPressRef.current = true;
      headerTimerRef.current = null;
      headerStartRef.current = null;
      setPressingHeader(false);
      setIsTableEditMode(true);
    }, 2000);
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLTableSectionElement>) => {
    if (!headerStartRef.current) return;
    const dx = Math.abs(e.clientX - headerStartRef.current.x);
    const dy = Math.abs(e.clientY - headerStartRef.current.y);
    if (dx > 8 || dy > 8) clearHeaderPress();
  };

  const exitTableEditMode = () => {
    setIsTableEditMode(false);
    setIsDeleteSelectMode(false);
    setSelectedDeleteRowId(null);
  };

  const handleHeaderClick = () => {
    if (didHeaderLongPressRef.current) {
      didHeaderLongPressRef.current = false;
      return;
    }
    if (isTableEditMode) {
      exitTableEditMode();
    }
  };

  const reorderRows = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const ids = boq.rows.map((r) => r.id);
    const fromIdx = ids.indexOf(sourceId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...ids];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setRowOrder(next);
  };

  const moveRowStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= boq.rows.length) return;
    const ids = boq.rows.map((r) => r.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    setRowOrder(ids);
  };

  const handleAddCustomRow = () => {
    const name = newRowName.trim();
    if (!name) return;
    const rate = Math.max(1, Number.isFinite(newRowRate) ? newRowRate : 1);
    const qty = Math.max(0, Number.isFinite(newRowQty) ? newRowQty : 1);
    const unit = newRowUnit.trim() || "Whole";
    const id = `custom_${Date.now()}`;
    const newRow: CustomBOQRowInput = {
      id,
      nameEn: name,
      nameNp: name,
      unitEn: unit,
      unitNp: unit,
      qty,
      rates: {
        basic: Math.round(rate * 0.85),
        medium: rate,
        premium: Math.round(rate * 1.25),
      },
    };
    setCustomRows((prev) => [...prev, newRow]);
    if (rowOrder.length > 0) {
      setRowOrder((prev) => [...prev, id]);
    }
    setNewRowName("");
    setNewRowQty(1);
    setNewRowUnit("Whole");
    setNewRowRate(50000);
    setIsAddRowOpen(false);
  };

  const removeCustomRow = (id: string) => {
    setCustomRows((prev) => prev.filter((r) => r.id !== id));
    setRowOrder((prev) => prev.filter((rid) => rid !== id));
    setCustomRates((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomQuantities((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomNames((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCustomUnits((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleRowPointerDown = (e: React.PointerEvent<HTMLTableRowElement>, row: BOQRow) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    didLongPressRef.current = false;
    longPressStartRef.current = { x: e.clientX, y: e.clientY };
    setPressingRowId(row.id);
    longPressTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true;
      longPressTimerRef.current = null;
      longPressStartRef.current = null;
      setPressingRowId(null);
      openFullModal(row);
    }, 2000);
  };

  const handleRowPointerMove = (e: React.PointerEvent<HTMLTableRowElement>) => {
    if (!longPressStartRef.current) return;
    const dx = Math.abs(e.clientX - longPressStartRef.current.x);
    const dy = Math.abs(e.clientY - longPressStartRef.current.y);
    if (dx > 8 || dy > 8) {
      clearLongPress();
    }
  };

  const handleCopyBoq = async () => {
    const lines = [
      `Himshikhar BOQ — ${formatLandText(boq.dhur, lang)} | ${boq.floors} Floors | ${boq.builtup} Sq.Ft`,
      `Grand Total: ${formatRs(boq.grandTotal)} (${formatLakhCrore(boq.grandTotal, lang)})`,
      "",
      ...boq.rows.map(
        (r) =>
          `${lang === "np" ? r.nameNp : r.nameEn}: ${r.qty.toLocaleString()} ${lang === "np" ? r.unitNp : r.unitEn} @ ${formatRs(r.rate)} = ${formatRs(r.amount)}`,
      ),
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveEstimate = async () => {
    const title =
      saveTitle.trim() ||
      `${formatLandText(boq.dhur, lang)} (${boq.floors}F / ${boq.builtup} Sq.Ft)`;
    await db.estimates.add({
      title,
      view,
      selectedPresetId,
      customLand,
      globalQuality,
      itemQualities: effectiveQualities,
      customRates,
      customQuantities,
      customNames,
      customUnits,
      customRows,
      rowOrder,
      grandTotal: boq.grandTotal,
      updatedAt: Date.now(),
    });
    setSaveTitle("");
  };

  const loadEstimate = (est: NonNullable<typeof savedEstimates>[number]) => {
    setView(est.view);
    setSelectedPresetId(est.selectedPresetId);
    setCustomLand(est.customLand);
    setGlobalQuality(est.globalQuality);
    setItemQualities(est.itemQualities);
    setCustomRates(est.customRates);
    setCustomQuantities(est.customQuantities ?? {});
    setCustomNames(est.customNames ?? {});
    setCustomUnits(est.customUnits ?? {});
    setCustomRows(est.customRows ?? []);
    setRowOrder(est.rowOrder ?? []);
  };

  const donutSlices = useMemo(() => {
    const sorted = [...boq.rows].sort((a, b) => b.amount - a.amount);
    const top6 = sorted.slice(0, 6).map((r) => ({
      id: r.id,
      label: lang === "np" ? r.nameNp : r.nameEn,
      color: r.color,
      amount: r.amount,
    }));
    const restAmount = sorted.slice(6).reduce((sum, r) => sum + r.amount, 0);
    const items =
      restAmount > 0
        ? [
            ...top6,
            {
              id: "other",
              label:
                lang === "np"
                  ? `अन्य (${sorted.length - 6})`
                  : `Other (${sorted.length - 6})`,
              color: "#d5dad2",
              amount: restAmount,
            },
          ]
        : top6;

    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return items.map((item) => {
      const pct = boq.grandTotal > 0 ? item.amount / boq.grandTotal : 0;
      const dash = pct * circumference;
      const seg = {
        ...item,
        pct,
        dash,
        gap: circumference - dash,
        offset: -offset,
      };
      offset += dash;
      return seg;
    });
  }, [boq, lang]);

  const activeSlice = donutSlices.find((s) => s.id === hoveredSliceId) ?? null;

  const hasCustomOverrides =
    Object.keys(customRates).length > 0 ||
    Object.keys(customQuantities).length > 0 ||
    Object.keys(customNames).length > 0 ||
    Object.keys(customUnits).length > 0 ||
    customRows.length > 0 ||
    rowOrder.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Summary Band */}
      <Card className="bg-[#0e0f0c] text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex w-fit items-center rounded-full bg-[#163300] px-3 py-1 text-xs font-semibold text-[#9fe870]">
              {lang === "np" ? "तराई / बुटवल निर्माण लागत" : "Terai / Butwal Construction BOQ"}
            </span>
            <h1 className="font-heading text-3xl font-black tracking-tight text-[#9fe870] sm:text-4xl">
              {formatRs(boq.grandTotal)}
            </h1>
            <p className="text-sm text-white/80">
              {formatLakhCrore(boq.grandTotal, lang)} • {formatLandText(boq.dhur, lang)} (
              {Math.round(boq.dhur * SQFT_PER_DHUR).toLocaleString()} Sq.Ft) • {boq.floors}{" "}
              {lang === "np" ? "तल्ला" : "Floors"} • {boq.builtup.toLocaleString()} Sq.Ft
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {(["basic", "medium", "premium"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => handleGlobalTier(tier)}
                className={`min-h-10 rounded-full px-4 py-2 text-xs font-semibold capitalize transition cursor-pointer ${
                  globalQuality === tier
                    ? "bg-[#9fe870] text-[#163300]"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Mode Switcher: Presets vs Custom */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-card p-1">
          <button
            type="button"
            onClick={() => setView("presets")}
            className={`min-h-10 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
              view === "presets"
                ? "bg-[#9fe870] text-[#163300]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {lang === "np" ? `तयारी घर नमुना (${activePresets.length})` : `House Presets (${activePresets.length})`}
          </button>
          <button
            type="button"
            onClick={() => setView("custom")}
            className={`min-h-10 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
              view === "custom"
                ? "bg-[#9fe870] text-[#163300]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {lang === "np" ? "आफ्नै जग्गा / तल्ला" : "Custom Land & Floors"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasCustomOverrides && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCustomRates({});
                setCustomQuantities({});
                setCustomNames({});
                setCustomUnits({});
                setCustomRows([]);
                setRowOrder([]);
                exitTableEditMode();
              }}
            >
              <RotateCcw className="size-3.5" />
              Reset Custom
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={() => void handleCopyBoq()}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy BOQ"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => printWithUniqueTitle(saveTitle || `boq-${boq.dhur}dhur`, "boq")}
          >
            <Printer className="size-3.5" />
            Print A4
          </Button>
        </div>
      </div>

      {/* Presets Grid or Custom Inputs */}
      {view === "presets" ? (
        <div className="no-print grid grid-cols-2 gap-3 sm:grid-cols-4">
          {activePresets.map((p) => {
            const active = selectedPreset?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPresetId(p.id)}
                className={`flex flex-col items-start gap-1 rounded-3xl border p-4 text-left transition cursor-pointer ${
                  active
                    ? "border-[#0e0f0c] bg-[#e2f6d5] text-[#163300]"
                    : "border-transparent bg-card text-foreground hover:border-border"
                }`}
              >
                <span className="font-heading text-sm font-extrabold sm:text-base">
                  {formatLandText(p.dhur, lang)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {p.floors} {lang === "np" ? "तल्ला" : "Floors"} • {p.builtup.toLocaleString()} Sq.Ft
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {p.title}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <Card className="no-print">
          <CardHeader>
            <CardTitle>
              {lang === "np" ? "जग्गा र भवनको विवरण (तराई)" : "Custom Land Size (Terai)"}
            </CardTitle>
            <CardDescription>
              Quick Dhur presets or enter Kattha, Dhur, Floors, and Built-up Sq.Ft.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {[8, 9, 10, 11, 15, 20].map((dhurVal) => (
                <button
                  key={dhurVal}
                  type="button"
                  onClick={() =>
                    setCustomLand((prev) => ({
                      ...prev,
                      kattha: dhurVal === 20 ? 1 : 0,
                      dhur: dhurVal === 20 ? 0 : dhurVal,
                    }))
                  }
                  className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold hover:bg-[#e2f6d5] hover:text-[#163300] cursor-pointer"
                >
                  {dhurVal === 20 ? "1 Kattha" : `${dhurVal} Dhur`}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <SmartUnitInput
                label="Kattha"
                value={customLand.kattha}
                targetUnit="kattha"
                min={0}
                step={1}
                precision={2}
                onChange={(val) => setCustomLand((p) => ({ ...p, kattha: val }))}
              />
              <SmartUnitInput
                label="Dhur"
                value={customLand.dhur}
                targetUnit="dhur"
                min={0}
                step={0.5}
                precision={2}
                onChange={(val) => setCustomLand((p) => ({ ...p, dhur: val }))}
              />
              <SmartUnitInput
                label="Floors"
                value={customLand.floors}
                min={0.5}
                step={0.5}
                precision={1}
                onChange={(val) => setCustomLand((p) => ({ ...p, floors: val }))}
              />
              <SmartUnitInput
                label="Built-up (Sq.Ft)"
                value={customLand.builtup}
                targetUnit="sqft"
                min={300}
                step={50}
                precision={0}
                onChange={(val) => setCustomLand((p) => ({ ...p, builtup: val }))}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content: Donut + BOQ Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>{lang === "np" ? "खर्च विभाजन" : "Cost Breakdown"}</CardTitle>
            <CardDescription>Top materials share of total budget</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="relative flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="size-44">
                <circle cx="80" cy="80" r="58" fill="none" stroke="#e8ebe6" strokeWidth="22" />
                <g transform="rotate(-90 80 80)">
                  {donutSlices.map((seg) => (
                    <circle
                      key={seg.id}
                      cx="80"
                      cy="80"
                      r="58"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={hoveredSliceId === seg.id ? 26 : 22}
                      strokeDasharray={`${seg.dash} ${seg.gap}`}
                      strokeDashoffset={seg.offset}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredSliceId(seg.id)}
                      onMouseLeave={() => setHoveredSliceId(null)}
                      onClick={() =>
                        setHoveredSliceId((prev) => (prev === seg.id ? null : seg.id))
                      }
                    />
                  ))}
                </g>
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="text-[11px] font-medium text-muted-foreground truncate max-w-24">
                  {activeSlice ? activeSlice.label : "Total"}
                </span>
                <span className="font-heading text-sm font-black">
                  {activeSlice
                    ? `${(activeSlice.pct * 100).toFixed(1)}%`
                    : formatLakhCrore(boq.grandTotal, lang)}
                </span>
              </div>
            </div>

            <div className="flex w-full flex-col gap-2">
              {donutSlices.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onMouseEnter={() => setHoveredSliceId(row.id)}
                  onMouseLeave={() => setHoveredSliceId(null)}
                  onClick={() =>
                    setHoveredSliceId((prev) => (prev === row.id ? null : row.id))
                  }
                  className={`flex items-center justify-between rounded-xl px-2 py-1 text-xs transition cursor-pointer ${
                    hoveredSliceId === row.id ? "bg-background font-semibold" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="font-medium">{row.label}</span>
                  </div>
                  <span className="font-semibold">
                    {formatLakhCrore(row.amount, lang)} ({(row.pct * 100).toFixed(1)}%)
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="print-only-container lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {lang === "np" ? "सामग्री र कामको विवरण (BOQ)" : "Material & Work Breakdown (BOQ)"}
            </CardTitle>
            <CardDescription>
              Tap Qty or Rate to customize Basic / Medium / Premium pricing.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {isTableEditMode && (
              <button
                type="button"
                onClick={exitTableEditMode}
                className="no-print sticky top-2 z-30 flex w-full items-center justify-between rounded-2xl border border-[#163300]/20 bg-[#9fe870] px-4 py-2 text-xs font-semibold text-[#163300] shadow-sm cursor-pointer"
              >
                <span>Edit & Reorder Mode — Drag or move rows</span>
                <span className="rounded-full bg-[#163300] px-2.5 py-0.5 text-[11px] text-[#9fe870]">
                  Tap to exit
                </span>
              </button>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead
                  onPointerDown={handleHeaderPointerDown}
                  onPointerMove={handleHeaderPointerMove}
                  onPointerUp={clearHeaderPress}
                  onPointerCancel={clearHeaderPress}
                  onClick={handleHeaderClick}
                  onContextMenu={(e) => {
                    if (pressingHeader || didHeaderLongPressRef.current) {
                      e.preventDefault();
                    }
                  }}
                  className={`select-none transition-colors ${
                    isTableEditMode
                      ? "bg-[#e2f6d5] text-[#163300] cursor-pointer"
                      : pressingHeader
                        ? "bg-[#e2f6d5]/60"
                        : ""
                  }`}
                >
                  <tr className="border-b text-xs uppercase text-muted-foreground">
                    <th className="py-2.5 pr-3">Item</th>
                    <th className="py-2.5 pr-3">Qty</th>
                    <th className="no-print py-2.5 pr-3">Tier</th>
                    <th className="py-2.5 pr-3 text-right">Rate</th>
                    <th className="py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {boq.rows.map((row, idx) => {
                    const isLastRow = idx === boq.rows.length - 1;
                    const isSelectedForDelete =
                      isDeleteSelectMode && selectedDeleteRowId === row.id;
                    return (
                      <tr
                        key={row.id}
                        draggable={isTableEditMode && !isDeleteSelectMode}
                        onDragStart={() => setDraggingRowId(row.id)}
                        onDragOver={(e) => {
                          if (isTableEditMode && !isDeleteSelectMode) e.preventDefault();
                        }}
                        onDrop={() => {
                          if (isTableEditMode && !isDeleteSelectMode && draggingRowId) {
                            reorderRows(draggingRowId, row.id);
                            setDraggingRowId(null);
                          }
                        }}
                        onDragEnd={() => setDraggingRowId(null)}
                        onClick={() => {
                          if (isDeleteSelectMode && row.isCustomAdded) {
                            setSelectedDeleteRowId((prev) =>
                              prev === row.id ? null : row.id,
                            );
                          }
                        }}
                        onPointerDown={(e) => {
                          if (!isDeleteSelectMode) handleRowPointerDown(e, row);
                        }}
                        onPointerMove={handleRowPointerMove}
                        onPointerUp={clearLongPress}
                        onPointerCancel={clearLongPress}
                        onContextMenu={(e) => {
                          if (pressingRowId === row.id || didLongPressRef.current) {
                            e.preventDefault();
                          }
                        }}
                        className={`select-none transition-colors ${
                          isSelectedForDelete
                            ? "bg-[#ffd11a]/35"
                            : pressingRowId === row.id
                              ? "bg-[#e2f6d5]/70"
                              : "hover:bg-background/50"
                        } ${draggingRowId === row.id ? "opacity-50" : ""} ${
                          isDeleteSelectMode && row.isCustomAdded ? "cursor-pointer" : ""
                        }`}
                      >
                        <td className="py-2.5 pr-2 font-medium">
                          <div className="flex items-center gap-1.5">
                            {isTableEditMode && (
                              <span
                                onPointerDown={(e) => e.stopPropagation()}
                                className="no-print flex items-center text-muted-foreground"
                              >
                                <GripVertical className="size-3.5 cursor-grab" />
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveRowStep(idx, -1);
                                  }}
                                  className="rounded p-0.5 hover:bg-secondary disabled:opacity-30 cursor-pointer"
                                  aria-label="Move row up"
                                >
                                  <ArrowUp className="size-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isLastRow}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveRowStep(idx, 1);
                                  }}
                                  className="rounded p-0.5 hover:bg-secondary disabled:opacity-30 cursor-pointer"
                                  aria-label="Move row down"
                                >
                                  <ArrowDown className="size-3" />
                                </button>
                              </span>
                            )}
                            <span
                              className="size-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: row.color }}
                            />
                            <span>
                              {lang === "np" ? row.nameNp : row.nameEn}
                              {row.isCustomName ? "*" : ""}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 pr-2 whitespace-nowrap text-muted-foreground">
                          <button
                            type="button"
                            onClick={() => {
                              if (isDeleteSelectMode) return;
                              if (didLongPressRef.current) {
                                didLongPressRef.current = false;
                                return;
                              }
                              openQtyModal(row);
                            }}
                            className="underline decoration-dotted underline-offset-4 hover:text-[#054d28] cursor-pointer"
                          >
                            {row.qty.toLocaleString()}
                            {row.isCustomQty ? "*" : ""} {lang === "np" ? row.unitNp : row.unitEn}
                          </button>
                        </td>
                        <td className="no-print py-2.5 pr-2">
                          <div className="inline-flex rounded-full bg-secondary p-0.5">
                            {(["basic", "medium", "premium"] as const).map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => {
                                  if (isDeleteSelectMode) return;
                                  if (didLongPressRef.current) {
                                    didLongPressRef.current = false;
                                    return;
                                  }
                                  handleItemTier(row.id, t);
                                }}
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize cursor-pointer ${
                                  row.quality === t
                                    ? "bg-[#9fe870] text-[#163300]"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {t[0]}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 pr-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              if (isDeleteSelectMode) return;
                              if (didLongPressRef.current) {
                                didLongPressRef.current = false;
                                return;
                              }
                              openRateModal(row);
                            }}
                            className="underline decoration-dotted underline-offset-4 hover:text-[#054d28] cursor-pointer"
                          >
                            {formatRs(row.rate)}
                            {row.isCustomRate ? "*" : ""}
                          </button>
                        </td>
                        <td className="py-2.5 text-right font-semibold whitespace-nowrap">
                          {formatRs(row.amount)}
                        </td>
                      </tr>
                    );
                  })}
                  {isTableEditMode && (
                    <tr className="no-print bg-background/40">
                      <td colSpan={5} className="py-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setIsAddRowOpen(true)}
                            >
                              <Plus className="size-3.5" />
                              Add Custom Row
                            </Button>

                            {!isDeleteSelectMode ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={customRows.length === 0}
                                onClick={() => {
                                  setIsDeleteSelectMode(true);
                                  setSelectedDeleteRowId(null);
                                }}
                                className="border-[#d03238]/60 text-[#d03238] hover:bg-[#d03238]/10 hover:text-[#d03238]"
                              >
                                <Trash2 className="size-3.5" />
                                Delete Row
                              </Button>
                            ) : (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => {
                                    if (selectedDeleteRowId) {
                                      removeCustomRow(selectedDeleteRowId);
                                      setSelectedDeleteRowId(null);
                                      setIsDeleteSelectMode(false);
                                    } else {
                                      setIsDeleteSelectMode(false);
                                    }
                                  }}
                                  className="bg-[#d03238] text-white hover:bg-[#a72027]"
                                >
                                  <Trash2 className="size-3.5" />
                                  {selectedDeleteRowId ? "Confirm Delete" : "Select a Custom Row"}
                                </Button>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => {
                                    setIsDeleteSelectMode(false);
                                    setSelectedDeleteRowId(null);
                                  }}
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                          </div>
                          {customRows.length > 0 && (
                            <span className="text-xs text-muted-foreground">
                              {customRows.length} custom item{customRows.length > 1 ? "s" : ""} added
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#0e0f0c]">
                    <td colSpan={4} className="py-3 font-heading text-base font-extrabold">
                      Grand Total
                    </td>
                    <td className="py-3 text-right font-heading text-base font-extrabold">
                      {formatRs(boq.grandTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Saved Estimates */}
      <Card className="no-print">
        <CardHeader>
          <CardTitle>
            {lang === "np" ? "सुरक्षित गरिएका अनुमानहरू" : "Saved Estimates"}
          </CardTitle>
          <CardDescription>
            Save estimates to compare or reopen anytime—even offline.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              placeholder="Estimate label (e.g., Butwal 10 Dhur 2-Floor)"
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              className="flex-1 rounded-xl border border-[#0e0f0c] bg-card px-4 py-2.5 text-sm"
            />
            <Button type="button" onClick={() => void handleSaveEstimate()}>
              <Save className="size-4" />
              Save Estimate
            </Button>
          </div>

          {savedEstimates && savedEstimates.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {savedEstimates.map((est) => (
                <div
                  key={est.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border bg-background p-3"
                >
                  <button
                    type="button"
                    onClick={() => loadEstimate(est)}
                    className="flex flex-col text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold">{est.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatRs(est.grandTotal)}
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => est.id && void db.estimates.delete(est.id)}
                    aria-label="Delete estimate"
                  >
                    <Trash2 className="size-4 text-[#d03238]" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Custom Rate Modal */}
      {editingRateRow && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{lang === "np" ? editingRateRow.nameNp : editingRateRow.nameEn}</CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setEditingRateRow(null)}
              >
                <X className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex gap-2">
                {(["basic", "medium", "premium"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      setModalTier(tier);
                      setModalRate(
                        customRates[editingRateRow.id]?.[tier] ?? editingRateRow.rates[tier],
                      );
                    }}
                    className={`flex-1 rounded-full py-2 text-xs font-semibold capitalize cursor-pointer ${
                      modalTier === tier
                        ? "bg-[#9fe870] text-[#163300]"
                        : "bg-secondary text-foreground"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
              <SmartUnitInput
                label="Custom Unit Rate (NPR)"
                value={modalRate}
                min={1}
                step={100}
                precision={0}
                onChange={setModalRate}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditingRateRow(null)}>
                  Cancel
                </Button>
                <Button type="button" onClick={saveModalRate}>
                  Apply Rate
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Custom Quantity Modal */}
      {editingQtyRow && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{lang === "np" ? editingQtyRow.nameNp : editingQtyRow.nameEn}</CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setEditingQtyRow(null)}
              >
                <X className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <SmartUnitInput
                label={`Custom Quantity (${lang === "np" ? editingQtyRow.unitNp : editingQtyRow.unitEn})`}
                value={modalQty}
                min={0}
                step={1}
                precision={2}
                onChange={setModalQty}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditingQtyRow(null)}>
                  Cancel
                </Button>
                <Button type="button" onClick={saveModalQty}>
                  Apply Qty
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 2s Long-Press Full Row Editor: Sheet on mobile, Modal on desktop */}
      {editingFullRow &&
        (() => {
          const hasRowOverride =
            editingFullRow.isCustomName ||
            editingFullRow.isCustomQty ||
            editingFullRow.isCustomRate ||
            Boolean(customUnits[editingFullRow.id]);

          const fullEditorForm = (
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>Item Name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Wooden Window"
                  className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium text-foreground"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Tier</span>
                <div className="flex gap-2">
                  {(["basic", "medium", "premium"] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        const nextRate =
                          customRates[editingFullRow.id]?.[tier] ?? editingFullRow.rates[tier];
                        setFullTier(tier);
                        setFullRate(nextRate);
                        setFullAmount(Math.round(fullQty * nextRate));
                      }}
                      className={`flex-1 rounded-full py-2 text-xs font-semibold capitalize cursor-pointer ${
                        fullTier === tier
                          ? "bg-[#9fe870] text-[#163300]"
                          : "bg-secondary text-foreground"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SmartUnitInput
                  label="Qty"
                  value={fullQty}
                  min={0}
                  step={1}
                  precision={2}
                  onChange={(val) => {
                    setFullQty(val);
                    setFullAmount(Math.round(val * fullRate));
                  }}
                />
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
                  <span>Unit</span>
                  <input
                    type="text"
                    value={fullUnit}
                    onChange={(e) => setFullUnit(e.target.value)}
                    placeholder="e.g., Pcs, Tipper"
                    className="h-11 rounded-xl border border-[#0e0f0c] bg-card px-3.5 text-sm font-medium text-foreground"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SmartUnitInput
                  label="Rate (NPR)"
                  value={fullRate}
                  min={1}
                  step={100}
                  precision={0}
                  onChange={(val) => {
                    setFullRate(val);
                    setFullAmount(Math.round(fullQty * val));
                  }}
                />
                <SmartUnitInput
                  label="Amount (NPR)"
                  value={fullAmount}
                  min={0}
                  step={1000}
                  precision={0}
                  onChange={(val) => {
                    setFullAmount(val);
                    if (fullQty > 0) {
                      setFullRate(Math.round((val / fullQty) * 100) / 100);
                    }
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {hasRowOverride ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => resetSingleRowOverrides(editingFullRow.id)}
                  >
                    <RotateCcw className="size-3.5" />
                    Reset
                  </Button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setEditingFullRow(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="button" onClick={saveFullModal}>
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          );

          if (isMobile) {
            return (
              <Sheet
                open={Boolean(editingFullRow)}
                onOpenChange={(open) => {
                  if (!open) setEditingFullRow(null);
                }}
              >
                <SheetContent side="bottom" className="no-print rounded-t-[24px] p-5">
                  <SheetHeader className="p-0 pb-3">
                    <SheetTitle>
                      {lang === "np" ? editingFullRow.nameNp : editingFullRow.nameEn}
                    </SheetTitle>
                    <SheetDescription>
                      Edit item name, quantity, tier, rate, or total amount.
                    </SheetDescription>
                  </SheetHeader>
                  {fullEditorForm}
                </SheetContent>
              </Sheet>
            );
          }

          return (
            <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <Card className="w-full max-w-md">
                <CardHeader className="flex-row items-center justify-between">
                  <div>
                    <CardTitle>
                      {lang === "np" ? editingFullRow.nameNp : editingFullRow.nameEn}
                    </CardTitle>
                    <CardDescription>
                      Edit item name, quantity, tier, rate, or total amount.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setEditingFullRow(null)}
                  >
                    <X className="size-4" />
                  </Button>
                </CardHeader>
                <CardContent>{fullEditorForm}</CardContent>
              </Card>
            </div>
          );
        })()}

      {/* Add Custom BOQ Row: Sheet on mobile, Modal on desktop */}
      {isAddRowOpen &&
        (() => {
          const addRowForm = (
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>Item Name</span>
                <input
                  type="text"
                  value={newRowName}
                  onChange={(e) => setNewRowName(e.target.value)}
                  placeholder="e.g., Modular Kitchen, False Ceiling"
                  className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium text-foreground"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <SmartUnitInput
                  label="Qty"
                  value={newRowQty}
                  min={0}
                  step={1}
                  precision={2}
                  onChange={setNewRowQty}
                />
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted-foreground">
                  <span>Unit</span>
                  <input
                    type="text"
                    value={newRowUnit}
                    onChange={(e) => setNewRowUnit(e.target.value)}
                    placeholder="e.g., Whole, Sq.Ft, Pcs"
                    className="h-11 rounded-xl border border-[#0e0f0c] bg-card px-3.5 text-sm font-medium text-foreground"
                  />
                </label>
              </div>

              <SmartUnitInput
                label="Unit Rate (NPR)"
                value={newRowRate}
                min={1}
                step={1000}
                precision={0}
                onChange={setNewRowRate}
              />

              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setIsAddRowOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={!newRowName.trim()}
                  onClick={handleAddCustomRow}
                >
                  Add Row
                </Button>
              </div>
            </div>
          );

          if (isMobile) {
            return (
              <Sheet open={isAddRowOpen} onOpenChange={setIsAddRowOpen}>
                <SheetContent side="bottom" className="no-print rounded-t-[24px] p-5">
                  <SheetHeader className="p-0 pb-3">
                    <SheetTitle>Add Custom BOQ Item</SheetTitle>
                    <SheetDescription>
                      Add an extra material or work item to this estimate.
                    </SheetDescription>
                  </SheetHeader>
                  {addRowForm}
                </SheetContent>
              </Sheet>
            );
          }

          return (
            <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <Card className="w-full max-w-md">
                <CardHeader className="flex-row items-center justify-between">
                  <div>
                    <CardTitle>Add Custom BOQ Item</CardTitle>
                    <CardDescription>
                      Add an extra material or work item to this estimate.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setIsAddRowOpen(false)}
                  >
                    <X className="size-4" />
                  </Button>
                </CardHeader>
                <CardContent>{addRowForm}</CardContent>
              </Card>
            </div>
          );
        })()}
    </div>
  );
}
