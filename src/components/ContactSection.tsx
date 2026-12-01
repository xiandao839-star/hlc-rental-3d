import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  MessageSquare,
  Mail,
  MapPin,
  Warehouse,
  Send,
  CheckCircle2,
  Globe,
  Building,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/hlcData';
import { HlcLogo } from './HlcLogo';

interface ContactSectionProps {
  preselectedSubject?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ preselectedSubject = '' }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Đà Nẵng');
  const [requirement, setRequirement] = useState(preselectedSubject);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedSubject) {
      setRequirement(preselectedSubject);
      setSubmitted(false);
    }
  }, [preselectedSubject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  return (
    <footer id="contact" className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
        {/* Left: Direct Hotline & Company Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/15 border border-[#0EA5E9]/35 text-[#0EA5E9] text-xs font-mono uppercase tracking-widest mb-3">
              <PhoneCall className="w-3.5 h-3.5" />
              Hỗ Trợ Kỹ Thuật & Báo Giá 24/7
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Liên Hệ & Đặt Lịch Khảo Sát
            </h2>
            <p className="text-slate-400 mt-2 text-sm sm:text-base">
              Kết nối trực tiếp Giám đốc <strong className="text-white">{COMPANY_INFO.director}</strong> để nhận tư vấn chọn xe chuẩn cao độ và báo giá ưu đãi từ Kho Hòa Nhơn.
            </p>
          </div>

          {/* Direct Call & Zalo Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href={`tel:${COMPANY_INFO.hotline1Raw}`}
              className="glass-panel rounded-2xl p-4 flex items-center gap-4 hover:border-[#F59E0B]/60 transition group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/20 border border-[#F59E0B]/40 flex items-center justify-center text-[#F59E0B] group-hover:scale-105 transition">
                <PhoneCall className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-slate-400 uppercase">
                  Gọi ngay ({COMPANY_INFO.director})
                </div>
                <div className="text-lg font-extrabold font-mono text-white">
                  {COMPANY_INFO.hotline1}
                </div>
              </div>
            </a>

            <a
              href={`https://zalo.me/${COMPANY_INFO.hotline1Raw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel rounded-2xl p-4 flex items-center gap-4 hover:border-[#0EA5E9]/70 transition group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#0066FF]/25 border border-[#0EA5E9]/50 flex items-center justify-center text-[#0EA5E9] group-hover:scale-105 transition">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-slate-400 uppercase">
                  Chat Zalo 24/7
                </div>
                <div className="text-lg font-extrabold font-mono text-[#0EA5E9]">
                  Zalo {COMPANY_INFO.hotline1}
                </div>
              </div>
            </a>
          </div>

          {/* Detailed Addresses */}
          <div className="glass-card rounded-2xl p-5 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Building className="w-5 h-5 text-[#0EA5E9] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-white">{COMPANY_INFO.legalName}</div>
                <div className="text-xs font-mono text-slate-400 mt-0.5">
                  MST: {COMPANY_INFO.taxId} · Thành lập từ {COMPANY_INFO.foundedYear} · Đại diện: {COMPANY_INFO.director}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-200">Trụ sở chính: </span>
                <span className="text-slate-400">{COMPANY_INFO.headquarters}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Warehouse className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-200">Kho thiết bị: </span>
                <span className="text-slate-400">{COMPANY_INFO.warehouse}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
              <a
                href={`tel:${COMPANY_INFO.hotline2Raw}`}
                className="inline-flex items-center gap-1.5 hover:text-[#0EA5E9] transition font-mono"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#0EA5E9]" />
                {COMPANY_INFO.hotline2}
              </a>
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#0EA5E9] transition font-mono"
              >
                <Mail className="w-3.5 h-3.5 text-[#0EA5E9]" />
                {COMPANY_INFO.email}
              </a>
              <a
                href={`https://${COMPANY_INFO.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#0EA5E9] transition font-mono"
              >
                <Globe className="w-3.5 h-3.5 text-[#0EA5E9]" />
                {COMPANY_INFO.website}
              </a>
            </div>
          </div>
        </div>

        {/* Right: Quick Quote & Site Survey Form */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8">
          <h3 className="text-xl font-bold text-white mb-1">Nhận Báo Giá & Đặt Lịch Khảo Sát</h3>
          <p className="text-xs text-slate-400 mb-6">
            Phản hồi trong vòng 15 phút · Giao xe hỏa tốc Đà Nẵng, Huế, Quảng Nam, Quảng Ngãi.
          </p>

          {submitted ? (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <div className="text-lg font-bold text-white">
                Đã ghi nhận yêu cầu của {name}!
              </div>
              <p className="text-sm text-slate-300">
                Bộ phận điều phối HLC RENTAL sẽ liên hệ số <span className="font-mono text-white font-semibold">{phone}</span> trong ít phút. Hoặc anh/chị có thể nhắn Zalo trực tiếp ngay bên dưới:
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={`https://zalo.me/${COMPANY_INFO.hotline1Raw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0066FF] text-white text-sm font-bold"
                >
                  <MessageSquare className="w-4 h-4" />
                  Mở Zalo Mr. Lê Văn Hải
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold hover:text-white cursor-pointer"
                >
                  Gửi yêu cầu khác
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Họ và tên / Đơn vị *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Anh Minh - Nhà thầu M&E"
                    className="w-full rounded-xl bg-[#060D1A]/85 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#0EA5E9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Số điện thoại / Zalo *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full rounded-xl bg-[#060D1A]/85 border border-slate-700/80 px-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#0EA5E9]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Khu vực công trình
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl bg-[#060D1A]/85 border border-slate-700/80 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
                >
                  {COMPANY_INFO.regions.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg} & các KCN lân cận
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nhu cầu thiết bị / Chiều cao làm việc
                </label>
                <textarea
                  rows={3}
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  placeholder="VD: Cần thuê 02 xe nâng cắt kéo 12m làm việc tại KCN Hòa Khánh trong 15 ngày..."
                  className="w-full rounded-xl bg-[#060D1A]/85 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#0EA5E9]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#0EA5E9] hover:brightness-110 text-white font-bold text-sm shadow-[0_10px_30px_rgba(0,102,255,0.4)] transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Gửi Yêu Cầu Báo Giá Nhanh
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <HlcLogo showSubtext={false} />
        <div className="text-center md:text-right space-y-1">
          <div className="text-slate-300 font-medium">
            "{COMPANY_INFO.sloganPrimary}" · "{COMPANY_INFO.sloganSecondary}"
          </div>
          <div>
            © {new Date().getFullYear()} {COMPANY_INFO.legalName} · MST: {COMPANY_INFO.taxId}
          </div>
        </div>
      </div>
    </footer>
  );
};
