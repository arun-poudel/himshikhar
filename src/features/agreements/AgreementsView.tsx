import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Eye, FileEdit, Plus, Printer, RotateCcw, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NepaliInput, NepaliTextarea } from "@/components/ui/nepali-input";
import { db, type AgreementClause } from "@/db";
import { printWithUniqueTitle } from "@/lib/print";
import { getDefaultAgreementFields, getDefaultClauses, toNepaliDigits } from "./defaults";

export function AgreementsView() {
  const [fields, setFields] = useState<Record<string, string>>(getDefaultAgreementFields);
  const [clauses, setClauses] = useState<AgreementClause[]>(getDefaultClauses);
  const [showSignature, setShowSignature] = useState(false);
  const [fontStyle, setFontStyle] = useState<"serif" | "sans">("serif");
  const [sidebarTab, setSidebarTab] = useState<"details" | "clauses" | "extras">("details");
  const [mobilePane, setMobilePane] = useState<"form" | "preview">("form");
  const [agreementTitle, setAgreementTitle] = useState("");
  const [nepaliTyping, setNepaliTyping] = useState(true);

  const savedAgreements = useLiveQuery(
    () => db.agreements.orderBy("updatedAt").reverse().toArray(),
    [],
  );

  const updateField = (key: string, val: string) => {
    setFields((prev) => ({ ...prev, [key]: val }));
  };

  const blank = (key: string, minW = "min-w-[28mm]", isCover = false) => {
    const val = fields[key]?.trim();
    const cls = isCover ? "cover-blank" : "doc-blank";
    return (
      <span className={`${cls} ${minW} ${val ? "is-filled" : "is-empty"}`}>
        {val || "\u00A0"}
      </span>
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

  const PLAIN_FIELD_KEYS = new Set([
    "directorCitizenship",
    "clientCitizenship",
    "agreementDate",
    "companyPhone",
    "companyEmail",
    "clientPhone",
    "clientEmail",
  ]);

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
            3-Page A4 Printable Agreement • Saved on this device
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
          <button
            type="button"
            onClick={() => setNepaliTyping((v) => !v)}
            className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              nepaliTyping
                ? "bg-[#9fe870] text-[#163300]"
                : "bg-secondary text-foreground"
            }`}
          >
            नेपाली टाइपिङ: {nepaliTyping ? "ON" : "OFF"}
          </button>
          <Button
            type="button"
            size="sm"
            onClick={() => printWithUniqueTitle(fields.clientName || fields.companyName, "samjhauta")}
          >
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
      <div className="print-grid-reset grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Editor Panel */}
        <Card
          className={`no-print lg:col-span-5 lg:self-start ${mobilePane === "preview" ? "hidden lg:flex" : ""}`}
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
            <div className="flex flex-col gap-5">
              {fieldGroups.map((group) => (
                <div key={group.heading} className="flex flex-col gap-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {group.heading}
                  </h2>
                  {group.items.map((item) => (
                    <label key={item.key} className="flex flex-col gap-1 text-xs font-medium">
                      <span>{item.label}</span>
                      {PLAIN_FIELD_KEYS.has(item.key) ? (
                        <input
                          type="text"
                          value={fields[item.key] ?? ""}
                          placeholder={item.placeholder}
                          onChange={(e) => updateField(item.key, e.target.value)}
                          className="rounded-xl border border-[#0e0f0c] bg-card px-3 py-2 text-sm"
                        />
                      ) : (
                        <NepaliInput
                          type="text"
                          enabled={nepaliTyping}
                          value={fields[item.key] ?? ""}
                          placeholder={item.placeholder}
                          onValueChange={(val) => updateField(item.key, val)}
                          className="rounded-xl border border-[#0e0f0c] bg-card px-3 py-2 text-sm"
                        />
                      )}
                    </label>
                  ))}
                </div>
              ))}
            </div>
          )}

          {sidebarTab === "clauses" && (
            <div className="flex flex-col gap-3">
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
                  <NepaliInput
                    type="text"
                    enabled={nepaliTyping}
                    value={clause.title}
                    onValueChange={(val) => {
                      setClauses((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, title: val } : c)),
                      );
                    }}
                    className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold"
                  />
                  <NepaliTextarea
                    rows={3}
                    enabled={nepaliTyping}
                    value={clause.body}
                    onValueChange={(val) => {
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
                <NepaliInput
                  type="text"
                  enabled={nepaliTyping}
                  placeholder="सम्झौताको नाम (सेभ गर्न)"
                  value={agreementTitle}
                  onValueChange={setAgreementTitle}
                  className="rounded-xl border border-[#0e0f0c] px-3 py-2 text-sm"
                />
                <Button type="button" onClick={() => void handleSave()}>
                  <Save className="size-4" />
                  Save Agreement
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
          className={`print-only-container flex flex-col gap-7 lg:col-span-7 ${
            mobilePane === "form" ? "hidden lg:flex" : ""
          }`}
        >
          {/* ================= PAGE 1: COVER PAGE ================= */}
          <article
            className={`a4-page mx-auto flex min-h-[270mm] w-full max-w-[210mm] flex-col items-center rounded-2xl border border-neutral-200 bg-white px-8 py-14 text-black shadow-sm sm:px-[28mm] sm:py-[36mm] print:min-h-[268mm] print:border-none ${fontClass}`}
          >
            <div className="mt-10 w-full max-w-[150mm] text-center">
              <h2 className="mb-9 text-[22px] font-normal tracking-wide text-black">
                भवन निर्माण सम्झौता
              </h2>

              <div className="mb-6 flex flex-wrap items-baseline justify-center gap-x-1 text-[19px] leading-relaxed">
                {blank("companyName", "min-w-[100mm] sm:min-w-[115mm]", true)}
                <span className="whitespace-nowrap">प्रा.लि.</span>
              </div>

              <div className="my-6 text-[19px]">र</div>

              <div className="mb-7 flex flex-wrap items-baseline justify-center gap-x-2 text-[19px] leading-relaxed">
                <span className="whitespace-nowrap">श्रीमान/श्रीमती</span>
                {blank("clientName", "min-w-[80mm] sm:min-w-[92mm]", true)}
              </div>

              <div className="mb-7 flex justify-center text-[17px] leading-relaxed">
                {blank("coverLine1", "min-w-[90mm] sm:min-w-[108mm]", true)}
              </div>

              <div className="mb-24 flex justify-center text-[17px] leading-relaxed">
                {blank("coverLine2", "min-w-[85mm] sm:min-w-[102mm]", true)}
              </div>

              <div className="mt-8 text-[22px] font-normal tracking-wide text-black">
                सम्झौता
              </div>
            </div>
          </article>

          {/* ================= PAGE 2: CONTRACT CLAUSES 1 - 7 ================= */}
          <article
            className={`a4-page mx-auto min-h-[270mm] w-full max-w-[210mm] rounded-2xl border border-neutral-200 bg-white px-7 py-10 text-[13.5px] leading-[1.85] text-[#111111] shadow-sm sm:px-[24mm] sm:py-[24mm] print:border-none ${fontClass}`}
          >
            <div className="mb-7 text-center">
              <h2 className="inline-block border-b-[1.5px] border-black pb-0.5 text-[17px] font-semibold leading-snug">
                ठेक्का सम्झौता
              </h2>
            </div>

            <p className="mb-3.5 text-justify">
              यो सम्झौता पत्र {blank("province", "min-w-[26mm]")} प्रदेश अन्तर्गत व्यवसाय गर्दै
              आइरहेको, नेपालको कानुनद्वारा निर्देशित मापदण्डमा रहि सञ्चालित{" "}
              {blank("companyName", "min-w-[52mm]")} प्रा.लि. को तर्फबाट प्रतिनिधित्व गरिरहेका
              प्रबन्ध निर्देशक {blank("directorName", "min-w-[44mm]")} ना.प्र.नं.{" "}
              {blank("directorCitizenship", "min-w-[34mm]")}, जिल्ला{" "}
              {blank("directorDistrict", "min-w-[30mm]")}
            </p>

            <p className="my-2.5">र</p>

            <p className="mb-4 text-justify">
              जिल्ला {blank("clientDistrict", "min-w-[34mm]")} ना.प्र.नं.{" "}
              {blank("clientCitizenship", "min-w-[28mm]")} श्रीमान्/श्रीमती{" "}
              {blank("clientName", "min-w-[48mm]")} (ग्राहक) का बिच आपसी सहमतीमा तयार पारिएको
              हो ।
            </p>

            <p className="mb-3.5 text-justify">
              जहाँ , ग्राहकले यस निर्माण कम्पनी मार्फत सेवा लाभ लिन चाहन्छन् र यो निर्माण कम्पनी
              निर्धारित शर्त तथा बन्देजहरुको पालनामा रहि यस्तो सेवाहरु प्रदान गर्न चाहन्छ ।
            </p>

            <p className="mb-4 text-justify">
              सेवा र अन्य शुल्कका सबै कुराहरुमा विचार गरेर दुवै पक्ष निम्नलिखित बुँदाहरुमा सहमत छन्
            </p>

            <div className="flex flex-col gap-3.5">
              {clauses
                .filter((c) => c.page === 2)
                .map((c) => {
                  const parts = c.body.split(/(\{\{siteDistrict\}\}|\{\{sitePlace\}\})/g);
                  return (
                    <div key={c.id} className="flex flex-col gap-1.5 text-justify">
                      <h3 className="font-normal">{c.title}</h3>
                      <p>
                        {parts.map((part, i) => {
                          if (part === "{{siteDistrict}}") {
                            return <span key={i}>{blank("siteDistrict", "min-w-[30mm]")}</span>;
                          }
                          if (part === "{{sitePlace}}") {
                            return <span key={i}>{blank("sitePlace", "min-w-[34mm]")}</span>;
                          }
                          return <span key={i}>{part}</span>;
                        })}
                      </p>
                    </div>
                  );
                })}
            </div>
          </article>

          {/* ================= PAGE 3: CONTRACT CLAUSES 8 - 12+ ================= */}
          <article
            className={`a4-page mx-auto min-h-[270mm] w-full max-w-[210mm] rounded-2xl border border-neutral-200 bg-white px-7 py-10 text-[13.5px] leading-[1.85] text-[#111111] shadow-sm sm:px-[24mm] sm:py-[24mm] print:border-none ${fontClass}`}
          >
            <div className="flex flex-col gap-4">
              {clauses
                .filter((c) => c.page === 3)
                .map((c) => (
                  <div key={c.id} className="flex flex-col gap-1.5 text-justify">
                    <h3 className="font-normal">{c.title}</h3>
                    <p>{c.body}</p>
                    {c.bullets && (
                      <ul className="flex flex-col gap-1 pl-10 list-none">
                        {c.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
            </div>

            {showSignature && (
              <div className="mt-12 border-t border-neutral-300 pt-6">
                <p className="mb-8 text-[13px]">
                  माथि उल्लेखित सम्पूर्ण शर्त तथा बन्देजहरुमा दुवै पक्ष सहमत भई मिति{" "}
                  {blank("agreementDate", "min-w-[28mm]")} मा हस्ताक्षर गरी यो सम्झौता पत्र
                  सम्पन्न गरियो ।
                </p>

                <div className="grid grid-cols-2 gap-10 text-[12.5px]">
                  <div className="flex flex-col gap-1.5">
                    <div className="mb-10 font-semibold">निर्माण कम्पनीको तर्फबाट :</div>
                    <div className="border-t border-dotted border-black pt-1.5">
                      <div>नाम : <span className="font-medium">{fields.directorName}</span></div>
                      <div>कम्पनी : <span className="font-medium">{fields.companyName}</span> प्रा.लि.</div>
                      <div>सम्पर्क नं. : <span>{fields.companyPhone}</span></div>
                      <div>इमेल : <span>{fields.companyEmail}</span></div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="mb-10 font-semibold">ग्राहकको तर्फबाट :</div>
                    <div className="border-t border-dotted border-black pt-1.5">
                      <div>नाम : <span className="font-medium">{fields.clientName}</span></div>
                      <div>ना.प्र.नं. : <span>{fields.clientCitizenship}</span></div>
                      <div>सम्पर्क नं. : <span>{fields.clientPhone}</span></div>
                      <div>इमेल : <span>{fields.clientEmail}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
