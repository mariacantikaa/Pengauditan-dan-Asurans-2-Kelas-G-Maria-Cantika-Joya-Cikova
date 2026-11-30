export type KkpZoneColor = 'client' | 'validated' | 'anomaly';

export type CameraPresetId =
  | 'isometric'
  | 'stroked'
  | 'vouching'
  | 'tracing'
  | 'cashFraud'
  | 'auditBoard';

export type FlowFilterMode =
  | 'all'
  | 'vouching'
  | 'tracing'
  | 'anomalies'
  | 'cashFraud';

export type VisualStyleMode = 'pbr' | 'toon' | 'pixel';

export interface FinancialLineItem {
  code: string;
  name: string;
  fy2022Audited: number;
  fy2023Unaudited: number;
  netAjp: number;
  fy2023Audited: number;
  note?: string;
  category: 'income' | 'asset' | 'liability_equity';
}

export interface GeneralLedgerAccount {
  code: string;
  name: string;
  normalBalance: 'Debit' | 'Kredit';
  nov30: number;
  decDebit: number;
  decCredit: number;
  unauditedDec31: number;
  netAjp: number;
  auditedDec31: number;
  status: KkpZoneColor;
  note: string;
}

export interface CustomerSubLedger {
  id: string;
  name: string;
  creditLimit: number;
  unauditedSL: number;
  tieInAdj: number;
  ajpAdj: number;
  auditedSL: number;
  aging0_30: number;
  aging31_60: number;
  aging61_90: number;
  agingOver90: number;
  status: KkpZoneColor;
  finding: string;
}

export interface SalesJournalEntry {
  sjId: string;
  date: string;
  invoiceId: string;
  customerId: string;
  customerName: string;
  coId: string;
  soId: string;
  blId: string;
  productCode: 'PRK-01' | 'PRK-02';
  billedQty: number;
  billedUnitPrice: number;
  billedTotal: number;
  actualQty: number;
  officialUnitPrice: number;
  shouldBeTotal: number;
  status: 'VALID' | 'ANOMALY';
  anomalyTag?: string;
  assertionViolated?: string;
  ajpRef?: string;
  detail: string;
}

export interface CashAndJournalEntry {
  id: string;
  journalType: 'CRJ' | 'SRJ' | 'GJ';
  docRef: string;
  customerName: string;
  invoiceRef: string;
  prelistingDate: string;
  prelistingAmount: number;
  bankDepositDate: string;
  bankAmount: number;
  journalPostDate: string;
  journalAmount: number;
  status: 'VALID' | 'LAPPING' | 'FRAUD' | 'UNDERESTIMATED';
  ajpRef?: string;
  detail: string;
}

export interface AuditAdjustment {
  id: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  targetZoneId: string;
  customerOrEntity: string;
  sourceDoc: string;
  assertion: string;
  kkpColor: KkpZoneColor;
  summary: string;
  causalImpact: string;
  worldPos: [number, number, number];
}

export interface ControlWeakness {
  id: string;
  title: string;
  actor: string;
  zoneId: string;
  riskImpact: string;
  saRef: string;
  recommendation: string;
}

export interface AuditProgramStep {
  step: number;
  procedure: string;
  type: 'TOC' | 'STOT' | 'TOC + STOT';
  assertions: string;
  finding: string;
}

export interface DioramaHotspot {
  id: string;
  label: string;
  shortTag: string;
  category: 'stage' | 'actor' | 'anomaly' | 'control' | 'bab16';
  kkpColor: KkpZoneColor;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  summary: string;
  causalExplanation: string;
  metrics: { label: string; value: string; highlight?: boolean }[];
  relatedTab: 'overview' | 'financials' | 'ledger' | 'sales' | 'cash' | 'ajp' | 'program';
  ajpId?: string;
}

export interface TimelineBeat {
  start: number;
  end: number;
  title: string;
  flowType: 'vouching' | 'tracing' | 'fraud' | 'bab16';
  description: string;
  focusHotspotId: string;
}

export const KKP_COLORS = {
  clientHex: '#DCE6F1',
  validatedHex: '#E2EFDA',
  anomalyHex: '#FCE4D6',
  clientThree: 0xdce6f1,
  validatedThree: 0xe2efda,
  anomalyThree: 0xfce4d6,
  stageBgHex: '#f7f7f5',
};

export const ENTITY_PROFILE = {
  companyName: 'PT Nusantara Jaya Distrindo (PT NJD)',
  fiscalYear: 'Tahun Buku Berakhir 31 Desember 2023',
  context: 'Auditing 2 Kelas G — Siklus Penjualan & Penagihan (Bab 14 & Bab 16)',
  standards: ['SPAP (SA 240, SA 265, SA 330, SA 500, SA 505)', 'PSAK 72'],
  products: [
    {
      code: 'PRK-01',
      name: 'Perkakas Industri Standar',
      officialPrice: 500_000,
      authorizedBy: 'VP Penjualan',
    },
    {
      code: 'PRK-02',
      name: 'Perangkat Keras & Teknik Berat',
      officialPrice: 1_200_000,
      authorizedBy: 'VP Penjualan',
    },
  ],
  summaryMetrics: {
    grossSalesUnaudited: 7_200_000_000,
    grossSalesAudited: 6_896_500_000,
    grossMisstatementTotal: 420_500_000,
    overstatement: 362_000_000,
    understatement: 58_500_000,
    netSalesCorrection: -303_500_000,
    arGrossUnaudited: 949_000_000,
    arGrossAudited: 645_500_000,
    arSubLedgerUnaudited: 937_000_000,
    detailTieInGap: 12_000_000,
    cashEmbezzled: 55_000_000,
    netIncomeUnaudited: 390_000_000,
    netIncomeAudited: 48_500_000,
    totalGrossAjp: 483_500_000,
    controlRisk: 'TINGGI (HIGH)',
  },
};

