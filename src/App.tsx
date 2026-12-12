import { useEffect, useState } from "react";
import { AppShell, type AppLang, type AppTab } from "@/components/layout/AppShell";
import { db } from "@/db";
import { AgreementsView } from "@/features/agreements/AgreementsView";
import { CalculatorView } from "@/features/calculator/CalculatorView";
import { ToolsView } from "@/features/tools/ToolsView";

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("calculator");
  const [lang, setLang] = useState<AppLang>("en");

  useEffect(() => {
    void db.settings.get("lang").then((row) => {
      if (row?.value === "en" || row?.value === "np") {
        setLang(row.value);
      }
    });
  }, []);

  const handleLangChange = (next: AppLang) => {
    setLang(next);
    void db.settings.put({ key: "lang", value: next });
  };

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      lang={lang}
      onLangChange={handleLangChange}
    >
      {activeTab === "calculator" && <CalculatorView lang={lang} />}
      {activeTab === "agreements" && <AgreementsView />}
      {activeTab === "tools" && <ToolsView />}
    </AppShell>
  );
}

export default App;
