import React from 'react';
import { Building2, Trees, Ruler, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import {
  getHeightRecommendation,
  MACHINES,
  type EnvironmentType,
  type MachineType,
} from '../data/hlcData';

interface HeightAdvisorProps {
  targetHeight: number;
  environment: EnvironmentType;
  onChangeHeight: (h: number) => void;
  onChangeEnvironment: (env: EnvironmentType) => void;
  onSelectModelForQuote: (modelName: string, height: number) => void;
  onFocus3DStage: (machineType: MachineType) => void;
}

export const HeightAdvisor: React.FC<HeightAdvisorProps> = ({
  targetHeight,
  environment,
  onChangeHeight,
  onChangeEnvironment,
  onSelectModelForQuote,
  onFocus3DStage,
}) => {
  const rec = getHeightRecommendation(targetHeight, environment);
  const machineInfo = MACHINES[rec.machineType];

  return (
    <section id="height-advisor" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/15 border border-[#0EA5E9]/30 text-[#0EA5E9] text-xs font-mono uppercase tracking-widest mb-3">
            <Ruler className="w-3.5 h-3.5" />
            Smart Fleet Selector 2026
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Chọn Xe Theo Chiều Cao Công Trình
          </h2>
          <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
            Kéo thanh trượt độ cao thi công và chọn môi trường làm việc — mô hình 3D sẽ tự động vươn đúng cao độ thực tế và đề xuất dòng xe tối ưu nhất từ kho HLC.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onFocus3DStage(rec.machineType)}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0EA5E9]/15 hover:bg-[#0EA5E9]/25 border border-[#0EA5E9]/40 text-[#0EA5E9] text-sm font-semibold transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Xem mô hình 3D ở {targetHeight}m
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Controls */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-7">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-300">Chiều cao làm việc yêu cầu</span>
              <span className="font-mono text-3xl font-bold text-[#0EA5E9]">
                {targetHeight}
                <span className="text-base text-slate-400 ml-1">m</span>
              </span>
            </div>

            <input
              type="range"
              min={6}
              max={45}
              step={1}
              value={targetHeight}
              onChange={(e) => onChangeHeight(Number(e.target.value))}
              className="cyber-slider w-full"
              aria-label="Chọn chiều cao làm việc từ 6m đến 45m"
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2">
              <span>6m (Cắt kéo)</span>
              <span>16m</span>
              <span>24m (Z-Boom)</span>
              <span>45m (S-Boom)</span>
            </div>

            {/* Quick Presets */}
            <div className="mt-5 flex flex-wrap gap-2">
              {[8, 12, 16, 20, 28, 38, 45].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeHeight(preset)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border transition cursor-pointer ${
                    targetHeight === preset
                      ? 'bg-[#0066FF] border-[#0EA5E9] text-white shadow-[0_0_15px_rgba(0,102,255,0.45)]'
                      : 'bg-slate-900/60 border-slate-700/70 text-slate-300 hover:border-[#0EA5E9]/50'
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
          </div>

          {/* Environment Toggle */}
          <div>
            <span className="block text-sm font-semibold text-slate-300 mb-3">
              Môi trường & Mặt bằng thi công
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeEnvironment('indoor')}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  environment === 'indoor'
                    ? 'bg-[#0066FF]/20 border-[#0EA5E9] text-white shadow-[0_0_20px_rgba(14,165,233,0.2)]'
                    : 'bg-slate-900/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    environment === 'indoor' ? 'bg-[#0EA5E9]/20 text-[#0EA5E9]' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">Trong nhà xưởng</div>
                  <div className="text-[11px] text-slate-400">Sàn sạch, không khí thải</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChangeEnvironment('outdoor')}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  environment === 'outdoor'
                    ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-white shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                    : 'bg-slate-900/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    environment === 'outdoor' ? 'bg-[#F59E0B]/20 text-[#F59E0B]' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Trees className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">Ngoài trời</div>
                  <div className="text-[11px] text-slate-400">Địa hình 4WD, tầm vươn xa</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Recommendation Output */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#0066FF]/15 blur-3xl pointer-events-none" />

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] font-mono text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ĐỀ XUẤT TỐI ƯU · {machineInfo.code}
              </div>
              <span className="font-mono text-xs text-slate-400">
                Kho Hòa Nhơn · Sẵn sàng giao ngay
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-1">
              {rec.recommendedModel}
            </h3>
            <p className="text-sm text-[#0EA5E9] font-medium mb-4">{machineInfo.name}</p>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">{rec.reason}</p>

            {/* Technical Spec Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {rec.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl bg-[#060D1A]/75 border border-slate-800 p-3"
                >
                  <div className="text-[11px] text-slate-400 mb-1">{spec.label}</div>
                  <div className="font-mono text-xs sm:text-sm font-bold text-white">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
            <div className="text-xs text-slate-400">
              Đã bao gồm kiểm định an toàn & bảo dưỡng định kỳ từ{' '}
              <span className="text-slate-200 font-semibold">ĐIỆN CƠ HLC</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectModelForQuote(rec.recommendedModel, targetHeight)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#0EA5E9] hover:brightness-110 text-white text-sm font-bold shadow-[0_8px_24px_rgba(0,102,255,0.35)] transition cursor-pointer"
            >
              Nhận báo giá {rec.recommendedModel.split(' ')[0]}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
