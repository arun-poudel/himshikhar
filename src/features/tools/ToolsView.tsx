import { useState } from "react";
import { Calculator, FileText, Ruler } from "lucide-react";
import { EmiCalculator } from "./EmiCalculator";
import { LandConverter } from "./LandConverter";
import { NepaliDocsEditor } from "./NepaliDocsEditor";

type ToolTab = "land" | "emi" | "docs";

export function ToolsView() {
  const [subTab, setSubTab] = useState<ToolTab>("land");

  const tabs: Array<{ id: ToolTab; label: string; icon: typeof Ruler }> = [
    { id: "land", label: "Land Converter (Terai)", icon: Ruler },
    { id: "emi", label: "EMI Calculator", icon: Calculator },
    { id: "docs", label: "Nepali A4 Docs", icon: FileText },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="no-print flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                active
                  ? "bg-[#9fe870] text-[#163300]"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "land" && <LandConverter />}
      {subTab === "emi" && <EmiCalculator />}
      {subTab === "docs" && <NepaliDocsEditor />}
    </div>
  );
}
