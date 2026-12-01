import React from 'react';
import {
  ArrowUpFromLine,
  Package,
  Zap,
  Wrench,
  Truck,
  MapPin,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/hlcData';

interface ServicesBentoProps {
  onQuickQuote: (serviceName: string) => void;
}

export const ServicesBento: React.FC<ServicesBentoProps> = ({ onQuickQuote }) => {
  return (
    <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B] text-xs font-mono uppercase tracking-widest mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          Năng Lực & Dịch Vụ Cốt Lõi
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Hệ Sinh Thái Thiết Bị Công Nghiệp HLC
        </h2>
        <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
          Thành lập từ {COMPANY_INFO.foundedYear} (MST: <span className="font-mono text-slate-300">{COMPANY_INFO.taxId}</span>),{' '}
          {COMPANY_INFO.legalName} cung cấp giải pháp thiết bị nâng hạ, nguồn điện dự phòng và cơ điện M&E toàn diện tại Miền Trung.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
        {/* Card 1: Xe nâng người (Large Span 4) */}
        <div className="md:col-span-4 glass-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-64 h-64 bg-[#0066FF]/10 rounded-full blur-3xl group-hover:bg-[#0066FF]/20 transition" />
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#0066FF]/20 border border-[#0EA5E9]/35 flex items-center justify-center text-[#0EA5E9]">
                <ArrowUpFromLine className="w-6 h-6" />
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[#0EA5E9]">
                8M – 45M WORKING HEIGHT
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              Cho Thuê Xe Nâng Người (AWP)
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed max-w-xl mb-5">
              Đầy đủ chủng loại Genie, JLG, Haulotte nhập khẩu chính hãng: Xe cắt kéo điện (8m–16m), Boom Lift gấp khúc Z-Boom (16m–24m) và Boom Lift cần thẳng S-Boom (26m–45m). Giấy kiểm định an toàn đầy đủ.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
            <div className="flex gap-2 flex-wrap">
              {['Scissor Lift', 'Z-Boom', 'S-Boom 4WD'].map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#060D1A] border border-slate-800 text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onQuickQuote('Thuê Xe Nâng Người (Scissor / Boom Lift)')}
              className="text-xs font-bold text-[#0EA5E9] hover:text-white transition cursor-pointer"
            >
              Đặt thuê ngay →
            </button>
          </div>
        </div>

        {/* Card 2: Xe nâng hàng (Span 2) */}
        <div className="md:col-span-2 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 flex items-center justify-center text-[#F59E0B] mb-5">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Cho Thuê Xe Nâng Hàng</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Xe nâng dầu & xe nâng điện tải trọng 2.5 tấn – 15 tấn phục vụ bốc xếp container, lắp đặt dây chuyền máy móc nhà xưởng KCN.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">2.5T – 15T</span>
            <button
              type="button"
              onClick={() => onQuickQuote('Thuê Xe Nâng Hàng (2.5T - 15T)')}
              className="text-xs font-bold text-[#F59E0B] hover:text-white transition cursor-pointer"
            >
              Báo giá →
            </button>
          </div>
        </div>

        {/* Card 3: Máy phát điện (Span 2) */}
        <div className="md:col-span-2 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/35 flex items-center justify-center text-[#EF4444] mb-5">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Cho Thuê Máy Phát Điện</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Máy phát điện công nghiệp 3 pha cách âm (50kVA – 1000kVA) cấp nguồn ổn định cho công trường, nhà máy và sự kiện lớn.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">50kVA – 1000kVA</span>
            <button
              type="button"
              onClick={() => onQuickQuote('Thuê Máy Phát Điện Công Nghiệp')}
              className="text-xs font-bold text-[#EF4444] hover:text-white transition cursor-pointer"
            >
              Báo giá →
            </button>
          </div>
        </div>

        {/* Card 4: Thi công & Bảo trì Cơ Điện (M&E) (Span 2) */}
        <div className="md:col-span-2 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 mb-5">
              <Wrench className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Thi Công & Bảo Trì M&E</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Đội ngũ kỹ sư điện cơ thực chiến: lắp đặt hệ thống điện công nghiệp, PCCC, thông gió, chiếu sáng nhà xưởng & bảo trì định kỳ.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">KỸ THUẬT HLC</span>
            <button
              type="button"
              onClick={() => onQuickQuote('Thi công & Bảo trì Cơ Điện (M&E)')}
              className="text-xs font-bold text-emerald-400 hover:text-white transition cursor-pointer"
            >
              Khảo sát →
            </button>
          </div>
        </div>

        {/* Card 5: Giao xe hỏa tốc từ Kho Hòa Nhơn (Span 2) */}
        <div className="md:col-span-2 glass-panel rounded-2xl p-6 flex flex-col justify-between border-[#0EA5E9]/40">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#0EA5E9]/20 border border-[#0EA5E9]/40 flex items-center justify-center text-[#0EA5E9]">
                <Truck className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                <Clock className="w-3 h-3" />
                HỎA TỐC 24/7
              </span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              Điều Xe Từ Kho Hòa Nhơn (QL14B)
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed mb-4">
              {COMPANY_INFO.warehouse}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/80">
            {COMPANY_INFO.regions.map((region) => (
              <span
                key={region}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#0066FF]/20 border border-[#0066FF]/40 text-sky-200"
              >
                <MapPin className="w-2.5 h-2.5 text-[#F59E0B]" />
                {region}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Industrial Parks Strip */}
      <div className="mt-6 glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-xs font-mono uppercase tracking-wider text-slate-400 shrink-0">
          Phủ sóng KCN trọng điểm:
        </div>
        <div className="flex flex-wrap gap-2">
          {COMPANY_INFO.industrialParks.map((kcn) => (
            <span
              key={kcn}
              className="text-xs px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-slate-300"
            >
              {kcn}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