export const INCOME_STATEMENT_ITEMS: FinancialLineItem[] = [
  {
    code: '4110',
    name: 'Penjualan Bruto',
    fy2022Audited: 6_500_000_000,
    fy2023Unaudited: 7_200_000_000,
    netAjp: -303_500_000,
    fy2023Audited: 6_896_500_000,
    note: '+6,1% YoY; Overstatement 362 Jt & Understatement 58,5 Jt',
    category: 'income',
  },
  {
    code: '4120',
    name: 'Retur & Potongan Penjualan',
    fy2022Audited: -90_000_000,
    fy2023Unaudited: -120_000_000,
    netAjp: 25_000_000,
    fy2023Audited: -95_000_000,
    note: 'AJP-07 Eliminasi retur fiktif CM-099',
    category: 'income',
  },
  {
    code: '4130',
    name: 'Potongan Tunai Penjualan',
    fy2022Audited: -35_000_000,
    fy2023Unaudited: -40_000_000,
    netAjp: 0,
    fy2023Audited: -40_000_000,
    category: 'income',
  },
  {
    code: 'NET-S',
    name: 'Penjualan Bersih (Net Sales)',
    fy2022Audited: 6_375_000_000,
    fy2023Unaudited: 7_040_000_000,
    netAjp: -278_500_000,
    fy2023Audited: 6_761_500_000,
    category: 'income',
  },
  {
    code: '5100',
    name: 'Beban Pokok Penjualan (COGS)',
    fy2022Audited: -4_462_500_000,
    fy2023Unaudited: -4_928_000_000,
    netAjp: 0,
    fy2023Audited: -4_928_000_000,
    note: 'Tidak terdampak faktur fiktif karena perpetual dipicu BL fisik',
    category: 'income',
  },
  {
    code: 'GP',
    name: 'Laba Kotor (Gross Profit)',
    fy2022Audited: 1_912_500_000,
    fy2023Unaudited: 2_112_000_000,
    netAjp: -278_500_000,
    fy2023Audited: 1_833_500_000,
    note: 'Gross Margin turun dari 30,0% menjadi 27,1%',
    category: 'income',
  },
  {
    code: '6110-6160',
    name: 'Beban Penjualan, Umum, Sewa & Penyusutan',
    fy2022Audited: -1_362_000_000,
    fy2023Unaudited: -1_492_000_000,
    netAjp: 0,
    fy2023Audited: -1_492_000_000,
    note: '6110:640Jt, 6120:210Jt, 6130:380Jt, 6140:120Jt, 6160:142Jt',
    category: 'income',
  },
  {
    code: '6150',
    name: 'Beban Piutang Tak Tertagih',
    fy2022Audited: -70_000_000,
    fy2023Unaudited: -80_000_000,
    netAjp: -8_000_000,
    fy2023Audited: -88_000_000,
    note: 'AJP-08 Risiko kolektibilitas override CV Karya Mandiri',
    category: 'income',
  },
  {
    code: '6190',
    name: 'Kerugian Penggelapan Kas (Fraud)',
    fy2022Audited: 0,
    fy2023Unaudited: 0,
    netAjp: -55_000_000,
    fy2023Audited: -55_000_000,
    note: 'AJP-06 (30 Jt WO-012) + AJP-07 (25 Jt CM-099)',
    category: 'income',
  },
  {
    code: 'EBIT',
    name: 'Laba Usaha (EBIT)',
    fy2022Audited: 480_500_000,
    fy2023Unaudited: 540_000_000,
    netAjp: -341_500_000,
    fy2023Audited: 198_500_000,
    note: '-58,7% YoY',
    category: 'income',
  },
  {
    code: '7110',
    name: 'Beban Bunga Pinjaman Bank',
    fy2022Audited: -45_000_000,
    fy2023Unaudited: -40_000_000,
    netAjp: 0,
    fy2023Audited: -40_000_000,
    category: 'income',
  },
  {
    code: '8110',
    name: 'Beban PPh Badan',
    fy2022Audited: -95_000_000,
    fy2023Unaudited: -110_000_000,
    netAjp: 0,
    fy2023Audited: -110_000_000,
    category: 'income',
  },
  {
    code: 'NI',
    name: 'Laba Bersih Tahun Berjalan',
    fy2022Audited: 340_500_000,
    fy2023Unaudited: 390_000_000,
    netAjp: -341_500_000,
    fy2023Audited: 48_500_000,
    note: 'Margin bersih terkoreksi dari 5,5% menjadi 0,7% (-85,8% YoY)',
    category: 'income',
  },
];

export const BALANCE_SHEET_ITEMS: FinancialLineItem[] = [
  {
    code: '1110',
    name: 'Kas dan Setara Kas',
    fy2022Audited: 380_000_000,
    fy2023Unaudited: 435_000_000,
    netAjp: 0,
    fy2023Audited: 435_000_000,
    category: 'asset',
  },
  {
    code: '1120',
    name: 'Piutang Usaha Bruto',
    fy2022Audited: 685_000_000,
    fy2023Unaudited: 949_000_000,
    netAjp: -303_500_000,
    fy2023Audited: 645_500_000,
    note: 'AJP-01..05 menurunkan bruto sebesar Rp 303,5 Jt',
    category: 'asset',
  },
  {
    code: '1121',
    name: 'Cadangan Kerugian Piutang (CKP)',
    fy2022Audited: -75_000_000,
    fy2023Unaudited: -82_000_000,
    netAjp: -38_000_000,
    fy2023Audited: -120_000_000,
    note: 'AJP-06 pemulihan 30 Jt + AJP-08 tambahan 8 Jt',
    category: 'asset',
  },
  {
    code: '1120-NET',
    name: 'Piutang Usaha Neto',
    fy2022Audited: 610_000_000,
    fy2023Unaudited: 867_000_000,
    netAjp: -341_500_000,
    fy2023Audited: 525_500_000,
    category: 'asset',
  },
  {
    code: '1130-1140',
    name: 'Persediaan (1.148 Jt) & Dibayar Dimuka (50 Jt)',
    fy2022Audited: 1_125_000_000,
    fy2023Unaudited: 1_198_000_000,
    netAjp: 0,
    fy2023Audited: 1_198_000_000,
    category: 'asset',
  },
  {
    code: '1210-1229',
    name: 'Aset Tetap Neto',
    fy2022Audited: 2_250_000_000,
    fy2023Unaudited: 2_300_000_000,
    netAjp: 0,
    fy2023Audited: 2_300_000_000,
    note: 'Tanah/Bangunan 1.800 Jt + Peralatan 950 Jt - Akum. Peny. 450 Jt',
    category: 'asset',
  },
  {
    code: 'TOT-A',
    name: 'TOTAL ASET',
    fy2022Audited: 4_365_000_000,
    fy2023Unaudited: 4_800_000_000,
    netAjp: -341_500_000,
    fy2023Audited: 4_458_500_000,
    category: 'asset',
  },
  {
    code: '2110-2210',
    name: 'Total Liabilitas (Utang Usaha, Akrual & Bank)',
    fy2022Audited: 1_505_500_000,
    fy2023Unaudited: 1_600_000_000,
    netAjp: 0,
    fy2023Audited: 1_600_000_000,
    note: '2110: 780 Jt + 2120: 170 Jt + 2210: 650 Jt',
    category: 'liability_equity',
  },
  {
    code: '3110-3130',
    name: 'Total Ekuitas (Modal 2M + Laba Ditahan 810Jt + NI)',
    fy2022Audited: 2_859_500_000,
    fy2023Unaudited: 3_200_000_000,
    netAjp: -341_500_000,
    fy2023Audited: 2_858_500_000,
    category: 'liability_equity',
  },
  {
    code: 'TOT-LE',
    name: 'TOTAL LIABILITAS & EKUITAS',
    fy2022Audited: 4_365_000_000,
    fy2023Unaudited: 4_800_000_000,
    netAjp: -341_500_000,
    fy2023Audited: 4_458_500_000,
    note: 'Neraca Audited Seimbang 100%',
    category: 'liability_equity',
  },
];

