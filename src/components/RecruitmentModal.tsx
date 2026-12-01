import React, { useState } from 'react';
import { X, Briefcase, MapPin, Banknote, CheckCircle2, PhoneCall, Mail } from 'lucide-react';
import { COMPANY_INFO, RECRUITMENT_ROLES } from '../data/hlcData';

interface RecruitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RecruitmentModal: React.FC<RecruitmentModalProps> = ({ isOpen, onClose }) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(RECRUITMENT_ROLES[0].id);

  if (!isOpen) return null;

  const activeRole =
    RECRUITMENT_ROLES.find((r) => r.id === selectedRoleId) || RECRUITMENT_ROLES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Tuyển dụng HLC Rental"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-panel rounded-3xl p-6 sm:p-8 border border-[#0EA5E9]/35">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white hover:border-[#EF4444] transition cursor-pointer"
          aria-label="Đóng bảng tuyển dụng"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 pr-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] text-xs font-mono uppercase tracking-wider mb-3">
            <Briefcase className="w-3.5 h-3.5" />
            Tuyển Dụng Nhân Tài · HLC RENTAL
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            Gia Nhập Đội Ngũ Điện Cơ HLC
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            {COMPANY_INFO.sloganSecondary} — Làm việc tại Đà Nẵng & các dự án trọng điểm Miền Trung.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {RECRUITMENT_ROLES.map((role) => {
            const active = role.id === activeRole.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRoleId(role.id)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#0066FF]/20 border-[#0EA5E9] shadow-[0_0_24px_rgba(0,102,255,0.25)]'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="text-xs font-mono text-[#0EA5E9] mb-1">{role.department}</div>
                <div className="text-base font-bold text-white">{role.title}</div>
                <div className="text-xs text-[#F59E0B] font-mono mt-1.5">{role.salary}</div>
              </button>
            );
          })}
        </div>

        {/* Role Details */}
        <div className="rounded-2xl bg-[#060D1A]/80 border border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-4 text-xs text-slate-300 pb-4 border-b border-slate-800">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0EA5E9]" />
              {activeRole.location}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[#F59E0B]">
              <Banknote className="w-4 h-4" />
              {activeRole.salary}
            </span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{activeRole.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <h4 className="text-sm font-bold text-white mb-2.5 uppercase tracking-wider font-mono text-[#0EA5E9]">
                Mô tả công việc
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                {activeRole.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-bold text-white mb-2.5 uppercase tracking-wider font-mono text-[#F59E0B]">
                  Yêu cầu ứng viên
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                  {activeRole.requirements.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white mb-2.5 uppercase tracking-wider font-mono text-emerald-400">
                  Quyền lợi
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                  {activeRole.benefits.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Apply Actions */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Ứng tuyển trực tiếp qua Zalo / Hotline{' '}
              <span className="text-white font-semibold">{COMPANY_INFO.director}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://zalo.me/${COMPANY_INFO.hotline1Raw}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold transition"
              >
                <PhoneCall className="w-4 h-4" />
                Ứng tuyển qua Zalo ({COMPANY_INFO.hotline1})
              </a>
              <a
                href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
                  `[Ứng tuyển HLC] ${activeRole.title}`
                )}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs sm:text-sm font-semibold transition"
              >
                <Mail className="w-4 h-4" />
                Gửi CV qua Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
