import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { evaluateSmartExpression, type AreaUnit } from "@/lib/smart-input";

interface SmartUnitInputProps {
  label: string;
  value: number;
  onChange: (next: number) => void;
  targetUnit?: AreaUnit;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  className?: string;
}

function formatDisplay(val: number, precision: number): string {
  if (!Number.isFinite(val)) return "0";
  return Number(val.toFixed(precision)).toString();
}

export function SmartUnitInput({
  label,
  value,
  onChange,
  targetUnit,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  precision = 2,
  className,
}: SmartUnitInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatDisplay(value, precision));
  const dragRef = useRef<{ startX: number; startVal: number } | null>(null);

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatDisplay(value, precision));
    }
  }, [value, precision, isFocused]);

  const clampAndRound = (num: number): number => {
    const clamped = Math.min(max, Math.max(min, num));
    return Number(clamped.toFixed(precision));
  };

  const commitDraft = () => {
    const evaluated = evaluateSmartExpression(draft, value, targetUnit);
    if (evaluated === null) {
      setDraft(formatDisplay(value, precision));
      return;
    }
    const next = clampAndRound(evaluated);
    onChange(next);
    setDraft(formatDisplay(next, precision));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitDraft();
      e.currentTarget.blur();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setDraft(formatDisplay(value, precision));
      e.currentTarget.blur();
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1);
      const next = clampAndRound(value + delta);
      onChange(next);
      setDraft(formatDisplay(next, precision));
    }
  };

  const handleLabelPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startVal: value };
  };

  const handleLabelPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const pixelsPerStep = 6;
    const multiplier = e.shiftKey ? 10 : 1;
    const steps = Math.round(dx / pixelsPerStep);
    const next = clampAndRound(dragRef.current.startVal + steps * step * multiplier);
    onChange(next);
    setDraft(formatDisplay(next, precision));
  };

  const handleLabelPointerUp = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (dragRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      dragRef.current = null;
    }
  };

  return (
    <label className={cn("flex flex-col gap-1.5 text-xs font-semibold", className)}>
      <span
        onPointerDown={handleLabelPointerDown}
        onPointerMove={handleLabelPointerMove}
        onPointerUp={handleLabelPointerUp}
        onPointerCancel={handleLabelPointerUp}
        className="w-fit cursor-ew-resize select-none"
        title="Drag left/right to adjust (hold Shift for 10×)"
      >
        {label}
      </span>
      <input
        type="text"
        inputMode="decimal"
        value={isFocused ? draft : formatDisplay(value, precision)}
        onFocus={(e) => {
          setIsFocused(true);
          setDraft(formatDisplay(value, precision));
          e.currentTarget.select();
        }}
        onBlur={() => {
          setIsFocused(false);
          commitDraft();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-[#163300]/30"
      />
    </label>
  );
}