export const GENERAL_LEDGER_ACCOUNTS: GeneralLedgerAccount[] = [
  {
    code: '1110',
    name: 'Kas di Bank',
    normalBalance: 'Debit',
    nov30: 420_000_000,
    decDebit: 150_000_000,
    decCredit: 135_000_000,
    unauditedDec31: 435_000_000,
    netAjp: 0,
    auditedDec31: 435_000_000,
    status: 'validated',
    note: 'Sesuai Rekening Koran; namun Rp 55 Jt penerimaan Prelisting tidak pernah disetor.',
  },
  {
    code: '1120',
    name: 'Piutang Usaha (Control)',
    normalBalance: 'Debit',
    nov30: 650_000_000,
    decDebit: 504_000_000,
    decCredit: 205_000_000,
    unauditedDec31: 949_000_000,
    netAjp: -303_500_000,
    auditedDec31: 645_500_000,
    status: 'anomaly',
    note: 'Selisih Detail Tie-In Rp 12 Jt vs Sub-Ledger (937 Jt) + AJP-01..05.',
  },
  {
    code: '1121',
    name: 'Cadangan Kerugian Piutang',
    normalBalance: 'Kredit',
    nov30: 90_000_000,
    decDebit: 30_000_000,
    decCredit: 22_000_000,
    unauditedDec31: 82_000_000,
    netAjp: 38_000_000,
    auditedDec31: 120_000_000,
    status: 'anomaly',
    note: 'Debit Des Rp 30 Jt dari write-off ilegal WO-012; dipulihkan AJP-06 + AJP-08 (+8 Jt).',
  },
  {
    code: '1130',
    name: 'Persediaan Barang Dagang',
    normalBalance: 'Debit',
    nov30: 1_180_000_000,
    decDebit: 290_000_000,
    decCredit: 322_000_000,
    unauditedDec31: 1_148_000_000,
    netAjp: 0,
    auditedDec31: 1_148_000_000,
    status: 'validated',
    note: 'Mutasi perpetual hanya dipicu BL gudang fisik.',
  },
  {
    code: '4110',
    name: 'Penjualan Kredit',
    normalBalance: 'Kredit',
    nov30: 6_696_000_000,
    decDebit: 0,
    decCredit: 504_000_000,
    unauditedDec31: 7_200_000_000,
    netAjp: -303_500_000,
    auditedDec31: 6_896_500_000,
    status: 'anomaly',
    note: 'Penjualan Des 504 Jt terkoreksi neto -303,5 Jt menjadi Audited 200,5 Jt.',
  },
  {
    code: '4120',
    name: 'Retur Penjualan',
    normalBalance: 'Debit',
    nov30: 95_000_000,
    decDebit: 25_000_000,
    decCredit: 0,
    unauditedDec31: 120_000_000,
    netAjp: -25_000_000,
    auditedDec31: 95_000_000,
    status: 'anomaly',
    note: 'AJP-07 mengeliminasi retur fiktif CM-099 sebesar Rp 25 Jt.',
  },
  {
    code: '4130',
    name: 'Potongan Tunai Penjualan',
    normalBalance: 'Debit',
    nov30: 40_000_000,
    decDebit: 0,
    decCredit: 0,
    unauditedDec31: 40_000_000,
    netAjp: 0,
    auditedDec31: 40_000_000,
    status: 'validated',
    note: 'Valid tanpa penyesuaian.',
  },
  {
    code: '6150',
    name: 'Beban Piutang Tak Tertagih',
    normalBalance: 'Debit',
    nov30: 58_000_000,
    decDebit: 22_000_000,
    decCredit: 0,
    unauditedDec31: 80_000_000,
    netAjp: 8_000_000,
    auditedDec31: 88_000_000,
    status: 'anomaly',
    note: 'AJP-08 menambah estimasi Q4 sebesar Rp 8 Jt.',
  },
  {
    code: '6190',
    name: 'Kerugian Penggelapan Kas',
    normalBalance: 'Debit',
    nov30: 0,
    decDebit: 0,
    decCredit: 0,
    unauditedDec31: 0,
    netAjp: 55_000_000,
    auditedDec31: 55_000_000,
    status: 'anomaly',
    note: 'Akun baru hasil audit untuk mengakui fraud kas Sdr. Bima (WO-012 + CM-099).',
  },
];

export const AR_SUBLEDGER_CUSTOMERS: CustomerSubLedger[] = [
  {
    id: 'CUST-01',
    name: 'PT Baja Sentosa',
    creditLimit: 200_000_000,
    unauditedSL: 200_000_000,
    tieInAdj: 0,
    ajpAdj: -50_000_000,
    auditedSL: 150_000_000,
    aging0_30: 100_000_000,
    aging31_60: 100_000_000,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'AJP-01: Eliminasi duplicate billing INV-8803 atas BL-4401 (Rp 50 Jt).',
  },
  {
    id: 'CUST-02',
    name: 'CV Karya Mandiri',
    creditLimit: 150_000_000,
    unauditedSL: 155_000_000,
    tieInAdj: 0,
    ajpAdj: 0,
    auditedSL: 155_000_000,
    aging0_30: 60_000_000,
    aging31_60: 55_000_000,
    aging61_90: 40_000_000,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'Override limit kredit (155 Jt > 150 Jt) & saldo tua 61-90 hari (40 Jt) -> AJP-08 (+CKP 8 Jt).',
  },
  {
    id: 'CUST-03',
    name: 'PT Mitra Konstruksi',
    creditLimit: 180_000_000,
    unauditedSL: 85_000_000,
    tieInAdj: 0,
    ajpAdj: 48_000_000,
    auditedSL: 133_000_000,
    aging0_30: 50_000_000,
    aging31_60: 35_000_000,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'AJP-02: Unbilled shipment BL-4403 (40 unit PRK-02 @ 1,2 Jt = Rp 48 Jt).',
  },
  {
    id: 'CUST-04',
    name: 'UD Timur Jaya',
    creditLimit: 120_000_000,
    unauditedSL: 75_000_000,
    tieInAdj: 12_000_000,
    ajpAdj: 10_500_000,
    auditedSL: 97_500_000,
    aging0_30: 40_000_000,
    aging31_60: 35_000_000,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'Detail Tie-In +12 Jt (kurang posting ke kartu piutang) + AJP-03 +10,5 Jt (85 unit @ 500rb).',
  },
  {
    id: 'CUST-05',
    name: 'PT Indo Teknik',
    creditLimit: 250_000_000,
    unauditedSL: 147_000_000,
    tieInAdj: 0,
    ajpAdj: -72_000_000,
    auditedSL: 75_000_000,
    aging0_30: 72_000_000,
    aging31_60: 75_000_000,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'AJP-05: Cutoff error INV-8806; BL-4406 baru dikirim 3 Januari 2024 (-72 Jt).',
  },
  {
    id: 'CUST-06',
    name: 'PT Sinar Abadi',
    creditLimit: 200_000_000,
    unauditedSL: 35_000_000,
    tieInAdj: 0,
    ajpAdj: 0,
    auditedSL: 35_000_000,
    aging0_30: 35_000_000,
    aging31_60: 0,
    aging61_90: 0,
    agingOver90: 0,
    status: 'validated',
    finding: 'Saldo Rp 35 Jt valid & terkonfirmasi positif (SA 505).',
  },
  {
    id: 'CUST-07',
    name: 'PT Delta Logistik',
    creditLimit: 100_000_000,
    unauditedSL: 0,
    tieInAdj: 0,
    ajpAdj: 0,
    auditedSL: 0,
    aging0_30: 0,
    aging31_60: 0,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'Saldo awal 30 Jt dilunasi 14 Des di Prelisting, kas digelapkan & dihapus via WO-012 ilegal -> AJP-06.',
  },
  {
    id: 'CUST-08',
    name: 'PT Putra Perkasa',
    creditLimit: 100_000_000,
    unauditedSL: 0,
    tieInAdj: 0,
    ajpAdj: 0,
    auditedSL: 0,
    aging0_30: 0,
    aging31_60: 0,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'Saldo awal 25 Jt dilunasi 22 Des di Prelisting, kas digelapkan & ditutup CM-099 fiktif -> AJP-07.',
  },
  {
    id: 'NON-REG',
    name: 'PT Cahaya Fiktif',
    creditLimit: 0,
    unauditedSL: 240_000_000,
    tieInAdj: 0,
    ajpAdj: -240_000_000,
    auditedSL: 0,
    aging0_30: 240_000_000,
    aging31_60: 0,
    aging61_90: 0,
    agingOver90: 0,
    status: 'anomaly',
    finding: 'Entitas NON-REG tidak di Master Pelanggan! AJP-04 Eliminasi Sham Sales INV-8805 (-240 Jt).',
  },
];

export const AGED_TRIAL_BALANCE_UNAUDITED = [
  { bucket: '0–30 Hari', amount: 597_000_000, color: '#3b82f6' },
  { bucket: '31–60 Hari', amount: 300_000_000, color: '#6366f1' },
  { bucket: '61–90 Hari', amount: 40_000_000, color: '#f97316' },
  { bucket: '> 90 Hari', amount: 0, color: '#94a3b8' },
];

