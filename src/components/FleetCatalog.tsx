import React, { useState } from 'react';
import {
  PhoneCall,
  FileText,
  CheckCircle2,
  KeyRound,
  ShoppingCart,
  Box,
} from 'lucide-react';
import {
  COMPANY_INFO,
  FLEET_CATALOG,
  type CatalogMode,
  type FleetCatalogItem,
  type MachineType,
} from '../data/hlcData';

interface FleetCatalogProps {
  onRequestQuote: (subject: string) => void;
  onPreview3D: (machineType: MachineType) => void;
}

type CategoryFilter = 'all' | FleetCatalogItem['category'];

export const FleetCatalog: React.FC<FleetCatalogProps> = ({
  onRequestQuote,
  onPreview3D,
}) => {
  const [mode, setMode] = useState<CatalogMode>('rental');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filteredItems =
    category === 'all'
      ? FLEET_CATALOG
      : FLEET_CATALOG.filter((item) => item.category === category);

  const categories: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'Tất cả thiết bị' },
    { id: 'scissor', label: 'Cắt kéo (8m–16m)' },
    { id: 'z-boom', label: 'Z-Boom (16m–24m)' },
    { id: 's-boom', label: 'S-Boom (26m–45m)' },
    { id: 'forklift', label: 'Xe nâng hàng' },
    { id: 'generator', label: 'Máy phát điện' },
  ];

  return (
    <section
      id="fleet-catalog"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto"
    >
      {/* Header & Rental / Sales Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0066FF]/15 border border-[#0EA5E9]/35 text-[#0EA5E9] text-xs font-mono uppercase tracking-wider mb-3">
            Danh Mục Thiết Bị HLC · Kho Hòa Nhơn
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Cho Thuê &amp; Mua Bán Xe Nâng Nhập Khẩu
          </h2>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            100% thiết bị có sẵn tại kho Hòa Nhơn (Hòa Vang, Đà Nẵng), đầy đủ giấy kiểm định an toàn còn hạn, bảo hiểm thiết bị và hồ sơ CO/CQ.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#0B1220] border border-slate-700/80 shrink-0">
          <button
            type="button"
            onClick={() => setMode('rental')}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              mode === 'rental'
                ? 'bg-[#0066FF] text-white shadow-[0_0_18px_rgba(0,102,255,0.45)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>DỊCH VỤ CHO THUÊ XE</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('sales')}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              mode === 'sales'
                ? 'bg-[#F59E0B] text-[#070D17] shadow-[0_0_18px_rgba(245,158,11,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>MUA BÁN XE NHẬP KHẨU</span>
          </button>
        </div>
      </div>

      {/* Mode Info Banner */}
      <div className="mb-6 rounded-2xl bg-[#0B1220] border border-[#0EA5E9]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 text-sm text-slate-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          {mode === 'rental' ? (
            <span>
              <strong className="text-white">Cho thuê linh hoạt theo ca, theo tuần, theo tháng</strong> — Giao tận chân công trình Đà Nẵng, Huế, Quảng Nam, Quảng Ngãi trong 2 giờ.
            </span>
          ) : (
            <span>
              <strong className="text-white">Mua bán xe mới 100% &amp; xe bãi nhập khẩu Mỹ / Châu Âu / Nhật đã kiểm định</strong> — Bảo hành kỹ thuật trực tiếp bởi đội cơ điện HLC.
            </span>
          )}
        </div>
        <a
          href={`tel:${COMPANY_INFO.hotline1Raw}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF]/20 hover:bg-[#0066FF]/35 border border-[#0EA5E9]/45 text-[#0EA5E9] font-mono text-xs font-bold shrink-0 transition"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          Hotline: {COMPANY_INFO.hotline1}
        </a>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              category === c.id
                ? 'bg-[#0EA5E9]/20 border-[#0EA5E9] text-white'
                : 'bg-[#0B1220] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Equipment Spec Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map((item) => {
          const actionLabel =
            mode === 'rental'
              ? `Báo giá thuê ${item.model}`
              : `Báo giá mua ${item.model}`;

          return (
            <div
              key={item.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between min-w-0"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#0066FF]/15 border border-[#0EA5E9]/35 text-[#0EA5E9]">
                    {item.typeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {item.status}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-white leading-snug mb-1">
                  {item.model}
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Xuất xứ: <span className="text-slate-200 font-medium">{item.brand}</span>
                </p>

                {/* Technical Specs Table */}
                <div className="rounded-xl bg-[#070D17] border border-slate-800/90 divide-y divide-slate-800/80 text-xs mb-4">
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-slate-400">Chiều cao làm việc</span>
                    <span className="font-mono font-bold text-white text-right">
                      {item.workingHeight}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-slate-400">Tầm vươn / Sàn</span>
                    <span className="font-mono font-semibold text-slate-200 text-right">
                      {item.horizontalReach}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-slate-400">Tải trọng / Công suất</span>
                    <span className="font-mono font-bold text-[#F59E0B] text-right">
                      {item.capacity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-slate-400">Động cơ</span>
                    <span className="font-medium text-slate-200 text-right">
                      {item.engine}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-slate-400">
                      {mode === 'rental' ? 'Hình thức thuê' : 'Tình trạng bán'}
                    </span>
                    <span className="font-semibold text-[#0EA5E9] text-right">
                      {mode === 'rental' ? item.rentalTerms : item.salesCondition}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onRequestQuote(actionLabel)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span>Yêu cầu báo giá</span>
                  </button>
                  <a
                    href={`tel:${COMPANY_INFO.hotline1Raw}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/45 text-[#F59E0B] text-xs font-bold font-mono transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                    <span>0984 437 839</span>
                  </a>
                </div>

                {item.previewMachine && (
                  <button
                    type="button"
                    onClick={() => onPreview3D(item.previewMachine!)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5 text-[#0EA5E9]" />
                    Xem &amp; điều khiển mô hình 3D dòng xe này
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
