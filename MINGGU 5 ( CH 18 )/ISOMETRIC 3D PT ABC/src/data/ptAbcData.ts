import {
  AuditCase,
  CameraPresetId,
  OperationalStageInfo,
  StockOpnameItem,
  ZoneId,
  ZoneInfo,
} from '../types/audit';

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  {
    id: CameraPresetId;
    label: string;
    target: [number, number, number];
    position: [number, number, number];
    zoom: number;
  }
> = {
  overview: {
    id: 'overview',
    label: 'Isometric Penuh',
    target: [0, 0.5, 0],
    position: [26, 26.5, 26],
    zoom: 1.0,
  },
  raw_material: {
    id: 'raw_material',
    label: 'Loading & Bahan Baku',
    target: [-10.5, 0.6, -4.5],
    position: [9.5, 20.6, 15.5],
    zoom: 1.6,
  },
  production_wip: {
    id: 'production_wip',
    label: 'Produksi & Gudang WIP',
    target: [0, 0.6, 1.0],
    position: [20, 20.6, 21],
    zoom: 1.55,
  },
  finishing_dispatch: {
    id: 'finishing_dispatch',
    label: 'Finishing & Pengiriman',
    target: [10.5, 0.6, -0.5],
    position: [30.5, 20.6, 19.5],
    zoom: 1.55,
  },
};

export const OPERATIONAL_STAGES: OperationalStageInfo[] = [
  {
    id: 1,
    title: '1. Penerimaan Bahan (LPB)',
    subtitle: 'Loading Dock → Gudang Bahan Baku',
    documentCode: 'LPB (Laporan Penerimaan Barang)',
    description:
      'Truk pemasok menurunkan kayu solid (jati, mahoni, pinus), plywood/MDF, serta gulungan fabrics & busa. Petugas penerimaan independen memeriksa kuantitas & mutu lalu menerbitkan LPB bernomor urut sebelum disimpan di Gudang Bahan Baku.',
    focusZones: ['loading_dock', 'raw_warehouse'],
  },
  {
    id: 2,
    title: '2. Pengeluaran Bahan (BPPB)',
    subtitle: 'Gudang Bahan Baku → Dept. Pembahanan & Upholstery',
    documentCode: 'BPPB (Bukti Permintaan & Pengeluaran Bahan Baku)',
    description:
      'Staf gudang hanya mengeluarkan kayu, fabrics, busa, lem, paku tembak, dan benang berdasarkan BPPB bernomor urut tercetak yang telah diotorisasi oleh Kepala Produksi.',
    focusZones: ['raw_warehouse', 'dept_cutting'],
  },
  {
    id: 3,
    title: '3. Produksi & Buffer WIP',
    subtitle: 'Pembahanan → Gudang WIP → Upholstery → Finishing',
    documentCode: 'Kartu Job Order & Transfer WIP',
    description:
      'Rangka kayu dari Dept. Pembahanan singgah sementara di Gudang WIP, bergerak ke Dept. Upholstery untuk pelapisan busa & penjahitan kain, lalu diselesaikan, di-pernis, diuji QC, dan dikemas plastik di Dept. Finishing.',
    focusZones: ['dept_cutting', 'wip_warehouse', 'dept_upholstery', 'dept_finishing'],
  },
  {
    id: 4,
    title: '4. Penyimpanan & Pengiriman',
    subtitle: 'Dept. Finishing → Gudang Barang Jadi → Shipping Bay',
    documentCode: 'BTBJ, Surat Jalan & Faktur Penjualan',
    description:
      'Sofa lulus QC masuk ke Gudang Barang Jadi dengan Bukti Transfer Barang Jadi (BTBJ). Pengiriman ke pelanggan domestik & ekspor wajib disertai Surat Jalan dan Faktur Penjualan yang terpisah otorisasinya.',
    focusZones: ['dept_finishing', 'finished_warehouse'],
  },
];

