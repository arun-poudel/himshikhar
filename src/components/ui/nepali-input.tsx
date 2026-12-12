import { useCallback, useEffect, useRef, useState } from "react";
import { fetchNepaliCandidates } from "@/lib/nepali-transliterate";

export interface PopupPosition {
  top?: number;
  bottom?: number;
  left: number;
  maxHeight: number;
}

export function computePopupPosition(rect: DOMRect): PopupPosition {
  const gap = 6;
  const minComfortBelow = 230;
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const placeAbove = spaceBelow < minComfortBelow && spaceAbove > spaceBelow;
  const available = placeAbove ? spaceAbove : spaceBelow;

  return {
    ...(placeAbove
      ? { bottom: window.innerHeight - rect.top + gap }
      : { top: rect.bottom + gap }),
    left: Math.min(window.innerWidth - 236, Math.max(12, rect.left)),
    maxHeight: Math.max(120, Math.min(240, available - 16)),
  };
}

interface UseNepaliFieldOptions {
  value: string;
  onValueChange: (next: string) => void;
  enabled: boolean;
}

function useNepaliField({ value, onValueChange, enabled }: UseNepaliFieldOptions) {
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [activeWord, setActiveWord] = useState("");
  const [candidates, setCandidates] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [popupPos, setPopupPos] = useState<PopupPosition | null>(null);
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      setKeyboardOffset(Math.max(0, window.innerHeight - vv.height - vv.offsetTop));
    };
    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

  useEffect(() => {
    if (candidates.length === 0) return;
    const updatePos = () => {
      const rect = fieldRef.current?.getBoundingClientRect();
      if (rect) setPopupPos(computePopupPosition(rect));
    };
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [candidates.length]);

  const clearCandidates = useCallback(() => {
    setActiveWord("");
    setCandidates([]);
    setSelectedIdx(0);
  }, []);

  const commitCandidate = useCallback(
    (candidate: string, appendSpace = true, spaceAlreadyInserted = false) => {
      const el = fieldRef.current;
      const caret = el?.selectionStart ?? value.length;
      const before = spaceAlreadyInserted ? value.slice(0, caret - 1) : value.slice(0, caret);
      const match = before.match(/([a-zA-Z]+)$/);
      if (!match) {
        clearCandidates();
        return;
      }

      const start = before.length - match[1].length;
      const suffix = spaceAlreadyInserted ? " " : appendSpace ? " " : "";
      const nextValue = value.slice(0, start) + candidate + suffix + value.slice(caret);
      const nextCaret = start + candidate.length + suffix.length;

      onValueChange(nextValue);
      clearCandidates();

      requestAnimationFrame(() => {
        if (fieldRef.current) {
          fieldRef.current.setSelectionRange(nextCaret, nextCaret);
        }
      });
    },
    [value, onValueChange, clearCandidates],
  );

  const handleChange = useCallback(
    async (nextVal: string, caretPos: number | null) => {
      onValueChange(nextVal);
      if (!enabled) {
        clearCandidates();
        return;
      }

      const caret = caretPos ?? nextVal.length;
      const charBefore = nextVal[caret - 1];
      if (charBefore === " " && activeWord && candidates.length > 0) {
        const beforeSpace = nextVal.slice(0, caret - 1);
        const match = beforeSpace.match(/([a-zA-Z]+)$/);
        if (match) {
          const chosen = candidates[selectedIdx] ?? candidates[0];
          const start = beforeSpace.length - match[1].length;
          const replaced = nextVal.slice(0, start) + `${chosen} ` + nextVal.slice(caret);
          const nextCaret = start + chosen.length + 1;
          onValueChange(replaced);
          clearCandidates();
          requestAnimationFrame(() => {
            fieldRef.current?.setSelectionRange(nextCaret, nextCaret);
          });
          return;
        }
      }

      const match = nextVal.slice(0, caret).match(/([a-zA-Z]+)$/);
      if (!match) {
        clearCandidates();
        return;
      }

      const word = match[1];
      setActiveWord(word);

      const rect = fieldRef.current?.getBoundingClientRect();
      if (rect) {
        setPopupPos(computePopupPosition(rect));
      }

      const results = await fetchNepaliCandidates(word);
      setCandidates(results);
      setSelectedIdx(0);
    },
    [enabled, activeWord, candidates, selectedIdx, onValueChange, clearCandidates],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!enabled || candidates.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIdx((i) => (i + 1) % candidates.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIdx((i) => (i - 1 + candidates.length) % candidates.length);
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        commitCandidate(candidates[selectedIdx] ?? candidates[0], e.key === " ");
      } else if (e.key >= "1" && e.key <= "5") {
        const idx = Number(e.key) - 1;
        if (candidates[idx]) {
          e.preventDefault();
          commitCandidate(candidates[idx], true);
        }
      } else if (e.key === "Escape") {
        clearCandidates();
      }
    },
    [enabled, candidates, selectedIdx, commitCandidate, clearCandidates],
  );

  const handleBlur = useCallback(() => {
    setTimeout(() => clearCandidates(), 120);
  }, [clearCandidates]);

  return {
    fieldRef,
    activeWord,
    candidates,
    selectedIdx,
    popupPos,
    keyboardOffset,
    handleChange,
    handleKeyDown,
    handleBlur,
    commitCandidate,
  };
}

