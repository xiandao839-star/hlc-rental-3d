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
    <section id="services" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B] text-xs font-mono uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          Năng Lực Thiết Bị & Thi Công
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Thiết Bị Cho Thuê & Cơ Điện Công Nghiệp
        </h2>
        <p className="text-slate-300 mt-2 max-w-3xl text-sm sm:text-base">
          Thành lập từ {COMPANY_INFO.foundedYear} (MST: <span className="font-mono text-white">{COMPANY_INFO.taxId}</span>) —{' '}
          {COMPANY_INFO.legalName} cam kết 100% thiết bị đầy đủ giấy kiểm định an toàn còn hạn, bảo hiểm thiết bị và đội kỹ thuật cơ động trực xử lý sự cố 24/7.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
        {/* Card 1: Xe nâng người (Span 4) */}
        <div className="md:col-span-4 glass-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#0066FF]/20 border border-[#0EA5E9]/35 flex items-center justify-center text-[#0EA5E9]">
                <ArrowUpFromLine className="w-6 h-6" />
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-md bg-[#070D17] border border-slate-700 text-[#0EA5E9]">
                8M – 45M WORKING HEIGHT
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              Cho Thuê Xe Nâng Người (Genie / JLG / Haulotte)
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed max-w-2xl mb-5">
              Sẵn kho đầy đủ xe cắt kéo điện (8m–16m), Boom Lift gấp khúc Z-Boom (16m–24m) và Boom Lift cần thẳng S-Boom 4WD (26m–45m). Đáp ứng tiêu chuẩn khắt khe về an toàn tại nhà máy lọc dầu, cảng biển và khu công nghiệp.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
            <div className="flex gap-2 flex-wrap">
              {['Scissor Lift', 'Z-Boom', 'S-Boom 4WD', 'Kiểm định đầy đủ'].map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#070D17] border border-slate-800 text-slate-300"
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
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              Xe nâng dầu & xe nâng điện tải trọng 2.5 tấn – 15 tấn phục vụ rút ruột container, cẩu lắp dây chuyền máy móc tại nhà xưởng.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">2.5 TẤN – 15 TẤN</span>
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
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              Máy phát điện công nghiệp 3 pha vỏ cách âm (50kVA – 1000kVA) cấp nguồn ổn định cho công trình thi công và nhà máy sản xuất.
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
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              Thi công lắp đặt hệ thống cơ điện (M&E), trạm biến áp, PCCC và chiếu sáng nhà xưởng công nghiệp.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">ĐỘI KỸ THUẬT HLC</span>
            <button
              type="button"
              onClick={() => onQuickQuote('Thi công lắp đặt hệ thống cơ điện (M&E), trạm biến áp, PCCC')}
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
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-md">
                <Clock className="w-3 h-3" />
                GIAO TRONG 2 GIỜ
              </span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              Kho Hòa Nhơn (QL14B)
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed mb-4">
              Xe có sẵn tại kho Hòa Nhơn (Hòa Vang, Đà Nẵng) – Giao tận chân công trình Đà Nẵng, Huế, Quảng Nam, Quảng Ngãi trong 2 giờ.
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
          Giao xe trực tiếp tại các KCN:
        </div>
        <div className="flex flex-wrap gap-2">
          {COMPANY_INFO.industrialParks.map((kcn) => (
            <span
              key={kcn}
              className="text-xs px-3 py-1 rounded-md bg-[#070D17] border border-slate-800 text-slate-300"
            >
              {kcn}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