export const ZONES: Record<ZoneId, ZoneInfo> = {
  loading_dock: {
    id: 'loading_dock',
    name: 'Area Loading Dock & Penerimaan',
    shortName: 'Loading Dock',
    category: 'receiving',
    stage: 1,
    accessRestriction: 'Terbatas — Bagian Penerimaan Independen & Keamanan',
    custodianRole: 'Petugas Penerimaan (Receiving Clerk)',
    description:
      'Zona penerimaan barang dari truk pemasok eksternal. Melakukan inspeksi fisik kayu solid, plywood, dan gulungan kain sebelum masuk ke gudang.',
    materialsOrOutput: [
      'Kayu Jati, Mahoni, Pinus (Balok & Papan)',
      'Plywood / MDF Ketebalan 15mm & 18mm',
      'Gulungan Kain Pelapis (Fabrics) & Blok Busa',
    ],
    keyDocuments: ['Purchase Order (PO Salinan Tertutup)', 'Laporan Penerimaan Barang (LPB)'],
    internalControls: [
      'Penghitungan fisik blind-count oleh petugas penerimaan yang terpisah dari bagian pembelian & gudang.',
      'Penerbitan LPB bernomor urut tercetak (prenumbered) untuk setiap kedatangan truk.',
    ],
    cameraTarget: [-13.5, 0.8, -5.5],
    cameraOffset: [8, 15, 16],
  },
  raw_warehouse: {
    id: 'raw_warehouse',
    name: 'Gudang Bahan Baku (Raw Material Warehouse)',
    shortName: 'Gudang Bahan Baku',
    category: 'warehouse',
    stage: 2,
    accessRestriction: 'Terkunci — Hanya Staf Gudang Bahan Baku (Akses Terbatas)',
    custodianRole: 'Kepala Gudang Bahan Baku',
    description:
      'Terbagi dalam dua sub-zona: (1) Rak penyimpanan kayu dengan pengatur kelembapan (dehumidifier) dan (2) Rak tertutup untuk gulungan fabrics, busa, pegas, lem kayu, paku tembak, pernis, dan benang jahit.',
    materialsOrOutput: [
      'Sub-zona A: Kayu Jati, Mahoni, Pinus, Plywood/MDF',
      'Sub-zona B: Fabrics, Busa, Pegas, Lem, Paku Tembak, Pernis, Benang',
    ],
    keyDocuments: ['Laporan Penerimaan Barang (LPB)', 'BPPB Terotorisasi', 'Kartu Gudang (Bin Card)'],
    internalControls: [
      'Pemisahan sub-zona kayu (terkontrol kelembapan 45–55%) dan rak tertutup bahan penolong.',
      'Pengeluaran bahan wajib menggunakan BPPB bernomor urut dengan tanda tangan otorisasi.',
      'Pagar pembatas fisik memisahkan gudang dari lantai produksi.',
    ],
    cameraTarget: [-8.5, 0.8, -4.5],
    cameraOffset: [10, 16, 16],
  },
  dept_cutting: {
    id: 'dept_cutting',
    name: 'Departemen Pembahanan & Rangka',
    shortName: 'Pembahanan & Rangka',
    category: 'production',
    stage: 3,
    accessRestriction: 'Lantai Produksi — Supervisor & Operator Pembahanan',
    custodianRole: 'Supervisor Pembahanan & Rangka',
    description:
      'Melakukan pemotongan kayu sesuai pola desain sofa, penyerutan, pengeringan ulang, hingga perakitan struktur rangka dasar sofa.',
    materialsOrOutput: [
      'Input: Kayu Jati/Mahoni/Pinus & Plywood + Lem + Paku Tembak',
      'Output: Struktur Rangka Dasar Sofa (Job Order & Massal)',
    ],
    keyDocuments: ['BPPB Kayu & Lem', 'Job Order Cost Sheet / Perintah Kerja'],
    internalControls: [
      'Permintaan bahan baku melalui BPPB yang disetujui Kepala Produksi.',
      'Pencatatan jam kerja langsung & pemakaian kayu per batch pesanan.',
    ],
    cameraTarget: [-4.5, 0.8, 3.8],
    cameraOffset: [12, 16, 18],
  },
  wip_warehouse: {
    id: 'wip_warehouse',
    name: 'Gudang Barang Dalam Proses (WIP Warehouse)',
    shortName: 'Gudang WIP',
    category: 'warehouse',
    stage: 3,
    accessRestriction: 'Zona Penyangga Terkontrol — Petugas WIP Independen',
    custodianRole: 'Petugas Buffer WIP',
    description:
      'Area penyangga (buffer zone) di antara departemen produksi untuk menampung rangka kayu setengah jadi dan komponen sofa yang menunggu antrean pelapisan.',
    materialsOrOutput: [
      'Troli Rangka Kayu Sofa Setengah Jadi',
      'Komponen Lengan & Kaki Kayu Terampelas',
    ],
    keyDocuments: ['Kartu Perpindahan WIP (Prenumbered)', 'Laporan Posisi WIP Harian'],
    internalControls: [
      'Pemisahan fungsi penyimpanan WIP dari pencatatan akuntansi biaya (Cost Accounting).',
      'Identifikasi nomor Job Order pada setiap troli rangka agar biaya tidak tertukar.',
    ],
    cameraTarget: [0.5, 0.8, -3.5],
    cameraOffset: [12, 16, 16],
  },
  dept_upholstery: {
    id: 'dept_upholstery',
    name: 'Departemen Pelapisan & Penjahitan',
    shortName: 'Upholstery',
    category: 'production',
    stage: 3,
    accessRestriction: 'Lantai Produksi — Supervisor & Penjahit Upholstery',
    custodianRole: 'Supervisor Upholstery',
    description:
      'Memotong pola kain pelapis (fabrics) dan busa, menjahit sarung sofa, serta memasang pegas, busa, dan pelapis pada rangka kayu dari Gudang WIP.',
    materialsOrOutput: [
      'Input: Rangka Kayu WIP + Gulungan Fabrics + Busa + Pegas + Benang',
      'Output: Unit Sofa Terlapis Kain Siap Finishing',
    ],
    keyDocuments: ['BPPB Kain & Busa', 'Kartu Perpindahan WIP'],
    internalControls: [
      'Verifikasi kesesuaian pola & warna kain dengan spesifikasi Job Order.',
      'Pengendalian sisa potongan kain & busa (scrap control).',
    ],
    cameraTarget: [3.2, 0.8, 3.8],
    cameraOffset: [14, 16, 18],
  },
  dept_finishing: {
    id: 'dept_finishing',
    name: 'Departemen Penyelesaian & Pengepakan',
    shortName: 'Finishing & QC',
    category: 'production',
    stage: 4,
    accessRestriction: 'Lantai Produksi & Zona QC Independen',
    custodianRole: 'Kepala Quality Control & Finishing',
    description:
      'Melakukan pengamplasan bagian kayu terekspos, pengecatan/pernis, pemeriksaan kualitas akhir (Quality Control), serta pengemasan plastik pelindung sebelum ditransfer ke Gudang Barang Jadi.',
    materialsOrOutput: [
      'Input: Sofa Terlapis + Pernis + Plastik Pelindung',
      'Output: Sofa Lulus QC Terbungkus Plastik Pelindung',
    ],
    keyDocuments: ['Laporan Hasil QC', 'Bukti Transfer Barang Jadi (BTBJ)'],
    internalControls: [
      'Inspeksi QC independen wajib dilakukan sebelum BTBJ diterbitkan.',
      'Barang cacat (reject) dipisahkan ke area karantina untuk pengerjaan ulang.',
    ],
    cameraTarget: [9.5, 0.8, 3.5],
    cameraOffset: [16, 16, 18],
  },
  finished_warehouse: {
    id: 'finished_warehouse',
    name: 'Gudang Barang Jadi & Pengiriman',
    shortName: 'Gudang Barang Jadi',
    category: 'shipping',
    stage: 4,
    accessRestriction: 'Terkunci — Pemisahan Gudang Jadi, Penagihan & Pengiriman',
    custodianRole: 'Kepala Gudang Barang Jadi & Staf Pengiriman',
    description:
      'Menyimpan sofa lulus QC yang terbungkus plastik pelindung rapi pada rak palet bertingkat, serta area Shipping Bay untuk pemuatan ke truk pengiriman pelanggan.',
    materialsOrOutput: [
      'Sofa 2-Seater & 3-Seater Terkemas Plastik Pelindung',
      'Kargo Siap Kirim (Domestik & Ekspor)',
    ],
    keyDocuments: ['Bukti Transfer Barang Jadi (BTBJ)', 'Surat Jalan (SJ)', 'Faktur Penjualan'],
    internalControls: [
      'Pemisahan tugas tegas antara penyimpan barang jadi, pembuat faktur (billing), dan petugas pengiriman.',
      'Pengeluaran barang dari gudang hanya berdasarkan Surat Jalan bernomor urut yang cocok dengan Sales Order.',
    ],
    cameraTarget: [11.5, 0.8, -4.5],
    cameraOffset: [20, 17, 17],
  },
};