export const SALES_JOURNAL_ENTRIES: SalesJournalEntry[] = [
  {
    sjId: 'SJ-1201',
    date: '04 Des 2023',
    invoiceId: 'INV-8801',
    customerId: 'CUST-01',
    customerName: 'PT Baja Sentosa',
    coId: 'CO-3101',
    soId: 'SO-2201',
    blId: 'BL-4401',
    productCode: 'PRK-01',
    billedQty: 100,
    billedUnitPrice: 500_000,
    billedTotal: 50_000_000,
    actualQty: 100,
    officialUnitPrice: 500_000,
    shouldBeTotal: 50_000_000,
    status: 'VALID',
    detail: '3-way match lengkap (CO-3101, SO-2201 disetujui, BL-4401) dengan harga resmi PRK-01.',
  },
  {
    sjId: 'SJ-1202',
    date: '08 Des 2023',
    invoiceId: 'INV-8802',
    customerId: 'CUST-02',
    customerName: 'CV Karya Mandiri',
    coId: 'CO-3102',
    soId: 'SO-2202 (Override)',
    blId: 'BL-4402',
    productCode: 'PRK-02',
    billedQty: 50,
    billedUnitPrice: 1_200_000,
    billedTotal: 60_000_000,
    actualQty: 50,
    officialUnitPrice: 1_200_000,
    shouldBeTotal: 60_000_000,
    status: 'ANOMALY',
    anomalyTag: 'Override Limit Kredit',
    assertionViolated: 'Realizable Value / Otorisasi Kredit',
    ajpRef: 'AJP-08',
    detail: 'Pengiriman BL-4402 valid, tetapi SO-2202 disetujui lisan oleh Sdr. Raka menembus limit kredit 150 Jt (saldo jadi 155 Jt).',
  },
  {
    sjId: 'SJ-1203',
    date: '12 Des 2023',
    invoiceId: 'INV-8803',
    customerId: 'CUST-01',
    customerName: 'PT Baja Sentosa',
    coId: 'CO-3101 (Ulang)',
    soId: 'SO-2201 (Ulang)',
    blId: 'BL-4401 (Ganda)',
    productCode: 'PRK-01',
    billedQty: 100,
    billedUnitPrice: 500_000,
    billedTotal: 50_000_000,
    actualQty: 0,
    officialUnitPrice: 500_000,
    shouldBeTotal: 0,
    status: 'ANOMALY',
    anomalyTag: 'Duplicate Billing',
    assertionViolated: 'Occurrence (Keterjadian)',
    ajpRef: 'AJP-01',
    detail: 'Sdri. Maya menagih ulang BL-4401 yang sudah ditagih di INV-8801. Overstatement Rp 50.000.000.',
  },
  {
    sjId: 'UNBILLED',
    date: '15 Des 2023',
    invoiceId: 'Belum Terbit',
    customerId: 'CUST-03',
    customerName: 'PT Mitra Konstruksi',
    coId: 'CO-3103',
    soId: 'SO-2203',
    blId: 'BL-4403',
    productCode: 'PRK-02',
    billedQty: 0,
    billedUnitPrice: 0,
    billedTotal: 0,
    actualQty: 40,
    officialUnitPrice: 1_200_000,
    shouldBeTotal: 48_000_000,
    status: 'ANOMALY',
    anomalyTag: 'Unbilled Shipment',
    assertionViolated: 'Completeness (Kelengkapan)',
    ajpRef: 'AJP-02',
    detail: 'Tracing maju dari urutan BL gudang menemukan BL-4403 (40 unit PRK-02) dikirim 15 Des namun tidak pernah ditagih. Understatement Rp 48.000.000.',
  },
  {
    sjId: 'SJ-1204',
    date: '18 Des 2023',
    invoiceId: 'INV-8804',
    customerId: 'CUST-04',
    customerName: 'UD Timur Jaya',
    coId: 'CO-3104',
    soId: 'SO-2204',
    blId: 'BL-4404',
    productCode: 'PRK-01',
    billedQty: 80,
    billedUnitPrice: 400_000,
    billedTotal: 32_000_000,
    actualQty: 85,
    officialUnitPrice: 500_000,
    shouldBeTotal: 42_500_000,
    status: 'ANOMALY',
    anomalyTag: 'Qty/Harga & Tie-In Error',
    assertionViolated: 'Accuracy & Posting/Summarization',
    ajpRef: 'AJP-03',
    detail: 'BL-4404 kirim 85 unit PRK-01 @ Rp 500rb = 42,5 Jt; Sdri. Maya hanya tagih 80 unit @ 400rb = 32 Jt (-10,5 Jt) dan terposting 20 Jt di SL (Tie-In -12 Jt).',
  },
  {
    sjId: 'SJ-1205',
    date: '28 Des 2023',
    invoiceId: 'INV-8805',
    customerId: 'NON-REG',
    customerName: 'PT Cahaya Fiktif',
    coId: 'TIDAK ADA',
    soId: 'TIDAK ADA',
    blId: 'TIDAK ADA',
    productCode: 'PRK-02',
    billedQty: 200,
    billedUnitPrice: 1_200_000,
    billedTotal: 240_000_000,
    actualQty: 0,
    officialUnitPrice: 1_200_000,
    shouldBeTotal: 0,
    status: 'ANOMALY',
    anomalyTag: 'Sham Sales',
    assertionViolated: 'Occurrence (Keterjadian)',
    ajpRef: 'AJP-04',
    detail: 'Penjualan fiktif akhir tahun 200 unit PRK-02 tanpa CO, tanpa SO, tanpa BL kepada entitas non-master. Overstatement Rp 240.000.000.',
  },
  {
    sjId: 'SJ-1206',
    date: '30 Des 2023',
    invoiceId: 'INV-8806',
    customerId: 'CUST-05',
    customerName: 'PT Indo Teknik',
    coId: 'CO-3106',
    soId: 'SO-2206',
    blId: 'BL-4406 (03 Jan 2024)',
    productCode: 'PRK-02',
    billedQty: 60,
    billedUnitPrice: 1_200_000,
    billedTotal: 72_000_000,
    actualQty: 60,
    officialUnitPrice: 1_200_000,
    shouldBeTotal: 0,
    status: 'ANOMALY',
    anomalyTag: 'Cutoff Error (PSAK 72)',
    assertionViolated: 'Timing / Cutoff',
    ajpRef: 'AJP-05',
    detail: 'Dicatat di Sales Journal 30 Des 2023, padahal barang baru keluar gudang via BL-4406 pada 3 Januari 2024. Overstatement Rp 72.000.000.',
  },
];

