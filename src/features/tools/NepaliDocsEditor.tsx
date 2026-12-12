import { useCallback, useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Printer,
  Save,
  Trash2,
  Underline,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { computePopupPosition, type PopupPosition } from "@/components/ui/nepali-input";
import { db } from "@/db";
import { fetchNepaliCandidates } from "@/lib/nepali-transliterate";
import { printWithUniqueTitle } from "@/lib/print";

type NepaliFont = "sans" | "serif" | "mukta";

export function NepaliDocsEditor() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState("नयाँ नेपाली कागजात");
  const [fontFamily, setFontFamily] = useState<NepaliFont>("sans");
  const [fontSize, setFontSize] = useState(16);
  const [nepaliMode, setNepaliMode] = useState(true);

  const [activeWord, setActiveWord] = useState("");
  const [candidates, setCandidates] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [caretPos, setCaretPos] = useState<PopupPosition | null>(null);
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  const savedDocs = useLiveQuery(
    () => db.documents.orderBy("updatedAt").reverse().toArray(),
    [],
  );

  // Track mobile virtual keyboard height via visualViewport
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset);
    };
    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

  const getWordBeforeCaret = useCallback((): {
    word: string;
    node: Text;
    start: number;
    end: number;
    rect: DOMRect | null;
  } | null => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    if (range.startContainer.nodeType !== Node.TEXT_NODE) return null;
    const node = range.startContainer as Text;
    const textBefore = node.textContent?.slice(0, range.startOffset) ?? "";
    const match = textBefore.match(/([a-zA-Z0-9]+)$/);
    if (!match) return null;

    const word = match[1];
    const end = range.startOffset;
    const start = end - word.length;
    const rect = range.getBoundingClientRect();
    return { word, node, start, end, rect };
  }, []);

  const commitCandidate = useCallback(
    (candidate: string, appendSpace = true) => {
      const info = getWordBeforeCaret();
      if (!info) return;
      const { node, start, end } = info;
      const current = node.textContent ?? "";
      const replacement = appendSpace ? `${candidate} ` : candidate;
      node.textContent = current.slice(0, start) + replacement + current.slice(end);

      const sel = window.getSelection();
      if (sel) {
        const nextRange = document.createRange();
        const pos = start + replacement.length;
        nextRange.setStart(node, pos);
        nextRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nextRange);
      }

      setActiveWord("");
      setCandidates([]);
      setSelectedIdx(0);
    },
    [getWordBeforeCaret],
  );

  // Use input event (works reliably on Android/iOS virtual keyboards where keydown is Unidentified)
  const handleInput = useCallback(async () => {
    if (!nepaliMode) {
      setCandidates([]);
      return;
    }

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      if (range.startContainer.nodeType === Node.TEXT_NODE) {
        const text = range.startContainer.textContent ?? "";
        const charBefore = text[range.startOffset - 1];
        if (charBefore === " " && activeWord && candidates.length > 0) {
          // Virtual keyboard inserted a space after the Roman word
          const node = range.startContainer as Text;
          const beforeSpace = text.slice(0, range.startOffset - 1);
          const match = beforeSpace.match(/([a-zA-Z0-9]+)$/);
          if (match) {
            const chosen = candidates[selectedIdx] ?? candidates[0];
            const start = range.startOffset - 1 - match[1].length;
            node.textContent =
              text.slice(0, start) + `${chosen} ` + text.slice(range.startOffset);
            const nextRange = document.createRange();
            nextRange.setStart(node, start + chosen.length + 1);
            nextRange.collapse(true);
            sel.removeAllRanges();
            sel.addRange(nextRange);
            setActiveWord("");
            setCandidates([]);
            setSelectedIdx(0);
            return;
          }
        }
      }
    }

    const info = getWordBeforeCaret();
    if (!info) {
      setActiveWord("");
      setCandidates([]);
      return;
    }

    setActiveWord(info.word);
    if (info.rect) {
      setCaretPos(computePopupPosition(info.rect));
    }

    const results = await fetchNepaliCandidates(info.word);
    setCandidates(results);
    setSelectedIdx(0);
  }, [nepaliMode, activeWord, candidates, selectedIdx, getWordBeforeCaret]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!nepaliMode || candidates.length === 0) return;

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
      setCandidates([]);
    }
  };

  const exec = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  };

  const handleSaveDoc = async () => {
    const html = editorRef.current?.innerHTML ?? "";
    await db.documents.add({
      title: title.trim() || "नयाँ नेपाली कागजात",
      contentHtml: html,
      fontFamily,
      fontSize,
      marginMm: 20,
      updatedAt: Date.now(),
    });
  };

  const fontClass =
    fontFamily === "serif"
      ? "[font-family:var(--font-nepali-serif)]"
      : fontFamily === "mukta"
        ? "[font-family:var(--font-nepali-mukta)]"
        : "[font-family:var(--font-nepali-sans)]";

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <Card className="no-print" size="sm">
        <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-heading text-lg font-extrabold bg-transparent outline-none border-b border-transparent focus:border-[#0e0f0c]"
              aria-label="Document title"
            />
            <CardDescription>
              Type in Romanized Nepali (e.g. &quot;nepali&quot;, &quot;namaste&quot;) and press Space
              or tap a candidate.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNepaliMode((v) => !v)}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                nepaliMode ? "bg-[#9fe870] text-[#163300]" : "bg-secondary text-foreground"
              }`}
            >
              नेपाली टाइपिङ: {nepaliMode ? "ON" : "OFF"}
            </button>
            <Button type="button" variant="secondary" size="sm" onClick={() => void handleSaveDoc()}>
              <Save className="size-3.5" />
              Save
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => printWithUniqueTitle(title, "nepali-doc")}
            >
              <Printer className="size-3.5" />
              Print A4
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-wrap items-center gap-1.5 border-t pt-3">
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => exec("bold")}>
            <Bold className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => exec("italic")}>
            <Italic className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => exec("underline")}>
            <Underline className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => exec("justifyLeft")}>
            <AlignLeft className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => exec("justifyCenter")}>
            <AlignCenter className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => exec("justifyRight")}>
            <AlignRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => exec("insertUnorderedList")}
          >
            <List className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => exec("insertOrderedList")}
          >
            <ListOrdered className="size-4" />
          </Button>

          <select
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value as NepaliFont)}
            className="ml-2 rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold"
            aria-label="Nepali Font"
          >
            <option value="sans">Noto Sans Devanagari</option>
            <option value="serif">Noto Serif Devanagari</option>
            <option value="mukta">Mukta</option>
          </select>

          <select
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold"
            aria-label="Font Size"
          >
            {[14, 16, 18, 20, 24].map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {/* A4 Page Surface */}
      <div className="print-only-container overflow-x-auto pb-4">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={() => void handleInput()}
          onKeyDown={handleKeyDown}
          style={{ fontSize: `${fontSize}px` }}
          className={`a4-page mx-auto min-h-[1123px] w-full max-w-[794px] rounded-2xl bg-white p-10 text-black shadow-sm outline-none sm:p-16 leading-[1.85] ${fontClass}`}
        >
          यहाँ नेपालीमा टाइप गर्नुहोस्... (जस्तै: nepali वा namaste लेखेर Space थिच्नुहोस्)
        </div>
      </div>

      {/* Desktop Floating Caret Candidate Popup (>= 768px) */}
      {candidates.length > 0 && caretPos && (
        <div
          style={{
            top: caretPos.top,
            bottom: caretPos.bottom,
            left: caretPos.left,
            maxHeight: caretPos.maxHeight,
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
                commitCandidate(cand, true);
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

      {/* Mobile Docked Horizontal Candidate Bar (< 768px) */}
      {candidates.length > 0 && (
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
                commitCandidate(cand, true);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold cursor-pointer ${
                idx === 0
                  ? "bg-[#9fe870] text-[#163300]"
                  : "bg-secondary text-foreground"
              }`}
            >
              {cand}
            </button>
          ))}
        </div>
      )}

      {/* Saved Docs List */}
      {savedDocs && savedDocs.length > 0 && (
        <Card className="no-print">
          <CardHeader>
            <CardTitle className="text-base">Saved Nepali Documents</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {savedDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-2xl border bg-background p-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTitle(doc.title);
                    setFontFamily(doc.fontFamily);
                    setFontSize(doc.fontSize);
                    if (editorRef.current) {
                      editorRef.current.innerHTML = doc.contentHtml;
                    }
                  }}
                  className="text-left text-xs font-semibold cursor-pointer"
                >
                  {doc.title}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => doc.id && void db.documents.delete(doc.id)}
                >
                  <Trash2 className="size-3.5 text-[#d03238]" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