export const AUDIT_CASES: AuditCase[] = [
  {
    id: 'case-1',
    zoneId: 'loading_dock',
    code: 'AUD-01',
    title: 'Penerimaan Kayu Jati Tanpa Nomor Urut LPB',
    category: 'Dokumen Bernomor Urut',
    assertion: 'Completeness',
    severity: 'Tinggi',
    markerPosition: [-13.2, 2.3, -4.2],
    scenarioSummary:
      'Di Loading Dock, truk pemasok baru menurunkan 40 batang kayu jati dan 12 gulungan kain pelapis. Petugas penerimaan mencatat kedatangan pada nota tulis tangan biasa tanpa nomor urut tercetak.',
    physicalObservation:
      'Tumpukan balok kayu jati telah diturunkan dari truk, namun tidak ditemukan formulir LPB bernomor urut tercetak di meja pos penerimaan.',
    documentEvidence: {
      code: 'LPB-MANUAL',
      title: 'Catatan Penerimaan Sementara (Non-Prenumbered)',
      docNumber: 'TEMP / TANPA NOMOR URUT',
      date: '15 Nov 2026',
      fromDept: 'Pemasok Kayu Nusantara',
      toDept: 'Gudang Bahan Baku',
      authorizedBy: 'Paraf Supir Truk (Belum Diverifikasi Receiving)',
      items: [
        { name: 'Kayu Jati Grade A', qty: '40 Batang (klaim)', condition: 'Belum dihitung fisik' },
        { name: 'Kain Pelapis Linen Beige', qty: '12 Roll', condition: 'Segel utuh' },
      ],
      isValid: false,
      defectNote:
        'Tidak menggunakan LPB bernomor urut tercetak (prenumbered) dan tidak ada verifikasi hitung fisik independen.',
    },
    question:
      'Kelemahan pengendalian internal apakah yang paling kritis ditemukan pada proses penerimaan di Loading Dock ini?',
    options: [
      {
        id: 'opt-a',
        label: 'Risiko penerimaan fiktif/tidak lengkap akibat ketiadaan LPB bernomor urut & blind count',
        isCorrect: true,
        feedback:
          'Tepat! Tanpa LPB bernomor urut tercetak dan penghitungan fisik independen, perusahaan tidak dapat menjamin kelengkapan (completeness) pencatatan utang usaha dan rawan menerima kuantitas kurang dari faktur pemasok.',
      },
      {
        id: 'opt-b',
        label: 'Truk pemasok seharusnya langsung masuk ke Departemen Pembahanan tanpa melalui gudang',
        isCorrect: false,
        feedback:
          'Kurang tepat. Pengiriman bahan baku wajib melalui proses penerimaan dan disimpan di Gudang Bahan Baku untuk menjaga pengendalian fisik persediaan.',
      },
      {
        id: 'opt-c',
        label: 'Pengendalian sudah memadai karena supir truk sudah memberikan paraf di nota',
        isCorrect: false,
        feedback:
          'Salah. Paraf supir pemasok tidak menggantikan verifikasi independen petugas penerimaan PT. ABC maupun dokumen LPB bernomor urut.',
      },
    ],
    recommendation:
      'Wajibkan penerbitan Laporan Penerimaan Barang (LPB) bernomor urut tercetak setelah blind physical count oleh bagian penerimaan independen sebelum barang masuk ke Gudang Bahan Baku.',
  },
  {
    id: 'case-2',
    zoneId: 'raw_warehouse',
    code: 'AUD-02',
    title: 'Pengatur Kelembapan Mati & Kayu Berjamur',
    category: 'Observasi Fisik & Obsolete',
    assertion: 'Valuation & Allocation',
    severity: 'Tinggi',
    markerPosition: [-8.2, 2.3, -6.2],
    scenarioSummary:
      'Saat observasi fisik (stock opname) di sub-zona rak kayu Gudang Bahan Baku, auditor menemukan unit pengatur kelembapan (dehumidifier) dalam kondisi mati sejak 3 minggu lalu.',
    physicalObservation:
      'Sebanyak 18 papan kayu pinus di rak bawah terlihat melengkung dan berjamur (kelembapan ruang 78%, di atas batas 55%), namun tetap tercatat sebagai persediaan baik.',
    documentEvidence: {
      code: 'BIN-RAW-04',
      title: 'Kartu Gudang Kayu Pinus (Bin Card)',
      docNumber: 'KG-BB-0104',
      date: '15 Nov 2026',
      fromDept: 'Gudang Bahan Baku (Sub-zona Kayu)',
      toDept: 'Audit Observasi Fisik',
      authorizedBy: 'Kepala Gudang Bahan Baku',
      items: [
        { name: 'Papan Kayu Pinus 200x20cm', qty: '120 Papan (Tercatat Baik)', condition: '18 Papan Melengkung & Berjamur' },
      ],
      isValid: false,
      defectNote:
        'Barang rusak/usang tercampur dengan stok aktif tanpa pemisahan lokasi maupun penyesuaian nilai realisasi neto (NRV).',
    },
    question:
      'Dampak audit apa yang timbul dari temuan kayu pinus melengkung & berjamur yang masih digabung dalam persediaan baik?',
    options: [
      {
        id: 'opt-a',
        label: 'Nilai persediaan bahan baku berisiko lebih saji (overstated) karena asersi Valuation & Allocation terganggu',
        isCorrect: true,
        feedback:
          'Benar! Persediaan yang rusak akibat kegagalan kontrol kelembapan tidak dapat dipakai untuk produksi rangka standar dan harus dipisahkan serta diturunkan nilainya (write-down/allowance).',
      },
      {
        id: 'opt-b',
        label: 'Tidak ada dampak akuntansi selama total unit di kartu gudang masih 120 papan',
        isCorrect: false,
        feedback:
          'Keliru. Audit tidak hanya menguji keberadaan fisik (existence), tetapi juga kondisi dan penilaian (valuation) persediaan.',
      },
      {
        id: 'opt-c',
        label: 'Masalah hanya terkait Departemen Finishing bukan Gudang Bahan Baku',
        isCorrect: false,
        feedback:
          'Salah. Penyimpanan kayu dengan pengatur kelembapan adalah tanggung jawab pengendalian fisik di Gudang Bahan Baku.',
      },
    ],
    recommendation:
      'Perbaiki unit pengatur kelembapan, lakukan inspeksi rutin sub-zona kayu, pindahkan 18 papan kayu rusak ke area karantina, dan buat jurnal penyesuaian penurunan nilai persediaan.',
  },
  {
    id: 'case-3',
    zoneId: 'dept_cutting',
    code: 'AUD-03',
    title: 'Pengambilan Plywood Tanpa BPPB Terotorisasi',
    category: 'Otorisasi Transaksi',
    assertion: 'Existence & Occurrence',
    severity: 'Tinggi',
    markerPosition: [-5.8, 2.3, 1.5],
    scenarioSummary:
      'Pintu akses antara Gudang Bahan Baku dan Departemen Pembahanan ditemukan tidak terkunci. Operator pemotongan mengambil langsung 25 lembar plywood dan lem kayu tanpa menyerahkan BPPB.',
    physicalObservation:
      'Troli bahan melintas keluar dari zona gudang menuju mesin gergaji tanpa slip Bukti Permintaan dan Pengeluaran Bahan Baku (BPPB).',
    documentEvidence: {
      code: 'BPPB-MISSING',
      title: 'Bukti Permintaan & Pengeluaran Bahan Baku (BPPB)',
      docNumber: 'TIDAK ADA DOKUMEN',
      date: '15 Nov 2026',
      fromDept: 'Gudang Bahan Baku',
      toDept: 'Dept. Pembahanan & Rangka',
      authorizedBy: 'Tidak Ada Otorisasi Kepala Produksi',
      items: [
        { name: 'Plywood 18mm', qty: '25 Lembar (Diambil Langsung)', condition: 'Tanpa Slip BPPB' },
        { name: 'Lem Kayu Industri', qty: '4 Kaleng', condition: 'Tanpa Slip BPPB' },
      ],
      isValid: false,
      defectNote:
        'Akses fisik gudang terbuka dan pengeluaran bahan terjadi tanpa BPPB bernomor urut yang diotorisasi.',
    },
    question:
      'Prosedur pengendalian utama apa yang dilanggar saat operator mengambil bahan baku langsung tanpa BPPB?',
    options: [
      {
        id: 'opt-a',
        label: 'Pelanggaran otorisasi transaksi & pembatasan akses fisik gudang bahan baku',
        isCorrect: true,
        feedback:
          'Tepat sekali! Tanpa BPPB terotorisasi dan akses gudang terbatas, pencurian/pemborosan bahan mudah terjadi dan pembebanan biaya ke Job Order menjadi tidak akurat.',
      },
      {
        id: 'opt-b',
        label: 'Pelanggaran prosedur pengiriman barang jadi kepada pelanggan ekspor',
        isCorrect: false,
        feedback:
          'Tidak tepat. Pengiriman barang jadi menggunakan Surat Jalan di akhir alur, sedangkan kasus ini terjadi antara Gudang Bahan Baku dan Dept. Pembahanan.',
      },
      {
        id: 'opt-c',
        label: 'Hal tersebut diperbolehkan untuk mempercepat waktu siklus produksi sofa',
        isCorrect: false,
        feedback:
          'Salah. Efisiensi produksi tidak boleh mengorbankan otorisasi BPPB dan pengendalian akses gudang.',
      },
    ],
    recommendation:
      'Kunci pintu pembatas Gudang Bahan Baku, batasi akses hanya untuk staf gudang, dan larang pengeluaran material apa pun tanpa BPPB bernomor urut yang ditandatangani Kepala Produksi.',
  },
  {
    id: 'case-4',
    zoneId: 'wip_warehouse',
    code: 'AUD-04',
    title: 'Rangkap Jabatan di Gudang WIP & Akuntansi',
    category: 'Segregation of Duties',
    assertion: 'Rights & Obligations',
    severity: 'Tinggi',
    markerPosition: [0.5, 2.3, -3.2],
    scenarioSummary:
      'Petugas Buffer Gudang WIP memiliki akses langsung ke sistem akuntansi persediaan untuk menginput mutasi WIP sekaligus menyetujui penyesuaian selisih stok rangka setengah jadi.',
    physicalObservation:
      'Terdapat 4 rangka sofa pada troli WIP yang tidak memiliki label Job Order, dan selisihnya langsung dihapuskan sendiri oleh petugas gudang pada sistem.',
    documentEvidence: {
      code: 'WIP-LOG-09',
      title: 'Log Penyesuaian Saldo WIP',
      docNumber: 'ADJ-WIP-0041',
      date: '15 Nov 2026',
      fromDept: 'Gudang WIP',
      toDept: 'Buku Besar Persediaan WIP',
      authorizedBy: 'Petugas WIP (Merangkap Pencatat & Penyetuju)',
      items: [
        { name: 'Rangka Kayu Sofa 3-Seater', qty: '-4 Unit (Write-off)', condition: 'Tanpa Approval Manajer Akuntansi' },
      ],
      isValid: false,
      defectNote:
        'Fungsi penyimpanan fisik (custody), pencatatan akuntansi (record-keeping), dan otorisasi penyesuaian berada pada satu orang.',
    },
    sodMatrix: [
      {
        functionName: 'Penyimpanan Fisik (Custody) Gudang WIP',
        assignedRole: 'Petugas Buffer WIP (Budi)',
        shouldBeSeparatedFrom: 'Pencatatan Akuntansi & Otorisasi Write-off',
        hasConflict: true,
      },
      {
        functionName: 'Pencatatan Akuntansi Biaya (Cost Ledger)',
        assignedRole: 'Petugas Buffer WIP (Budi)',
        shouldBeSeparatedFrom: 'Penyimpanan Fisik WIP',
        hasConflict: true,
      },
      {
        functionName: 'Otorisasi Penyesuaian Selisih Stok',
        assignedRole: 'Petugas Buffer WIP (Budi)',
        shouldBeSeparatedFrom: 'Penyimpanan & Pencatatan',
        hasConflict: true,
      },
    ],
    question:
      'Mengapa rangkap tugas petugas Gudang WIP dalam memegang fisik rangka sekaligus mencatat & menyesuaikan saldo WIP berbahaya secara audit?',
    options: [
      {
        id: 'opt-a',
        label: 'Melanggar Segregation of Duties sehingga petugas dapat menyembunyikan kehilangan/pencurian stok lewat jurnal penyesuaian',
        isCorrect: true,
        feedback:
          'Benar! Pemisahan tugas (Custody vs Record-keeping vs Authorization) adalah pilar pengendalian internal untuk mencegah penyalahgunaan aset sekaligus menutupi jejaknya di pembukuan.',
      },
      {
        id: 'opt-b',
        label: 'Karena petugas gudang WIP tidak memiliki keahlian menjahit kain pelapis sofa',
        isCorrect: false,
        feedback:
          'Tidak relevan. Keahlian menjahit adalah tugas Dept. Upholstery, bukan alasan pengendalian akuntansi.',
      },
      {
        id: 'opt-c',
        label: 'Tidak masalah jika petugas tersebut sudah bekerja lebih dari 5 tahun',
        isCorrect: false,
        feedback:
          'Salah. Pengendalian internal yang baik tidak bergantung pada kepercayaan personal semata, melainkan pada pemisahan tugas struktural.',
      },
    ],
    recommendation:
      'Cabut hak akses input jurnal penyesuaian dan pencatatan buku besar dari petugas Gudang WIP; pisahkan fungsi pencatatan ke Staf Akuntansi Biaya dan wajibkan persetujuan Manajer Keuangan untuk setiap adjustment.',
  },
  {
    id: 'case-5',
    zoneId: 'dept_finishing',
    code: 'AUD-05',
    title: 'Transfer Sofa Tanpa Lolos QC & Dokumen BTBJ',
    category: 'Otorisasi Transaksi',
    assertion: 'Existence & Occurrence',
    severity: 'Sedang',
    markerPosition: [9.0, 2.3, 3.2],
    scenarioSummary:
      'Pada akhir shift di Departemen Finishing & Pengepakan, 5 unit sofa pesanan ekspor langsung didorong ke Gudang Barang Jadi tanpa stiker lulus QC, tanpa plastik pelindung, dan tanpa menerbitkan BTBJ.',
    physicalObservation:
      'Tiga unit sofa terlihat masih memiliki pernis basah pada kaki kayu dan jahitan sudut yang lepas, namun sudah masuk antrean pencatatan barang jadi.',
    documentEvidence: {
      code: 'BTBJ-SKIP',
      title: 'Bukti Transfer Barang Jadi (BTBJ)',
      docNumber: 'BELUM DITERBITKAN',
      date: '15 Nov 2026',
      fromDept: 'Dept. Finishing & Packaging',
      toDept: 'Gudang Barang Jadi',
      authorizedBy: 'Kosong (Tidak Ada Stempel QC)',
      items: [
        { name: 'Sofa Chesterfield Jati 2-Seater', qty: '5 Unit', condition: '3 Unit Cacat Pernis & Jahitan / Belum Bungkus Plastik' },
      ],
      isValid: false,
      defectNote:
        'Tidak ada verifikasi Quality Control maupun Bukti Transfer Barang Jadi (BTBJ) bernomor urut saat perpindahan ke Gudang Barang Jadi.',
    },
    question:
      'Dokumen dan pengendalian apakah yang wajib ada sebelum sofa dari Dept. Finishing boleh diterima masuk ke Gudang Barang Jadi?',
    options: [
      {
        id: 'opt-a',
        label: 'Persetujuan Quality Control independen, pengemasan lengkap, dan Bukti Transfer Barang Jadi (BTBJ) bernomor urut',
        isCorrect: true,
        feedback:
          'Tepat! Kepala Gudang Barang Jadi wajib menolak penerimaan barang yang belum lulus QC dan tidak disertai BTBJ bernomor urut sebagai dasar transfer biaya WIP ke Finished Goods.',
      },
      {
        id: 'opt-b',
        label: 'Laporan Penerimaan Barang (LPB) dari pemasok kayu',
        isCorrect: false,
        feedback:
          'Keliru. LPB digunakan untuk penerimaan bahan baku dari pemasok di Loading Dock, bukan transfer barang jadi produksi.',
      },
      {
        id: 'opt-c',
        label: 'Faktur Pembelian bahan penolong pernis dan benang jahit',
        isCorrect: false,
        feedback:
          'Tidak tepat. Transfer produksi selesai ke gudang barang jadi dikendalikan melalui inspeksi QC dan BTBJ.',
      },
    ],
    recommendation:
      'Terapkan gerbang penerimaan di Gudang Barang Jadi: tolak barang tanpa kemasan plastik pelindung, stempel lulus QC, dan BTBJ bernomor urut tercetak.',
  },
  {
    id: 'case-6',
    zoneId: 'finished_warehouse',
    code: 'AUD-06',
    title: 'Rangkap Pengiriman-Faktur & Stok Sofa Usang',
    category: 'Segregation of Duties',
    assertion: 'Valuation & Allocation',
    severity: 'Tinggi',
    markerPosition: [12.5, 2.3, -4.8],
    scenarioSummary:
      'Di Gudang Barang Jadi & Shipping Bay, staf pengiriman juga memegang kewenangan menerbitkan Faktur Penjualan sekaligus melepas barang tanpa verifikasi Surat Jalan independen. Selain itu, terdapat 3 sofa model lama berdebu sejak 2024 di pojok rak.',
    physicalObservation:
      'Tiga unit sofa di rak belakang tampak robek plastik pelindungnya, berdebu tebal, dan warna kain memudar. Sementara di truk pengiriman, muatan naik tanpa pencocokan Surat Jalan terhadap Sales Order.',
    documentEvidence: {
      code: 'SJ-INV-MIX',
      title: 'Surat Jalan & Faktur Penjualan',
      docNumber: 'SJ-1044 (Ditandatangani Sendiri oleh Staf Gudang)',
      date: '15 Nov 2026',
      fromDept: 'Gudang Barang Jadi & Shipping',
      toDept: 'Pelanggan Ekspor / Domestik',
      authorizedBy: 'Staf Gudang (Merangkap Penagihan & Pengiriman)',
      items: [
        { name: 'Sofa L-Shape Modula', qty: '6 Unit', condition: 'Dimuat ke Truk Tanpa Verifikasi Billing Independen' },
        { name: 'Sofa Klasik 2024 (Rak Pojok)', qty: '3 Unit', condition: 'Usang/Rusak Plastik & Kain Pudar (Masih Dicatat Penuh)' },
      ],
      isValid: false,
      defectNote:
        'Tidak ada pemisahan tugas Gudang vs Penagihan vs Pengiriman, serta belum ada identifikasi barang usang (obsolete inventory).',
    },
    sodMatrix: [
      {
        functionName: 'Penyimpanan Gudang Barang Jadi',
        assignedRole: 'Staf Gudang Jadi (Rina)',
        shouldBeSeparatedFrom: 'Pengiriman & Penagihan',
        hasConflict: true,
      },
      {
        functionName: 'Penerbitan Faktur Penjualan (Billing)',
        assignedRole: 'Staf Gudang Jadi (Rina)',
        shouldBeSeparatedFrom: 'Gudang & Pengiriman',
        hasConflict: true,
      },
      {
        functionName: 'Verifikasi Pengeluaran di Shipping Bay',
        assignedRole: 'Staf Gudang Jadi (Rina)',
        shouldBeSeparatedFrom: 'Gudang & Billing',
        hasConflict: true,
      },
    ],
    question:
      'Tindakan audit komprehensif apa yang harus direkomendasikan atas temuan di Gudang Barang Jadi & Shipping Bay ini?',
    options: [
      {
        id: 'opt-a',
        label: 'Pisahkan fungsi Gudang, Penagihan (Faktur), dan Pengiriman (Surat Jalan) serta reklasifikasi & turunkan nilai 3 sofa usang',
        isCorrect: true,
        feedback:
          'Sempurna! Pemisahan tiga fungsi mencegah pengiriman tanpa penagihan (unbilled shipment) maupun pengiriman fiktif, dan 3 sofa usang harus diturunkan nilainya sesuai standar akuntansi persediaan.',
      },
      {
        id: 'opt-b',
        label: 'Kirimkan saja 3 sofa usang ke pelanggan tanpa Surat Jalan agar gudang menjadi rapi',
        isCorrect: false,
        feedback:
          'Sangat keliru dan melanggar etika serta pengendalian internal penjualan.',
      },
      {
        id: 'opt-c',
        label: 'Gabungkan seluruh dokumen LPB, BPPB, dan Faktur Penjualan ke satu staf agar lebih hemat waktu',
        isCorrect: false,
        feedback:
          'Salah besar. Menggabungkan otorisasi lintas siklus menghancurkan Segregation of Duties.',
      },
    ],
    recommendation:
      'Pisahkan departemen Penagihan (penerbit Faktur Penjualan) dari Gudang Barang Jadi & Pengiriman; wajibkan pemeriksaan Surat Jalan bernomor urut oleh petugas gerbang; dan lakukan write-down atas 3 sofa usang.',
  },
];

