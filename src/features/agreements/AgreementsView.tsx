import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Eye, FileEdit, Plus, Printer, RotateCcw, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { db, type AgreementClause } from "@/db";
import { getDefaultAgreementFields, getDefaultClauses, toNepaliDigits } from "./defaults";

export function AgreementsView() {
  const [fields, setFields] = useState<Record<string, string>>(getDefaultAgreementFields);
  const [clauses, setClauses] = useState<AgreementClause[]>(getDefaultClauses);
  const [showSignature, setShowSignature] = useState(false);
  const [fontStyle, setFontStyle] = useState<"serif" | "sans">("serif");
  const [sidebarTab, setSidebarTab] = useState<"details" | "clauses" | "extras">("details");
  const [mobilePane, setMobilePane] = useState<"form" | "preview">("form");
  const [agreementTitle, setAgreementTitle] = useState("");

  const savedAgreements = useLiveQuery(
    () => db.agreements.orderBy("updatedAt").reverse().toArray(),
    [],
  );

  const updateField = (key: string, val: string) => {
    setFields((prev) => ({ ...prev, [key]: val }));
  };

  const blank = (key: string, minW = "min-w-24") => {
    const val = fields[key]?.trim();
    return val ? (
      <span className="font-semibold underline decoration-dotted underline-offset-4">{val}</span>
    ) : (
      <span className={`inline-block border-b border-black ${minW}`}>&nbsp;</span>
    );
  };

  const handleSave = async () => {
    const title =
      agreementTitle.trim() ||
      fields.clientName.trim() ||
      fields.companyName.trim() ||
      `सम्झौता ${new Date().toLocaleDateString()}`;
    await db.agreements.add({
      title,
      fields,
      clauses,
      showSignature,
      fontStyle,
      updatedAt: Date.now(),
    });
    setAgreementTitle("");
  };

  const handleReset = () => {
    setFields(getDefaultAgreementFields());
    setClauses(getDefaultClauses());
    setShowSignature(false);
  };

  const fontClass =
    fontStyle === "serif"
      ? "[font-family:var(--font-nepali-serif)]"
      : "[font-family:var(--font-nepali-sans)]";

  const fieldGroups: Array<{
    heading: string;
    items: Array<{ key: string; label: string; placeholder: string }>;
  }> = [
    {
      heading: "१. निर्माण कम्पनीको विवरण",
      items: [
        { key: "companyName", label: "कम्पनीको नाम", placeholder: "उदा: हिमशिखर कन्स्ट्रक्सन प्रा.लि." },
        { key: "province", label: "प्रदेश", placeholder: "उदा: लुम्बिनी प्रदेश" },
        { key: "directorName", label: "प्रबन्ध निर्देशकको नाम", placeholder: "पूरा नाम" },
        { key: "directorDistrict", label: "नागरिकता जारी जिल्ला", placeholder: "उदा: रुपन्देही" },
        { key: "directorCitizenship", label: "नागरिकता नं.", placeholder: "उदा: ३७-०१-..." },
      ],
    },
    {
      heading: "२. ग्राहकको विवरण",
      items: [
        { key: "clientName", label: "ग्राहकको नाम", placeholder: "पूरा नाम" },
        { key: "clientDistrict", label: "ग्राहकको जिल्ला", placeholder: "उदा: रुपन्देही" },
        { key: "clientCitizenship", label: "ग्राहकको नागरिकता नं.", placeholder: "नागरिकता नं." },
      ],
    },
    {
      heading: "३. निर्माण स्थल (बुँदा १) र मिति",
      items: [
        { key: "siteDistrict", label: "निर्माण जिल्ला", placeholder: "उदा: रुपन्देही" },
        { key: "sitePlace", label: "निर्माण स्थान / नगर", placeholder: "उदा: बुटवल-११" },
        { key: "agreementDate", label: "सम्झौता मिति", placeholder: "२०८३/०८/२७" },
      ],
    },
    {
      heading: "४. कभर पेज र सम्पर्क",
      items: [
        { key: "coverLine1", label: "कभर पेज थप लाइन १", placeholder: "ठेक्का रकम / क्षेत्रफल..." },
        { key: "coverLine2", label: "कभर पेज थप लाइन २", placeholder: "अवधि / अन्य विवरण..." },
        { key: "companyPhone", label: "कम्पनी फोन", placeholder: "98..." },
        { key: "companyEmail", label: "कम्पनी इमेल", placeholder: "info@..." },
        { key: "clientPhone", label: "ग्राहक फोन", placeholder: "98..." },
        { key: "clientEmail", label: "ग्राहक इमेल", placeholder: "client@..." },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-black tracking-tight">
            भवन निर्माण सम्झौता
          </h1>
          <p className="text-xs text-muted-foreground">
            3-Page A4 Printable Agreement • Saved Offline in Dexie
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer className="size-3.5" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Mobile Form / Preview Toggle */}
      <div className="no-print flex rounded-full bg-card p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("form")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer ${
            mobilePane === "form" ? "bg-[#9fe870] text-[#163300]" : "text-muted-foreground"
          }`}
        >
          <FileEdit className="size-4" />
          Edit Form
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer ${
            mobilePane === "preview" ? "bg-[#9fe870] text-[#163300]" : "text-muted-foreground"
          }`}
        >
          <Eye className="size-4" />
          A4 Preview
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Editor Panel */}
        <Card
          className={`no-print lg:col-span-5 ${mobilePane === "preview" ? "hidden lg:flex" : ""}`}
        >
          <div className="flex gap-1 rounded-full bg-background p-1">
            {(
              [
                ["details", "विवरण"],
                ["clauses", "बुँदाहरू (१२)"],
                ["extras", "थप / सेभ"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSidebarTab(id)}
                className={`flex-1 rounded-full py-2 text-xs font-semibold cursor-pointer ${
                  sidebarTab === id
                    ? "bg-[#9fe870] text-[#163300]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {sidebarTab === "details" && (
            <div className="flex max-h-[70vh] flex-col gap-5 overflow-y-auto pr-1">
              {fieldGroups.map((group) => (
                <div key={group.heading} className="flex flex-col gap-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {group.heading}
                  </h2>
                  {group.items.map((item) => (
                    <label key={item.key} className="flex flex-col gap-1 text-xs font-medium">
                      <span>{item.label}</span>
                      <input
                        type="text"
                        value={fields[item.key] ?? ""}
                        placeholder={item.placeholder}
                        onChange={(e) => updateField(item.key, e.target.value)}
                        className="rounded-xl border border-[#0e0f0c] bg-card px-3 py-2 text-sm"
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>
          )}

          {sidebarTab === "clauses" && (
            <div className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto pr-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  const nextId = clauses.length + 1;
                  setClauses((prev) => [
                    ...prev,
                    {
                      id: nextId,
                      page: 3,
                      title: `(${toNepaliDigits(nextId)}) थप शर्त`,
                      body: "",
                    },
                  ]);
                }}
              >
                <Plus className="size-3.5" />
                नयाँ बुँदा थप्नुहोस्
              </Button>
              {clauses.map((clause, idx) => (
                <div key={clause.id} className="flex flex-col gap-2 rounded-2xl border p-3">
                  <input
                    type="text"
                    value={clause.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setClauses((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, title: val } : c)),
                      );
                    }}
                    className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold"
                  />
                  <textarea
                    rows={3}
                    value={clause.body}
                    onChange={(e) => {
                      const val = e.target.value;
                      setClauses((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, body: val } : c)),
                      );
                    }}
                    className="rounded-lg border border-border px-2.5 py-1.5 text-xs leading-relaxed"
                  />
                </div>
              ))}
            </div>
          )}

          {sidebarTab === "extras" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase text-muted-foreground">
                  Document Font
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFontStyle("serif")}
                    className={`flex-1 rounded-full py-2 text-xs font-semibold cursor-pointer ${
                      fontStyle === "serif" ? "bg-[#9fe870] text-[#163300]" : "bg-secondary"
                    }`}
                  >
                    Noto Serif
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontStyle("sans")}
                    className={`flex-1 rounded-full py-2 text-xs font-semibold cursor-pointer ${
                      fontStyle === "sans" ? "bg-[#9fe870] text-[#163300]" : "bg-secondary"
                    }`}
                  >
                    Noto Sans
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSignature}
                  onChange={(e) => setShowSignature(e.target.checked)}
                  className="size-4 accent-[#163300]"
                />
                हस्ताक्षर र औंठाछाप बक्स देखाउनुहोस्
              </label>

              <div className="flex flex-col gap-2 border-t pt-4">
                <input
                  type="text"
                  placeholder="सम्झौताको नाम (सेभ गर्न)"
                  value={agreementTitle}
                  onChange={(e) => setAgreementTitle(e.target.value)}
                  className="rounded-xl border border-[#0e0f0c] px-3 py-2 text-sm"
                />
                <Button type="button" onClick={() => void handleSave()}>
                  <Save className="size-4" />
                  Save Agreement Offline
                </Button>
              </div>

              {savedAgreements && savedAgreements.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase text-muted-foreground">
                    Saved Agreements
                  </span>
                  {savedAgreements.map((agr) => (
                    <div
                      key={agr.id}
                      className="flex items-center justify-between rounded-2xl border bg-background p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setFields(agr.fields);
                          setClauses(agr.clauses);
                          setShowSignature(agr.showSignature);
                          setFontStyle(agr.fontStyle);
                        }}
                        className="text-left text-xs font-semibold cursor-pointer"
                      >
                        {agr.title}
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => agr.id && void db.agreements.delete(agr.id)}
                      >
                        <Trash2 className="size-3.5 text-[#d03238]" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Right 3-Page A4 Preview */}
        <div
          className={`print-only-container flex flex-col gap-6 lg:col-span-7 ${
            mobilePane === "form" ? "hidden lg:flex" : ""
          }`}
        >
          {/* Page 1: Cover */}
          <div
            className={`a4-page mx-auto w-full max-w-[794px] rounded-2xl bg-white p-10 text-black shadow-sm sm:p-14 ${fontClass}`}
          >
            <div className="flex min-h-[900px] flex-col justify-between text-[15px] leading-[1.9]">
              <div className="text-center">
                <h2 className="text-2xl font-bold tracking-wide">भवन निर्माण सम्झौता</h2>
                <p className="mt-2 text-sm text-neutral-600">
                  मिति: {blank("agreementDate", "min-w-28")}
                </p>
              </div>

              <div className="my-8 flex flex-col gap-6 text-justify">
                <p>
                  {blank("province", "min-w-28")} स्थित {blank("companyName", "min-w-44")} निर्माण
                  कम्पनीको तर्फबाट प्रबन्ध निर्देशक श्री {blank("directorName", "min-w-36")} (जिल्ला{" "}
                  {blank("directorDistrict", "min-w-24")}, ना.प्र.नं.{" "}
                  {blank("directorCitizenship", "min-w-28")}) प्रथम पक्ष र जिल्ला{" "}
                  {blank("clientDistrict", "min-w-24")} बस्ने श्री{" "}
                  {blank("clientName", "min-w-36")} (ना.प्र.नं.{" "}
                  {blank("clientCitizenship", "min-w-28")}) द्वितीय पक्ष (ग्राहक) बीच देहाय बमोजिमका
                  शर्तहरुको अधिनमा रही यो भवन निर्माण सम्झौता सम्पन्न गरिएको छ ।
                </p>

                {(fields.coverLine1 || fields.coverLine2) && (
                  <div className="rounded-xl border border-neutral-300 p-4 text-sm">
                    {fields.coverLine1 && <p>{fields.coverLine1}</p>}
                    {fields.coverLine2 && <p>{fields.coverLine2}</p>}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-8 border-t border-neutral-300 pt-6 text-xs">
                <div>
                  <p className="font-bold">प्रथम पक्ष (निर्माण कम्पनी)</p>
                  <p>फोन: {blank("companyPhone", "min-w-24")}</p>
                  <p>इमेल: {blank("companyEmail", "min-w-28")}</p>
                </div>
                <div>
                  <p className="font-bold">द्वितीय पक्ष (ग्राहक)</p>
                  <p>फोन: {blank("clientPhone", "min-w-24")}</p>
                  <p>इमेल: {blank("clientEmail", "min-w-28")}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Page 2 & Page 3 */}
          {([2, 3] as const).map((pageNum) => (
            <div
              key={pageNum}
              className={`a4-page mx-auto w-full max-w-[794px] rounded-2xl bg-white p-10 text-black shadow-sm sm:p-14 ${fontClass}`}
            >
              <div className="flex flex-col gap-5 text-[14.5px] leading-[1.85]">
                <div className="border-b border-black pb-2 text-center">
                  <h2 className="text-lg font-semibold">
                    सम्झौताका शर्त तथा बुँदाहरू (पेज {toNepaliDigits(pageNum)})
                  </h2>
                </div>

                {clauses
                  .filter((c) => c.page === pageNum)
                  .map((c) => {
                    const renderedBody = c.body
                      .replace("{{siteDistrict}}", fields.siteDistrict || "________")
                      .replace("{{sitePlace}}", fields.sitePlace || "________");
                    return (
                      <div key={c.id} className="flex flex-col gap-1.5 text-justify">
                        <h3 className="font-bold">{c.title}</h3>
                        <p>{renderedBody}</p>
                        {c.bullets && (
                          <ul className="list-none pl-5 text-sm">
                            {c.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}

                {pageNum === 3 && showSignature && (
                  <div className="mt-8 grid grid-cols-2 gap-10 border-t border-black pt-8 text-sm">
                    <div className="flex flex-col gap-6">
                      <p className="font-bold">प्रथम पक्षको दस्तखत</p>
                      <div className="h-14 border-b border-dashed border-neutral-500" />
                      <p>नाम: {blank("directorName", "min-w-28")}</p>
                    </div>
                    <div className="flex flex-col gap-6">
                      <p className="font-bold">द्वितीय पक्षको दस्तखत</p>
                      <div className="h-14 border-b border-dashed border-neutral-500" />
                      <p>नाम: {blank("clientName", "min-w-28")}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