export const CASH_JOURNAL_ENTRIES: CashAndJournalEntry[] = [
  {
    id: 'CRJ-1201',
    journalType: 'CRJ',
    docRef: 'REM-8750',
    customerName: 'PT Indo Teknik',
    invoiceRef: 'INV-8750',
    prelistingDate: '05 Des 2023',
    prelistingAmount: 45_000_000,
    bankDepositDate: '05 Des 2023',
    bankAmount: 45_000_000,
    journalPostDate: '11 Des 2023',
    journalAmount: 45_000_000,
    status: 'LAPPING',
    detail: 'Skema Lapping Sdr. Bima: Kas diterima & disetor 05 Des, namun pencatatan CRJ ditunda 6 hari (11 Des) memakai cek CV Karya Mandiri.',
  },
  {
    id: 'CRJ-1202',
    journalType: 'CRJ',
    docRef: 'REM-8762',
    customerName: 'CV Karya Mandiri',
    invoiceRef: 'INV-8762',
    prelistingDate: '11 Des 2023',
    prelistingAmount: 45_000_000,
    bankDepositDate: '11 Des 2023',
    bankAmount: 45_000_000,
    journalPostDate: '18 Des 2023',
    journalAmount: 45_000_000,
    status: 'LAPPING',
    detail: 'Skema Lapping Sdr. Bima: Kas diterima & disetor 11 Des, pencatatan CRJ ditunda 7 hari (18 Des) ditutup dana pelunasan PT Sinar Abadi.',
  },
  {
    id: 'CRJ-1203',
    journalType: 'CRJ',
    docRef: 'REM-8770',
    customerName: 'PT Sinar Abadi',
    invoiceRef: 'INV-8770',
    prelistingDate: '18 Des 2023',
    prelistingAmount: 60_000_000,
    bankDepositDate: '18 Des 2023',
    bankAmount: 60_000_000,
    journalPostDate: '18 Des 2023',
    journalAmount: 60_000_000,
    status: 'VALID',
    detail: 'Diterima, disetor ke bank, dan dicatat tepat waktu pada 18 Desember 2023.',
  },
  {
    id: 'GJ-1201',
    journalType: 'GJ',
    docRef: 'WO-012',
    customerName: 'PT Delta Logistik',
    invoiceRef: 'INV-8788',
    prelistingDate: '14 Des 2023',
    prelistingAmount: 30_000_000,
    bankDepositDate: 'TIDAK DISETOR',
    bankAmount: 0,
    journalPostDate: '20 Des 2023 (Write-Off)',
    journalAmount: 30_000_000,
    status: 'FRAUD',
    ajpRef: 'AJP-06',
    detail: 'Kas Rp 30 Jt diterima di Prelisting 14 Des namun digelapkan. Ditutupi dengan penghapusan piutang WO-012 (Dr. CKP / Cr. Piutang) tanpa otorisasi Direktur/Kontroler.',
  },
  {
    id: 'SRJ-1201',
    journalType: 'SRJ',
    docRef: 'CM-099',
    customerName: 'PT Putra Perkasa',
    invoiceRef: 'INV-8790',
    prelistingDate: '22 Des 2023',
    prelistingAmount: 25_000_000,
    bankDepositDate: 'TIDAK DISETOR',
    bankAmount: 0,
    journalPostDate: '23 Des 2023 (Retur Fiktif)',
    journalAmount: 25_000_000,
    status: 'FRAUD',
    ajpRef: 'AJP-07',
    detail: 'Kas Rp 25 Jt diterima di Prelisting 22 Des namun digelapkan. Ditutupi penerbitan memo kredit retur CM-099 tanpa Receiving Report gudang.',
  },
  {
    id: 'GJ-1202',
    journalType: 'GJ',
    docRef: 'MEMO-Q4',
    customerName: 'Umum Q4 (Estimasi CKP)',
    invoiceRef: 'Estimasi Q4',
    prelistingDate: '-',
    prelistingAmount: 0,
    bankDepositDate: '-',
    bankAmount: 0,
    journalPostDate: '31 Des 2023',
    journalAmount: 22_000_000,
    status: 'UNDERESTIMATED',
    ajpRef: 'AJP-08',
    detail: 'Penyisihan Q4 diotorisasi Kontroler sebesar 22 Jt, namun kurang 8 Jt karena belum menghitung risiko override kredit CV Karya Mandiri.',
  },
];

export const PROPOSED_AJPS: AuditAdjustment[] = [
  {
    id: 'AJP-01',
    debitAccount: '4110 Penjualan',
    creditAccount: '1120 Piutang Usaha',
    amount: 50_000_000,
    targetZoneId: 'zone-journal-billing',
    customerOrEntity: 'PT Baja Sentosa',
    sourceDoc: 'INV-8803 / BL-4401',
    assertion: 'Occurrence (Duplicate Billing)',
    kkpColor: 'anomaly',
    summary: 'Eliminasi penagihan ganda INV-8803 atas surat jalan BL-4401 yang sudah ditagih di INV-8801.',
    causalImpact: 'Menurunkan Penjualan Bruto & Piutang Usaha Bruto sebesar Rp 50.000.000.',
    worldPos: [-4.6, 2.35, -0.55],
  },
  {
    id: 'AJP-02',
    debitAccount: '1120 Piutang Usaha',
    creditAccount: '4110 Penjualan',
    amount: 48_000_000,
    targetZoneId: 'zone-warehouse',
    customerOrEntity: 'PT Mitra Konstruksi',
    sourceDoc: 'BL-4403 (40 unit PRK-02)',
    assertion: 'Completeness (Unbilled Shipment)',
    kkpColor: 'anomaly',
    summary: 'Mengakui pengiriman fisik 40 unit PRK-02 pada 15 Des 2023 yang belum pernah diterbitkan faktur.',
    causalImpact: 'Menaikkan Penjualan Bruto & Piutang Usaha Bruto sebesar Rp 48.000.000.',
    worldPos: [6.4, 2.55, 2.0],
  },
  {
    id: 'AJP-03',
    debitAccount: '1120 Piutang Usaha',
    creditAccount: '4110 Penjualan',
    amount: 10_500_000,
    targetZoneId: 'zone-journal-billing',
    customerOrEntity: 'UD Timur Jaya',
    sourceDoc: 'INV-8804 / BL-4404',
    assertion: 'Accuracy (Qty & Harga) + Tie-In +12 Jt',
    kkpColor: 'anomaly',
    summary: 'Koreksi kuantitas (80 -> 85 unit) dan harga resmi PRK-01 (400rb -> 500rb) plus koreksi posting Sub-Ledger +12 Jt.',
    causalImpact: 'Menaikkan Penjualan & Piutang GL +Rp 10,5 Jt; Sub-Ledger UD Timur Jaya naik +Rp 22,5 Jt total.',
    worldPos: [-3.2, 2.35, -0.55],
  },
  {
    id: 'AJP-04',
    debitAccount: '4110 Penjualan',
    creditAccount: '1120 Piutang Usaha',
    amount: 240_000_000,
    targetZoneId: 'zone-subledger',
    customerOrEntity: 'PT Cahaya Fiktif (NON-REG)',
    sourceDoc: 'INV-8805 (Tanpa CO/SO/BL)',
    assertion: 'Occurrence (Sham Sales)',
    kkpColor: 'anomaly',
    summary: 'Eliminasi total penjualan fiktif akhir tahun 200 unit PRK-02 kepada entitas non-master tanpa dokumen kirim.',
    causalImpact: 'Menurunkan Penjualan Bruto & Piutang Usaha Bruto sebesar Rp 240.000.000.',
    worldPos: [4.2, 2.65, -3.5],
  },
  {
    id: 'AJP-05',
    debitAccount: '4110 Penjualan',
    creditAccount: '1120 Piutang Usaha',
    amount: 72_000_000,
    targetZoneId: 'zone-warehouse',
    customerOrEntity: 'PT Indo Teknik',
    sourceDoc: 'INV-8806 / BL-4406 (03 Jan 2024)',
    assertion: 'Timing / Cutoff (PSAK 72)',
    kkpColor: 'anomaly',
    summary: 'Eliminasi penjualan akhir tahun karena barang baru keluar gudang tanggal 3 Januari 2024.',
    causalImpact: 'Menurunkan Penjualan & Piutang Bruto FY 2023 sebesar Rp 72.000.000.',
    worldPos: [8.0, 2.75, 4.4],
  },
  {
    id: 'AJP-06',
    debitAccount: '6190 Kerugian Penggelapan Kas',
    creditAccount: '1121 Cadangan Kerugian Piutang',
    amount: 30_000_000,
    targetZoneId: 'zone-cashier',
    customerOrEntity: 'PT Delta Logistik',
    sourceDoc: 'Prelisting 14 Des / WO-012',
    assertion: 'Occurrence & Otorisasi Write-Off',
    kkpColor: 'anomaly',
    summary: 'Pemulihan CKP dari penghapusan ilegal WO-012 dan pengakuan kerugian penggelapan kas oleh kasir.',
    causalImpact: 'Mengakui beban fraud Rp 30 Jt di Laba Rugi dan memulihkan CKP Rp 30 Jt.',
    worldPos: [-0.8, 2.55, 2.2],
  },
  {
    id: 'AJP-07',
    debitAccount: '6190 Kerugian Penggelapan Kas',
    creditAccount: '4120 Retur Penjualan',
    amount: 25_000_000,
    targetZoneId: 'zone-cashier',
    customerOrEntity: 'PT Putra Perkasa',
    sourceDoc: 'Prelisting 22 Des / CM-099',
    assertion: 'Occurrence (Retur Fiktif)',
    kkpColor: 'anomaly',
    summary: 'Eliminasi retur fiktif CM-099 tanpa Receiving Report yang dipakai menutupi pencurian kas Rp 25 Jt.',
    causalImpact: 'Menurunkan Retur Penjualan Rp 25 Jt dan mengakui Kerugian Penggelapan Kas Rp 25 Jt (total fraud 55 Jt).',
    worldPos: [0.5, 2.55, 2.2],
  },
  {
    id: 'AJP-08',
    debitAccount: '6150 Beban Piutang Tak Tertagih',
    creditAccount: '1121 Cadangan Kerugian Piutang',
    amount: 8_000_000,
    targetZoneId: 'zone-credit',
    customerOrEntity: 'CV Karya Mandiri',
    sourceDoc: 'SJ-1202 / SO-2202 Override',
    assertion: 'Realizable Value',
    kkpColor: 'anomaly',
    summary: 'Tambahan CKP atas risiko kredit akibat override limit (155 Jt > 150 Jt) & tunggakan umur 61–90 hari (40 Jt).',
    causalImpact: 'Menambah Beban Bad Debt Rp 8 Jt & saldo CKP Audited menjadi Rp 120.000.000.',
    worldPos: [-7.2, 2.35, 1.5],
  },
];