function NepaliCandidateMenu({
  activeWord,
  candidates,
  selectedIdx,
  popupPos,
  keyboardOffset,
  onSelect,
}: {
  activeWord: string;
  candidates: string[];
  selectedIdx: number;
  popupPos: PopupPosition | null;
  keyboardOffset: number;
  onSelect: (cand: string) => void;
}) {
  if (candidates.length === 0) return null;

  return (
    <>
      {popupPos && (
        <div
          style={{
            top: popupPos.top,
            bottom: popupPos.bottom,
            left: popupPos.left,
            maxHeight: popupPos.maxHeight,
          }}
          className="no-print fixed z-50 hidden min-w-52 overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-xl md:block"
        >
          <div className="border-b px-2.5 py-1 text-xs font-semibold text-muted-foreground">
            {activeWord}
          </div>
          {candidates.map((cand, idx) => (
            <button
              key={cand}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(cand);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-sm cursor-pointer ${
                idx === selectedIdx
                  ? "bg-[#e2f6d5] font-semibold text-[#163300]"
                  : "hover:bg-background"
              }`}
            >
              <span>
                <span className="mr-2 text-xs text-muted-foreground">{idx + 1}.</span>
                {cand}
              </span>
              {idx === selectedIdx && (
                <span className="rounded bg-[#9fe870] px-1.5 py-0.5 text-[10px] font-bold text-[#163300]">
                  Space
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div
        style={{ bottom: keyboardOffset > 0 ? keyboardOffset : 76 }}
        className="no-print fixed inset-x-0 z-50 flex items-center gap-2 overflow-x-auto border-t border-border bg-card px-3 py-2 shadow-lg md:hidden"
      >
        <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
          {activeWord}
        </span>
        {candidates.map((cand, idx) => (
          <button
            key={cand}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(cand);
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold cursor-pointer ${
              idx === 0 ? "bg-[#9fe870] text-[#163300]" : "bg-secondary text-foreground"
            }`}
          >
            {cand}
          </button>
        ))}
      </div>
    </>
  );
}

interface NepaliInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: string;
  onValueChange: (next: string) => void;
  enabled?: boolean;
}

export function NepaliInput({
  value,
  onValueChange,
  enabled = true,
  ...rest
}: NepaliInputProps) {
  const ime = useNepaliField({ value, onValueChange, enabled });

  return (
    <>
      <input
        {...rest}
        ref={(node) => {
          ime.fieldRef.current = node;
        }}
        value={value}
        onChange={(e) => void ime.handleChange(e.target.value, e.target.selectionStart)}
        onKeyDown={ime.handleKeyDown}
        onBlur={ime.handleBlur}
      />
      <NepaliCandidateMenu
        activeWord={ime.activeWord}
        candidates={ime.candidates}
        selectedIdx={ime.selectedIdx}
        popupPos={ime.popupPos}
        keyboardOffset={ime.keyboardOffset}
        onSelect={(cand) => ime.commitCandidate(cand, true)}
      />
    </>
  );
}

interface NepaliTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> {
  value: string;
  onValueChange: (next: string) => void;
  enabled?: boolean;
}

export function NepaliTextarea({
  value,
  onValueChange,
  enabled = true,
  ...rest
}: NepaliTextareaProps) {
  const ime = useNepaliField({ value, onValueChange, enabled });

  return (
    <>
      <textarea
        {...rest}
        ref={(node) => {
          ime.fieldRef.current = node;
        }}
        value={value}
        onChange={(e) => void ime.handleChange(e.target.value, e.target.selectionStart)}
        onKeyDown={ime.handleKeyDown}
        onBlur={ime.handleBlur}
      />
      <NepaliCandidateMenu
        activeWord={ime.activeWord}
        candidates={ime.candidates}
        selectedIdx={ime.selectedIdx}
        popupPos={ime.popupPos}
        keyboardOffset={ime.keyboardOffset}
        onSelect={(cand) => ime.commitCandidate(cand, true)}
      />
    </>
  );
}
