import Dexie, { type EntityTable } from "dexie";
import type { CustomBOQRowInput } from "@/features/calculator/data";

export type QualityTier = "basic" | "medium" | "premium";

export interface SavedEstimate {
  id?: number;
  title: string;
  view: "presets" | "custom";
  selectedPresetId: string;
  customLand: {
    kattha: number;
    dhur: number;
    floors: number;
    builtup: number;
  };
  globalQuality: QualityTier;
  itemQualities: Record<string, QualityTier>;
  customRates: Record<string, Partial<Record<QualityTier, number>>>;
  customQuantities?: Record<string, number>;
  customNames?: Record<string, string>;
  customUnits?: Record<string, string>;
  customRows?: CustomBOQRowInput[];
  rowOrder?: string[];
  grandTotal: number;
  updatedAt: number;
}

export interface AgreementClause {
  id: number;
  page: 2 | 3;
  title: string;
  body: string;
  isClause1Special?: boolean;
  bullets?: string[];
}

export interface SavedAgreement {
  id?: number;
  title: string;
  fields: Record<string, string>;
  clauses: AgreementClause[];
  showSignature: boolean;
  fontStyle: "serif" | "sans";
  updatedAt: number;
}

export interface SavedDocument {
  id?: number;
  title: string;
  contentHtml: string;
  fontFamily: "sans" | "serif" | "mukta";
  fontSize: number;
  marginMm: number;
  updatedAt: number;
}

export interface AppSetting {
  key: string;
  value: string;
}

export class HimshikharDB extends Dexie {
  estimates!: EntityTable<SavedEstimate, "id">;
  agreements!: EntityTable<SavedAgreement, "id">;
  documents!: EntityTable<SavedDocument, "id">;
  settings!: EntityTable<AppSetting, "key">;

  constructor() {
    super("himshikhar-db");
    this.version(1).stores({
      estimates: "++id, title, updatedAt",
      agreements: "++id, title, updatedAt",
      documents: "++id, title, updatedAt",
      settings: "&key",
    });
  }
}

export const db = new HimshikharDB();

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  estimates: SavedEstimate[];
  agreements: SavedAgreement[];
  documents: SavedDocument[];
  settings: AppSetting[];
}

/** Export all Dexie tables to a portable JSON string for 1-click backup. */
export async function exportBackupJson(): Promise<string> {
  const [estimates, agreements, documents, settings] = await Promise.all([
    db.estimates.toArray(),
    db.agreements.toArray(),
    db.documents.toArray(),
    db.settings.toArray(),
  ]);

  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    estimates,
    agreements,
    documents,
    settings,
  };
  return JSON.stringify(payload, null, 2);
}

/** Validate and restore a JSON backup transactionally into Dexie. */
export async function importBackupJson(rawJson: string): Promise<{
  estimates: number;
  agreements: number;
  documents: number;
}> {
  const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
  if (
    !parsed ||
    parsed.version !== 1 ||
    !Array.isArray(parsed.estimates) ||
    !Array.isArray(parsed.agreements) ||
    !Array.isArray(parsed.documents)
  ) {
    throw new Error("Invalid Himshikhar backup file format.");
  }

  await db.transaction(
    "rw",
    db.estimates,
    db.agreements,
    db.documents,
    db.settings,
    async () => {
      await Promise.all([
        db.estimates.clear(),
        db.agreements.clear(),
        db.documents.clear(),
        db.settings.clear(),
      ]);

      if (parsed.estimates!.length) await db.estimates.bulkAdd(parsed.estimates!);
      if (parsed.agreements!.length) await db.agreements.bulkAdd(parsed.agreements!);
      if (parsed.documents!.length) await db.documents.bulkAdd(parsed.documents!);
      if (Array.isArray(parsed.settings) && parsed.settings.length) {
        await db.settings.bulkPut(parsed.settings);
      }
    },
  );

  return {
    estimates: parsed.estimates.length,
    agreements: parsed.agreements.length,
    documents: parsed.documents.length,
  };
}