export const CONTROL_WEAKNESSES: ControlWeakness[] = [
  {
    id: 'ICW-01',
    title: 'Rangkap Tugas Kasir & Pencatat Piutang',
    actor: 'Sdr. Bima',
    zoneId: 'zone-cashier',
    riskImpact: 'Memicu skema Lapping (CRJ-1201, CRJ-1202) dan penggelapan kas Rp 55.000.000.',
    saRef: 'SA 240 & SA 265',
    recommendation: 'Pisahkan fungsi penerimaan kas (Prelisting/setor bank) dari pencatatan AR & CRJ; wajibkan rotasi/cuti wajib.',
  },
  {
    id: 'ICW-02',
    title: 'Pelanggaran Otorisasi Kredit (Override Lisan)',
    actor: 'Sdr. Raka',
    zoneId: 'zone-credit',
    riskImpact: 'Saldo CV Karya Mandiri tembus limit Rp 150 Jt menjadi Rp 155 Jt dengan piutang tua 61–90 hari.',
    saRef: 'SA 330 & Pengendalian Otorisasi',
    recommendation: 'Blokir sistem otomatis untuk pesanan melewati batas kredit kecuali ada persetujuan tertulis Kontroler.',
  },
  {
    id: 'ICW-03',
    title: 'Ketiadaan Kontrol Harga & Duplikasi Penagihan',
    actor: 'Sdri. Maya',
    zoneId: 'zone-journal-billing',
    riskImpact: 'Salah harga INV-8804 (Rp 400rb vs Rp 500rb) dan penagihan ganda BL-4401 pada INV-8803.',
    saRef: 'SA 500 (Accuracy & Occurrence)',
    recommendation: 'Kunci master harga resmi VP Penjualan dan aktifkan validasi unik 1 BL = 1 Faktur di ERP.',
  },
  {
    id: 'ICW-04',
    title: 'Lemahnya Verifikasi Retur & Write-Off',
    actor: 'Staf Piutang & Kasir',
    zoneId: 'zone-cashier',
    riskImpact: 'CM-099 terbit tanpa Receiving Report; WO-012 dihapus tanpa tanda tangan Direktur/Kontroler.',
    saRef: 'SA 240 & SA 265',
    recommendation: 'Wajibkan 3-way match retur dengan Receiving Report gudang dan otorisasi berjenjang Direktur atas Write-Off.',
  },
];

export const AUDIT_PROGRAM_STEPS: AuditProgramStep[] = [
  {
    step: 1,
    procedure: 'Foot & cross-foot Sales Journal & CRJ menggunakan perangkat lunak audit, telusuri ke GL (4110, 1120, 1110) & periksa rekonsiliasi SL vs GL.',
    type: 'TOC + STOT',
    assertions: 'Posting & Summarization',
    finding: 'Mengungkap selisih Detail Tie-In Rp 12.000.000 pada kartu piutang UD Timur Jaya.',
  },
  {
    step: 2,
    procedure: 'Pertanggungjawabkan urutan numerik Bill of Lading (BL-4401 s.d. BL-4406) di gudang dan telusuri (trace) ke Sales Invoice & Sales Journal.',
    type: 'TOC + STOT',
    assertions: 'Completeness',
    finding: 'Mengungkap pengiriman BL-4403 (PT Mitra Konstruksi Rp 48.000.000) yang belum ditagih (AJP-02).',
  },
  {
    step: 3,
    procedure: 'Periksa urutan nomor Sales Invoice pada Sales Journal, lalu lakukan vouching ke AR Database, Faktur, BL, SO, CO, harga resmi, & tanggal kirim.',
    type: 'TOC + STOT',
    assertions: 'Occurrence, Accuracy, Classification, Timing',
    finding: 'Mengungkap Duplicate Billing (AJP-01), Error Qty/Harga (AJP-03), Sham Sales (AJP-04), dan Cutoff Error (AJP-05).',
  },
  {
    step: 4,
    procedure: 'Bandingkan Prelisting of Cash Receipts & Remittance Advices dengan CRJ, AR Database, dan Rekening Koran Bank (nama, nominal, tanggal).',
    type: 'TOC + STOT',
    assertions: 'Completeness, Accuracy, Timing',
    finding: 'Mendeteksi skema Lapping Sdr. Bima (penundaan 6–7 hari pada CRJ-1201 & CRJ-1202).',
  },
  {
    step: 5,
    procedure: 'Susun Proof of Cash Receipts Desember 2023: rekonsiliasi Prelisting (Rp 205 Jt) vs Setoran Bank (Rp 150 Jt) vs CRJ (Rp 150 Jt).',
    type: 'STOT',
    assertions: 'Occurrence & Completeness Kas',
    finding: 'Membuktikan selisih kas hilang sebesar Rp 55.000.000 yang tidak disetor ke bank.',
  },
  {
    step: 6,
    procedure: 'Periksa seluruh Credit Memo dan Form Write-Off untuk otorisasi manajemen, Receiving Report barang retur, dan bukti kepailitan debitur.',
    type: 'TOC + STOT',
    assertions: 'Occurrence & Authorization',
    finding: 'Membuktikan fraud Rp 55 Jt disamarkan lewat WO-012 (Rp 30 Jt) & CM-099 (Rp 25 Jt) -> AJP-06 & AJP-07.',
  },
];

