export type GamePhase = 'title' | 'playing';
export type AppMode = 'simulation' | 'practicum';

export type ZoneId =
  | 'loading_dock'
  | 'raw_warehouse'
  | 'dept_cutting'
  | 'wip_warehouse'
  | 'dept_upholstery'
  | 'dept_finishing'
  | 'finished_warehouse';

export type CameraPresetId =
  | 'overview'
  | 'raw_material'
  | 'production_wip'
  | 'finishing_dispatch';

export type OperationalStageId = 1 | 2 | 3 | 4;

export type ControlCategory =
  | 'Segregation of Duties'
  | 'Otorisasi Transaksi'
  | 'Dokumen Bernomor Urut'
  | 'Observasi Fisik & Obsolete';

export type AuditAssertion =
  | 'Existence & Occurrence'
  | 'Completeness'
  | 'Rights & Obligations'
  | 'Valuation & Allocation';

export interface PrenumberedDocument {
  code: string;
  title: string;
  docNumber: string;
  date: string;
  fromDept: string;
  toDept: string;
  authorizedBy: string;
  items: { name: string; qty: string; condition: string }[];
  isValid: boolean;
  defectNote?: string;
}

export interface ZoneInfo {
  id: ZoneId;
  name: string;
  shortName: string;
  category: 'receiving' | 'warehouse' | 'production' | 'shipping';
  stage: OperationalStageId;
  accessRestriction: string;
  custodianRole: string;
  description: string;
  materialsOrOutput: string[];
  keyDocuments: string[];
  internalControls: string[];
  cameraTarget: [number, number, number];
  cameraOffset: [number, number, number];
}

export interface AuditCaseOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface AuditCase {
  id: string;
  zoneId: ZoneId;
  code: string;
  title: string;
  category: ControlCategory;
  assertion: AuditAssertion;
  severity: 'Tinggi' | 'Sedang';
  markerPosition: [number, number, number];
  scenarioSummary: string;
  physicalObservation: string;
  documentEvidence: PrenumberedDocument;
  sodMatrix?: {
    functionName: string;
    assignedRole: string;
    shouldBeSeparatedFrom: string;
    hasConflict: boolean;
  }[];
  question: string;
  options: AuditCaseOption[];
  recommendation: string;
}

export interface StockOpnameItem {
  id: string;
  warehouse: 'Gudang Bahan Baku' | 'Gudang WIP' | 'Gudang Barang Jadi';
  zoneId: ZoneId;
  sku: string;
  itemName: string;
  unit: string;
  bookQty: number;
  physicalGoodQty: number;
  physicalDamagedQty: number;
  unitCostIdr: number;
  observationNote: string;
  hasDiscrepancy: boolean;
}

export interface OperationalStageInfo {
  id: OperationalStageId;
  title: string;
  subtitle: string;
  documentCode: string;
  description: string;
  focusZones: ZoneId[];
}
