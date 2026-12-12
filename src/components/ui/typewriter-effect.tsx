import { useEffect, useMemo, useState } from "react";
import { cn } from "cn";

interface TypewriterEffectProps {
  words: string[];
  suffix?: string;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseMs?: number;
  className?: string;
}

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/**
 * Cycles through `words` with a typewriter typing/deleting animation
 * while keeping `suffix` static. Respects `prefers-reduced-motion`.
 */
export function TypewriterEffect({
  words,
  suffix = "",
  typingSpeed = 75,
  deletingSpeed = 45,
  pauseMs = 1800,
  className,
}: TypewriterEffectProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const wordsKey = words.join("\u0000");

  useEffect(() => {
    setWordIndex(0);
    setCharCount(0);
    setIsDeleting(false);
  }, [wordsKey]);

  const graphemes = useMemo(
    () => splitGraphemes(words[wordIndex % words.length] ?? ""),
    [words, wordIndex],
  );

  useEffect(() => {
    if (reducedMotion || words.length === 0) return;

    if (!isDeleting && charCount === graphemes.length) {
      const pauseTimer = setTimeout(() => setIsDeleting(true), pauseMs);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && charCount === 0) {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const delay = isDeleting ? deletingSpeed : typingSpeed;
    const timer = setTimeout(() => {
      setCharCount((prev) => prev + (isDeleting ? -1 : 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [
    reducedMotion,
    words.length,
    graphemes.length,
    charCount,
    isDeleting,
    typingSpeed,
    deletingSpeed,
    pauseMs,
  ]);

  const longestWord = useMemo(
    () => words.reduce((a, b) => (b.length > a.length ? b : a), ""),
    [words],
  );

  if (words.length === 0) return null;

  const visibleText = reducedMotion
    ? words[0]
    : graphemes.slice(0, charCount).join("");

  return (
    <span className={cn("inline-grid items-center leading-tight", className)}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre">
        {longestWord}
        {suffix}
      </span>
      <span className="col-start-1 row-start-1 inline-flex items-center">
        <span>{visibleText || "\u200B"}</span>
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1em] w-[1.5px] animate-pulse bg-[#163300]"
          />
        )}
        {suffix && <span className="whitespace-pre">{suffix}</span>}
      </span>
    </span>
  );
}