export const BAB16_IMPLICATIONS = [
  {
    code: 'SA 505',
    title: 'Konfirmasi Piutang Wajib Positif',
    detail: 'Karena Control Risk = Tinggi, konfirmasi negatif dilarang. Wajib kirim Konfirmasi Positif tepat per 31 Des 2023 dengan sampel diperluas secara signifikan.',
  },
  {
    code: 'PSAK 72',
    title: 'Perluasan Uji Pisah Batas (Cutoff Test)',
    detail: 'Periksa 10 transaksi penjualan terakhir sebelum 31 Des 2023 dan 10 transaksi pertama awal Januari 2024 terhadap Bill of Lading fisik (menutup risiko BL-4406).',
  },
  {
    code: 'SA 330',
    title: 'Evaluasi CKP via Subsequent Cash Receipts',
    detail: 'Uji pelunasan kas setelah tanggal neraca, khususnya atas saldo tua CV Karya Mandiri Rp 155 Jt, untuk memvalidasi kecukupan CKP Audited Rp 120 Jt.',
  },
  {
    code: 'SA 240 / 265',
    title: 'Komunikasi Tata Kelola (Management Letter)',
    detail: 'Laporkan secara tertulis ke Direksi & Komite Audit atas kelemahan pengendalian material serta bukti kuat penggelapan kas Rp 55 Jt agar 8 AJP dibukukan demi Opini Tanpa Modifikasian.',
  },
];

export const DIORAMA_HOTSPOTS: DioramaHotspot[] = [
  {
    id: 'zone-financials',
    label: 'Tahap 1: Laporan Keuangan (FY 2023)',
    shortTag: '1. Lap. Keuangan',
    category: 'stage',
    kkpColor: 'client',
    position: [-8.0, 1.3, -4.4],
    cameraOffset: [-4.5, 6.0, 4.5],
    summary: 'Titik awal Vouching (Top-Down): Membandingkan Unaudited vs Audited Laporan Laba Rugi dan Posisi Keuangan.',
    causalExplanation: 'Penyesuaian 8 AJP menurunkan Penjualan Bruto Rp 303,5 Jt (7.200 Jt -> 6.896,5 Jt), menurunkan Total Aset Rp 341,5 Jt (4.800 Jt -> 4.458,5 Jt), dan memangkas Laba Bersih dari Rp 390 Jt (5,5%) menjadi Rp 48,5 Jt (0,7%).',
    metrics: [
      { label: 'Penjualan Bruto', value: 'Rp 7.200 Jt -> Rp 6.896,5 Jt', highlight: true },
      { label: 'Piutang Bruto', value: 'Rp 949 Jt -> Rp 645,5 Jt', highlight: true },
      { label: 'Laba Bersih', value: 'Rp 390 Jt -> Rp 48,5 Jt', highlight: true },
      { label: 'Total Aset', value: 'Rp 4.458,5 Jt (Balanced)' },
    ],
    relatedTab: 'financials',
  },
  {
    id: 'zone-gl',
    label: 'Tahap 2: Buku Besar (General Ledger)',
    shortTag: '2. General Ledger',
    category: 'stage',
    kkpColor: 'validated',
    position: [-3.0, 1.3, -4.4],
    cameraOffset: [-1.0, 5.5, 4.5],
    summary: 'Penelusuran akun pengendali GL (1110, 1120, 1121, 1130, 4110, 4120, 4130, 6150, 6190) beserta mutasi Desember 2023.',
    causalExplanation: 'Saldo GL 1120 Piutang Usaha Unaudited Rp 949 Jt tidak cocok dengan total AR Sub-Ledger Rp 937 Jt (selisih Rp 12 Jt Detail Tie-In). Setelah AJP neto -303,5 Jt, GL 1120 Audited menjadi Rp 645,5 Jt.',
    metrics: [
      { label: 'GL 1120 Unaudited', value: 'Rp 949.000.000' },
      { label: 'GL 1120 Audited', value: 'Rp 645.500.000', highlight: true },
      { label: 'CKP 1121 Audited', value: 'Rp 120.000.000', highlight: true },
      { label: 'Akun Baru 6190 Fraud', value: 'Rp 55.000.000', highlight: true },
    ],
    relatedTab: 'ledger',
  },
  {
    id: 'zone-subledger',
    label: 'Tahap 3: AR Sub-Ledger & Aged Trial Balance',
    shortTag: '3. AR Sub-Ledger',
    category: 'stage',
    kkpColor: 'anomaly',
    position: [2.6, 1.3, -4.4],
    cameraOffset: [3.5, 5.5, 4.8],
    summary: 'Kartu piutang 9 entitas pelanggan (CUST-01 s.d. 08 + NON-REG PT Cahaya Fiktif) & umur piutang.',
    causalExplanation: 'Teridentifikasi Detail Tie-In error +Rp 12 Jt pada UD Timur Jaya (INV-8804 diposting 20 Jt bukan 32 Jt) dan entitas fiktif NON-REG Rp 240 Jt (AJP-04). Aged Trial Balance menunjukkan Rp 40 Jt berumur 61–90 hari pada CV Karya Mandiri.',
    metrics: [
      { label: 'SL Unaudited (9 Entitas)', value: 'Rp 937.000.000' },
      { label: 'Selisih Tie-In (UD Timur)', value: '+Rp 12.000.000', highlight: true },
      { label: 'PT Cahaya Fiktif', value: '-Rp 240.000.000 (AJP-04)', highlight: true },
      { label: 'SL Audited Total', value: 'Rp 645.500.000 (Match GL)' },
    ],
    relatedTab: 'ledger',
  },
  {
    id: 'zone-journal-billing',
    label: 'Tahap 4A: Penagihan Sdri. Maya & Sales Journal',
    shortTag: '4A. Penagihan (Maya)',
    category: 'actor',
    kkpColor: 'anomaly',
    position: [-3.9, 1.2, 0.2],
    cameraOffset: [-4.2, 4.2, 4.5],
    summary: 'Meja Penagihan Sdri. Maya (SJ-1201 s.d. SJ-1206; total Rp 504 Jt Unaudited -> Rp 200,5 Jt Audited).',
    causalExplanation: 'Ketiadaan kontrol master harga & validasi BL unik membuat Sdri. Maya menerbitkan Duplicate Billing INV-8803 (AJP-01), salah harga/qty INV-8804 (AJP-03), dan faktur fiktif INV-8805 (AJP-04).',
    metrics: [
      { label: 'Sales Journal Des (Unaud.)', value: 'Rp 504.000.000' },
      { label: 'Sales Journal Des (Aud.)', value: 'Rp 200.500.000', highlight: true },
      { label: 'Duplicate INV-8803', value: '-Rp 50.000.000 (AJP-01)', highlight: true },
      { label: 'Error Harga INV-8804', value: '+Rp 10.500.000 (AJP-03)', highlight: true },
    ],
    relatedTab: 'sales',
  },
  {
    id: 'zone-credit',
    label: 'Tahap 4B: Otorisasi Kredit Sdr. Raka (SO-2202)',
    shortTag: '4B. Kredit (Raka)',
    category: 'control',
    kkpColor: 'anomaly',
    position: [-7.4, 1.2, 1.5],
    cameraOffset: [-6.5, 4.2, 5.2],
    summary: 'Pos Otorisasi Sales Order & Batas Kredit Pelanggan. Terjadi override lisan oleh Sdr. Raka.',
    causalExplanation: 'CV Karya Mandiri memiliki limit Rp 150 Jt, namun SO-2202 (Rp 60 Jt) diproses via persetujuan lisan sehingga piutang menembus limit ke Rp 155 Jt. Memicu tambahan CKP Rp 8 Jt (AJP-08).',
    metrics: [
      { label: 'Limit Kredit CV Karya', value: 'Rp 150.000.000' },
      { label: 'Saldo Aktual CV Karya', value: 'Rp 155.000.000 (Over)', highlight: true },
      { label: 'Tunggakan 61–90 Hari', value: 'Rp 40.000.000' },
      { label: 'Koreksi CKP (AJP-08)', value: 'Rp 8.000.000', highlight: true },
    ],
    relatedTab: 'sales',
  },
  {
    id: 'zone-cashier',
    label: 'Tahap 4C: Kasir Sdr. Bima, Lapping & Proof of Cash',
    shortTag: '4C. Kasir (Bima) & Fraud',
    category: 'actor',
    kkpColor: 'anomaly',
    position: [-0.1, 1.2, 2.2],
    cameraOffset: [0.5, 4.4, 6.2],
    summary: 'Rangkap tugas Kasir & AR oleh Sdr. Bima: Skema Lapping (6–7 hari) & Penggelapan Kas Rp 55.000.000.',
    causalExplanation: 'Proof of Cash membuktikan Prelisting menerima Rp 205 Jt, sedangkan Bank & CRJ hanya Rp 150 Jt. Selisih Rp 55 Jt digelapkan dan ditutup dengan penghapusan ilegal WO-012 (Rp 30 Jt, AJP-06) dan retur fiktif CM-099 (Rp 25 Jt, AJP-07).',
    metrics: [
      { label: 'Prelisting Kas Des', value: 'Rp 205.000.000' },
      { label: 'Setoran Bank & CRJ', value: 'Rp 150.000.000' },
      { label: 'Kas Digelapkan (Fraud)', value: 'Rp 55.000.000', highlight: true },
      { label: 'Lapping Delay', value: '6–7 Hari (REM-8750/8762)', highlight: true },
    ],
    relatedTab: 'cash',
  },
  {
    id: 'zone-warehouse',
    label: 'Tahap 5: Gudang PRK-01/02 & Dermaga BL (+Z)',
    shortTag: '5. Gudang & Dermaga BL',
    category: 'stage',
    kkpColor: 'validated',
    position: [6.4, 1.2, 2.6],
    cameraOffset: [8.5, 4.8, 7.2],
    summary: 'Sumber bukti fisik pengiriman (BL-4401 s.d. BL-4406) dan stok PRK-01 (Rp 500rb) & PRK-02 (Rp 1,2 Jt).',
    causalExplanation: 'Tracing maju dari urutan BL gudang mengungkap BL-4403 belum ditagih (AJP-02 +48 Jt). Di gerbang akhir tahun (+Z), truk BL-4406 baru keluar 3 Jan 2024 sehingga INV-8806 harus dikoreksi keluar dari 2023 (AJP-05 -72 Jt).',
    metrics: [
      { label: 'PRK-01 Harga Resmi', value: 'Rp 500.000 / unit' },
      { label: 'PRK-02 Harga Resmi', value: 'Rp 1.200.000 / unit' },
      { label: 'Unbilled BL-4403', value: '+Rp 48.000.000 (AJP-02)', highlight: true },
      { label: 'Cutoff BL-4406 (3 Jan)', value: '-Rp 72.000.000 (AJP-05)', highlight: true },
    ],
    relatedTab: 'sales',
  },
  {
    id: 'zone-bab16',
    label: 'Tahap 6: Papan 8 AJP & Implikasi Bab 16',
    shortTag: '6. 8 AJP & Bab 16',
    category: 'bab16',
    kkpColor: 'validated',
    position: [7.6, 1.4, -3.8],
    cameraOffset: [8.5, 4.6, 2.2],
    summary: 'Ikhtisar 8 Jurnal Penyesuaian (Rp 483,5 Jt bruto), 6 Prosedur Audit, Konfirmasi Positif SA 505, & Management Letter SA 240/265.',
    causalExplanation: 'Dengan Control Risk = High, auditor wajib memakai Konfirmasi Positif per 31 Des, memperluas Cutoff Test (±10 transaksi), menguji Subsequent Cash Receipts untuk CKP Rp 120 Jt, dan mewajibkan 8 AJP untuk Opini Tanpa Modifikasian.',
    metrics: [
      { label: 'Total AJP Bruto', value: 'Rp 483.500.000 (8 AJP)', highlight: true },
      { label: 'Control Risk', value: 'TINGGI (HIGH)', highlight: true },
      { label: 'Konfirmasi Piutang', value: 'Wajib Positif (SA 505)' },
      { label: 'Target Opini', value: 'Unmodified (Jika AJP Dibukukan)' },
    ],
    relatedTab: 'program',
  },
];

