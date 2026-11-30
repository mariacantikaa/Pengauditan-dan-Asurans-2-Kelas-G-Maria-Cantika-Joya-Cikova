import React, { useState } from 'react';
import { CheckCircle2, ClipboardList, Eye, X } from 'lucide-react';
import { STOCK_OPNAME_ITEMS } from '../data/ptAbcData';
import { ZoneId } from '../types/audit';

interface StockOpnameModalProps {
  verifiedItemIds: string[];
  onVerifyItem: (itemId: string) => void;
  onFocusZone: (zoneId: ZoneId) => void;
  onClose: () => void;
}

export const StockOpnameModal: React.FC<StockOpnameModalProps> = ({
  verifiedItemIds,
  onVerifyItem,
  onFocusZone,
  onClose,
}) => {
  const [inputs, setInputs] = useState<Record<string, { good: string; damaged: string }>>(() => {
    const init: Record<string, { good: string; damaged: string }> = {};
    STOCK_OPNAME_ITEMS.forEach((item) => {
      init[item.id] = { good: String(item.bookQty), damaged: '0' };
    });
    return init;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatIdr = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

  const handleCheck = (itemId: string) => {
    const item = STOCK_OPNAME_ITEMS.find((i) => i.id === itemId)!;
    const entry = inputs[itemId];
    const goodVal = Number(entry.good);
    const dmgVal = Number(entry.damaged);

    if (goodVal === item.physicalGoodQty && dmgVal === item.physicalDamagedQty) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
      onVerifyItem(itemId);
    } else {
      setErrors((prev) => ({
        ...prev,
        [itemId]: `Hasil observasi fisik 3D tidak cocok. Petunjuk: ${item.observationNote}`,
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/55 pointer-events-auto">
      <div className="w-full max-w-4xl max-h-[86vh] bg-white border border-slate-300 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold">
                Berita Acara Stock Opname (Observasi Fisik 3 Gudang)
              </h2>
              <p className="text-xs text-slate-300">
                Cocokkan saldo Kartu Persediaan dengan kondisi fisik baik & rusak/usang di Gudang Bahan Baku, WIP, dan Barang Jadi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto audit-scroll space-y-4">
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-2.5 px-3 font-semibold">Gudang & Item Persediaan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Saldo Buku</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Fisik Baik</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Rusak / Usang</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Nilai Selisih</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {STOCK_OPNAME_ITEMS.map((item) => {
                  const isVerified = verifiedItemIds.includes(item.id);
                  const entry = inputs[item.id];
                  const varianceUnits = item.physicalGoodQty - item.bookQty;
                  const varianceValue = varianceUnits * item.unitCostIdr;

                  return (
                    <React.Fragment key={item.id}>
                      <tr className={isVerified ? 'bg-emerald-50/50' : 'bg-white'}>
                        <td className="py-3 px-3">
                          <div className="text-[11px] font-mono-code text-slate-500">
                            {item.warehouse} · {item.sku}
                          </div>
                          <div className="font-semibold text-slate-900 mt-0.5">{item.itemName}</div>
                          <div className="text-[11px] text-slate-600 mt-0.5">{item.observationNote}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono-code font-semibold text-slate-800">
                          {item.bookQty} {item.unit}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min={0}
                            disabled={isVerified}
                            value={entry.good}
                            onChange={(e) =>
                              setInputs((prev) => ({
                                ...prev,
                                [item.id]: { ...prev[item.id], good: e.target.value },
                              }))
                            }
                            className="w-16 px-2 py-1 text-center font-mono-code border border-slate-300 rounded bg-white disabled:bg-slate-100"
                          />
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min={0}
                            disabled={isVerified}
                            value={entry.damaged}
                            onChange={(e) =>
                              setInputs((prev) => ({
                                ...prev,
                                [item.id]: { ...prev[item.id], damaged: e.target.value },
                              }))
                            }
                            className="w-16 px-2 py-1 text-center font-mono-code border border-slate-300 rounded bg-white disabled:bg-slate-100"
                          />
                        </td>
                        <td className="py-3 px-3 text-right font-mono-code">
                          {isVerified ? (
                            <span
                              className={
                                varianceValue < 0 ? 'text-red-700 font-semibold' : 'text-emerald-700 font-semibold'
                              }
                            >
                              {varianceValue === 0 ? 'Rp0' : formatIdr(varianceValue)}
                            </span>
                          ) : (
                            <span className="text-slate-400">Belum Verifikasi</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onFocusZone(item.zoneId);
                                onClose();
                              }}
                              className="p-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer"
                              title="Lihat lokasi di 3D"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {isVerified ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold px-2 py-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Cocok</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleCheck(item.id)}
                                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                              >
                                Verifikasi
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {errors[item.id] && (
                        <tr className="bg-red-50">
                          <td colSpan={6} className="px-3 py-2 text-xs text-red-700 font-medium">
                            {errors[item.id]}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
