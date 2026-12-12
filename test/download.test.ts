import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { importBackupJson } from "../src/db/index.ts";
import { downloadTextFile } from "../src/lib/download.ts";
import { printWithUniqueTitle } from "../src/lib/print.ts";

describe("Cross-Device Download Logic", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("attaches <a> to document.body and defers URL.revokeObjectURL for Safari/Firefox/Android", async () => {
    const appended: unknown[] = [];
    const removed: boolean[] = [];
    const clicked: boolean[] = [];
    const revoked: string[] = [];

    const fakeAnchor = {
      href: "",
      download: "",
      style: { display: "" },
      click: () => clicked.push(true),
      remove: () => removed.push(true),
    };

    vi.stubGlobal("HTMLAnchorElement", { prototype: { download: "" } });
    vi.stubGlobal("document", {
      createElement: () => fakeAnchor,
      body: { appendChild: (el: unknown) => appended.push(el) },
    });
    vi.stubGlobal("URL", {
      createObjectURL: () => "blob:mock-123",
      revokeObjectURL: (u: string) => revoked.push(u),
    });

    const mode = await downloadTextFile("test.json", '{"ok":true}');
    expect(mode).toBe("anchor");
    expect(appended).toHaveLength(1);
    expect(fakeAnchor.download).toBe("test.json");
    expect(clicked).toEqual([true]);
    expect(removed).toEqual([true]);

    // Must NOT revoke synchronously (breaks Safari/iOS)
    expect(revoked).toEqual([]);

    vi.advanceTimersByTime(1500);
    expect(revoked).toEqual(["blob:mock-123"]);
  });

  it("falls back to navigator.share on mobile/WebView when <a download> is unsupported", async () => {
    const sharedPayloads: unknown[] = [];

    vi.stubGlobal("HTMLAnchorElement", { prototype: {} });
    vi.stubGlobal("navigator", {
      canShare: () => true,
      share: async (data: unknown) => {
        sharedPayloads.push(data);
      },
    });

    const mode = await downloadTextFile("backup.json", '{"version":1}');
    expect(mode).toBe("share");
    expect(sharedPayloads).toHaveLength(1);
  });

  it("falls back to data: URI when createObjectURL throws in restricted WebViews", async () => {
    const opened: string[] = [];

    vi.stubGlobal("HTMLAnchorElement", { prototype: { download: "" } });
    vi.stubGlobal("URL", {
      createObjectURL: () => {
        throw new Error("Restricted WebView");
      },
    });
    vi.stubGlobal("document", {
      createElement: () => ({}),
      body: { appendChild: () => {} },
    });
    vi.stubGlobal("window", {
      open: (url: string) => opened.push(url),
    });

    const mode = await downloadTextFile("backup.json", '{"a":1}');
    expect(mode).toBe("data-uri");
    expect(opened[0]).toMatch(/^data:application\/json;charset=utf-8,/);
  });
});

describe("PDF Print Title Restoration", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("sets unique short title during print and restores on afterprint", () => {
    vi.useFakeTimers();
    const listeners: Record<string, () => void> = {};
    const doc = { title: "Himshikhar" };

    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", {
      addEventListener: (ev: string, cb: () => void) => {
        listeners[ev] = cb;
      },
      print: () => {},
    });

    printWithUniqueTitle("राम बहादुर", "samjhauta");
    expect(doc.title).toBe("राम-बहादुर");

    // Still holds title if user keeps OS dialog open for 15s
    vi.advanceTimersByTime(15_000);
    expect(doc.title).toBe("राम-बहादुर");

    // Restores immediately on afterprint
    listeners.afterprint?.();
    expect(doc.title).toBe("Himshikhar");
  });
});

describe("Backup Validation", () => {
  it("rejects malformed backup JSON without touching database", async () => {
    await expect(importBackupJson('{"version":2}')).rejects.toThrow(
      "Invalid Himshikhar backup file format.",
    );
  });
});