export const TIMELINE_BEATS: TimelineBeat[] = [
  {
    start: 0,
    end: 9,
    title: 'Vouching Tahap 1–3: Lap. Keuangan -> GL -> Sub-Ledger',
    flowType: 'vouching',
    description: 'Auditor menelusuri mundur dari Laba Rugi/Neraca ke GL 1120 (Rp 949 Jt) dan menemukan selisih Tie-In Rp 12 Jt terhadap Sub-Ledger (Rp 937 Jt) serta entitas fiktif Rp 240 Jt.',
    focusHotspotId: 'zone-gl',
  },
  {
    start: 9,
    end: 19,
    title: 'Vouching Tahap 4: Penagihan Maya & Override Kredit Raka',
    flowType: 'vouching',
    description: 'Di meja Sdri. Maya & Sdr. Raka, pengujian 3-way match mengungkap Duplicate Billing INV-8803 (AJP-01), salah harga INV-8804 (AJP-03), dan override kredit CV Karya Mandiri (AJP-08).',
    focusHotspotId: 'zone-journal-billing',
  },
  {
    start: 19,
    end: 29,
    title: 'Tracing Tahap 5: Gudang BL-4403 & Gerbang Cutoff 3 Jan 2024',
    flowType: 'tracing',
    description: 'Tracing maju dari urutan Bill of Lading gudang menemukan BL-4403 belum ditagih (+48 Jt AJP-02), sementara truk BL-4406 melintasi batas tahun 3 Jan 2024 (-72 Jt AJP-05).',
    focusHotspotId: 'zone-warehouse',
  },
  {
    start: 29,
    end: 39,
    title: 'Proof of Cash: Lapping & Penggelapan Kas Rp 55 Jt (Bima)',
    flowType: 'fraud',
    description: 'Rekonsiliasi Prelisting (Rp 205 Jt) vs Bank/CRJ (Rp 150 Jt) membongkar Lapping 6–7 hari serta pencurian kas Rp 55 Jt yang ditutupi WO-012 (AJP-06) dan CM-099 (AJP-07).',
    focusHotspotId: 'zone-cashier',
  },
  {
    start: 39,
    end: 46,
    title: 'Finalisasi Bab 16: 8 AJP (Rp 483,5 Jt) & Konfirmasi Positif',
    flowType: 'bab16',
    description: 'Seluruh 8 AJP dikonsolidasi ke papan audit & neraca seimbang Rp 4.458,5 Jt. Auditor menerbitkan Konfirmasi Positif SA 505 & Management Letter SA 240/265.',
    focusHotspotId: 'zone-bab16',
  },
];

export function formatIDR(value: number, compact = false): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (compact) {
    if (abs >= 1_000_000_000) {
      return `${sign}Rp ${(abs / 1_000_000_000).toLocaleString('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 3,
      })} M`;
    }
    if (abs >= 1_000_000) {
      return `${sign}Rp ${(abs / 1_000_000).toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      })} Jt`;
    }
  }
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}