export const STOCK_OPNAME_ITEMS: StockOpnameItem[] = [
  {
    id: 'so-1',
    warehouse: 'Gudang Bahan Baku',
    zoneId: 'raw_warehouse',
    sku: 'BB-JATI-01',
    itemName: 'Balok Kayu Jati Solid (Grade A)',
    unit: 'Batang',
    bookQty: 140,
    physicalGoodQty: 140,
    physicalDamagedQty: 0,
    unitCostIdr: 850000,
    observationNote: 'Rak atas terkontrol kelembapan 48%. Fisik sesuai Kartu Gudang.',
    hasDiscrepancy: false,
  },
  {
    id: 'so-2',
    warehouse: 'Gudang Bahan Baku',
    zoneId: 'raw_warehouse',
    sku: 'BB-PINUS-03',
    itemName: 'Papan Kayu Pinus (200x20cm)',
    unit: 'Papan',
    bookQty: 120,
    physicalGoodQty: 102,
    physicalDamagedQty: 18,
    unitCostIdr: 185000,
    observationNote: 'Dehumidifier mati: 18 papan di rak bawah melengkung & berjamur (rusak).',
    hasDiscrepancy: true,
  },
  {
    id: 'so-3',
    warehouse: 'Gudang Bahan Baku',
    zoneId: 'raw_warehouse',
    sku: 'BP-FAB-07',
    itemName: 'Gulungan Kain Pelapis (Linen & Velvet)',
    unit: 'Roll',
    bookQty: 48,
    physicalGoodQty: 48,
    physicalDamagedQty: 0,
    unitCostIdr: 1250000,
    observationNote: 'Tersimpan rapi di rak tertutup, segel plastik lengkap.',
    hasDiscrepancy: false,
  },
  {
    id: 'so-4',
    warehouse: 'Gudang WIP',
    zoneId: 'wip_warehouse',
    sku: 'WIP-FRM-3S',
    itemName: 'Rangka Kayu Sofa 3-Seater (Setengah Jadi)',
    unit: 'Unit',
    bookQty: 22,
    physicalGoodQty: 18,
    physicalDamagedQty: 0,
    unitCostIdr: 1650000,
    observationNote: 'Selisih kurang 4 unit fisik (terdapat adjustment tanpa otorisasi di log WIP).',
    hasDiscrepancy: true,
  },
  {
    id: 'so-5',
    warehouse: 'Gudang Barang Jadi',
    zoneId: 'finished_warehouse',
    sku: 'FG-SOFA-MOD',
    itemName: 'Sofa L-Shape Modula (Terkemas Plastik)',
    unit: 'Unit',
    bookQty: 24,
    physicalGoodQty: 24,
    physicalDamagedQty: 0,
    unitCostIdr: 5400000,
    observationNote: 'Lulus QC, terkemas plastik pelindung rapi di rak palet A1–A3.',
    hasDiscrepancy: false,
  },
  {
    id: 'so-6',
    warehouse: 'Gudang Barang Jadi',
    zoneId: 'finished_warehouse',
    sku: 'FG-SOFA-2024',
    itemName: 'Sofa Klasik Model 2024 (Slow Moving)',
    unit: 'Unit',
    bookQty: 12,
    physicalGoodQty: 9,
    physicalDamagedQty: 3,
    unitCostIdr: 4200000,
    observationNote: '3 unit di sudut rak berdebu, plastik pelindung sobek & kain memudar (obsolete).',
    hasDiscrepancy: true,
  },
];
