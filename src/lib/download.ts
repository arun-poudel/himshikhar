/**
 * Cross-device file download helper supporting Desktop (Chrome, Safari, Firefox),
 * Mobile (iOS Safari, Android Chrome), and restricted WebViews / PWAs.
 */
export async function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "application/json",
): Promise<"anchor" | "share" | "data-uri"> {
  const blob = new Blob([content], { type: mimeType });

  // Fallback 1: Mobile share sheet when <a download> is unsupported
  const anchorSupported =
    typeof HTMLAnchorElement !== "undefined" &&
    "download" in HTMLAnchorElement.prototype;

  if (!anchorSupported && typeof navigator !== "undefined" && typeof File !== "undefined") {
    const file = new File([blob], filename, { type: mimeType });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      await navigator.share({ files: [file], title: filename });
      return "share";
    }
  }

  // Primary: Blob URL + attached <a download> + deferred revokeObjectURL (Safari/Firefox safe)
  if (
    typeof URL !== "undefined" &&
    typeof URL.createObjectURL === "function" &&
    typeof document !== "undefined"
  ) {
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();

      // Defer revoking so Safari/iOS/Firefox don't abort the async download
      setTimeout(() => {
        URL.revokeObjectURL?.(url);
      }, 1500);
      return "anchor";
    } catch {
      // Fall through to data URI fallback
    }
  }

  // Fallback 2: data: URI when createObjectURL is unavailable
  const dataUri = `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
  if (typeof window !== "undefined" && typeof window.open === "function") {
    window.open(dataUri, "_blank", "noopener,noreferrer");
  }
  return "data-uri";
}
