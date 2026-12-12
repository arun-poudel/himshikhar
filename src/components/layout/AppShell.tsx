import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Calculator,
  DatabaseBackup,
  Download,
  FileText,
  RotateCcw,
  Upload,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import officialPresetsRaw from "@/data/construction_presets.json";
import { db, exportBackupJson, importBackupJson } from "@/db";
import { PRESETS_SETTING_KEY, validatePresetsJson } from "@/features/calculator/data";
import { downloadTextFile } from "@/lib/download";

export type AppTab = "calculator" | "agreements" | "tools";
export type AppLang = "en" | "np";

interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  lang: AppLang;
  onLangChange: (lang: AppLang) => void;
  children: React.ReactNode;
}

export function AppShell({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  children,
}: AppShellProps) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [presetError, setPresetError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const presetFileInputRef = useRef<HTMLInputElement>(null);

  const customPresetsSetting = useLiveQuery(
    () => db.settings.get(PRESETS_SETTING_KEY),
    [],
  );
  const hasCustomPresets = Boolean(customPresetsSetting?.value);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const handleExport = async () => {
    try {
      const json = await exportBackupJson();
      await downloadTextFile(
        `himshikhar-backup-${new Date().toISOString().slice(0, 10)}.json`,
        json,
      );
      setBackupStatus("Backup downloaded successfully.");
    } catch {
      setBackupStatus("Failed to export backup.");
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importBackupJson(text);
      setBackupStatus(
        `Restored ${res.estimates} estimates, ${res.agreements} agreements, ${res.documents} docs.`,
      );
    } catch (err) {
      setBackupStatus(err instanceof Error ? err.message : "Invalid backup file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleDownloadSamplePresets = async () => {
    const raw =
      customPresetsSetting?.value ?? JSON.stringify(officialPresetsRaw, null, 2);
    await downloadTextFile("himshikhar-construction-presets.json", raw);
    setPresetError(null);
    setBackupStatus("Sample presets file downloaded.");
  };

  const handleUploadPresets = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPresetError(null);
    try {
      const text = await file.text();
      const validated = validatePresetsJson(text);
      if (!validated.ok) {
        setPresetError(validated.error);
        return;
      }
      await db.settings.put({
        key: PRESETS_SETTING_KEY,
        value: JSON.stringify(validated.presets, null, 2),
      });
      setBackupStatus(`Loaded ${validated.presets.length} custom house presets.`);
    } catch {
      setPresetError("Could not read uploaded presets file.");
    }
  };

  const handleResetPresets = async () => {
    setPresetError(null);
    await db.settings.delete(PRESETS_SETTING_KEY);
    setBackupStatus("Reverted to official construction presets.");
  };

  const navItems: Array<{
    id: AppTab;
    labelEn: string;
    labelNp: string;
    icon: typeof Calculator;
  }> = [
    { id: "calculator", labelEn: "Calculator", labelNp: "लागत गणना", icon: Calculator },
    { id: "agreements", labelEn: "Agreements", labelNp: "सम्झौता", icon: FileText },
    { id: "tools", labelEn: "Tools", labelNp: "उपकरणहरू", icon: Wrench },
  ];

  return (
    <div className="min-h-svh bg-background text-foreground pb-24 md:pb-10">
      <header className="no-print sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-white">
              <img
                src="/logo.png"
                alt="Himshikhar logo"
                className="h-full w-full scale-125 object-contain"
              />
            </div>
            <div className="flex flex-col sm:min-w-44">
              <span className="font-heading text-base font-black tracking-tight sm:text-lg">
                Himshikhar
              </span>
              <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">
                {lang === "np" ? (
                  <TypewriterEffect
                    words={["निर्माण", "सम्झौता", "नेपाली", "उपयोगी", "हिमशिखर"]}
                    suffix=" उपकरण"
                  />
                ) : (
                  <TypewriterEffect
                    words={["Construction", "Agreements", "Nepali", "Useful", "Himshikhar"]}
                    suffix=" Tools"
                  />
                )}
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-1.5 rounded-full bg-background p-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#9fe870] text-[#163300]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{lang === "np" ? item.labelNp : item.labelEn}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                isOnline
                  ? "bg-[#e2f6d5] text-[#054d28]"
                  : "bg-[#320707] text-white"
              }`}
              title={isOnline ? "Online" : "Offline Mode (Works without internet)"}
            >
              {isOnline ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
              <span className="hidden sm:inline">{isOnline ? "Online" : "Offline"}</span>
            </span>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onLangChange(lang === "en" ? "np" : "en")}
              aria-label="Toggle language"
            >
              {lang === "en" ? "नेपाली" : "EN"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => {
                setBackupStatus(null);
                setPresetError(null);
                setBackupOpen(true);
              }}
              title="Backup & Restore Data"
              aria-label="Backup & Restore Data"
            >
              <DatabaseBackup className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-sm md:hidden">
        <div className="grid grid-cols-3 gap-1 px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#9fe870] text-[#163300]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span>{lang === "np" ? item.labelNp : item.labelEn}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 1-Click JSON Backup & Restore Modal */}
      {backupOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md border border-border shadow-xl">
            <CardHeader className="flex-row items-start justify-between gap-2">
              <div>
                <CardTitle>Backup & Restore Data</CardTitle>
                <CardDescription>
                  Download a backup of your saved estimates, agreements, and documents, or restore
                  from a file.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setBackupOpen(false)}
                aria-label="Close backup modal"
              >
                <X className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button type="button" onClick={() => void handleExport()} className="w-full">
                <Download className="size-4" />
                Download Backup
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => void handleImportFile(e)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload className="size-4" />
                Restore from File
              </Button>

              <div className="mt-2 flex flex-col gap-2 border-t pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Construction Presets
                </span>
                <p className="text-xs text-muted-foreground">
                  {hasCustomPresets
                    ? "Using custom uploaded presets."
                    : "Using official presets."}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleDownloadSamplePresets()}
                    className="flex-1"
                  >
                    <Download className="size-3.5" />
                    Download Sample
                  </Button>
                  <input
                    ref={presetFileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => void handleUploadPresets(e)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => presetFileInputRef.current?.click()}
                    className="flex-1"
                  >
                    <Upload className="size-3.5" />
                    Upload Presets
                  </Button>
                </div>
                {hasCustomPresets && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleResetPresets()}
                  >
                    <RotateCcw className="size-3.5" />
                    Reset to Official Presets
                  </Button>
                )}
              </div>

              {presetError && (
                <div className="rounded-xl border border-[#d03238]/30 bg-[#d03238]/10 px-3 py-2 text-xs font-semibold text-[#a72027]">
                  {presetError}
                </div>
              )}

              {backupStatus && (
                <div className="rounded-xl bg-[#e2f6d5] px-3 py-2 text-xs font-semibold text-[#163300]">
                  {backupStatus}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
