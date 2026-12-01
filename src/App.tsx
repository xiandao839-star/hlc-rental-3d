import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  PhoneCall,
  RotateCcw,
  Orbit,
  Briefcase,
  SlidersHorizontal,
  Crosshair,
  ChevronDown,
  MessageSquare,
  Camera,
} from 'lucide-react';
import { HlcLogo } from './components/HlcLogo';
import { ThreeStage, type CameraPreset, type ThreeControlState } from './components/ThreeStage';
import { HeightAdvisor } from './components/HeightAdvisor';
import { ServicesBento } from './components/ServicesBento';
import { RecruitmentModal } from './components/RecruitmentModal';
import { ContactSection } from './components/ContactSection';
import {
  COMPANY_INFO,
  MACHINES,
  getHeightRecommendation,
  type EnvironmentType,
  type MachineType,
} from './data/hlcData';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [controls, setControls] = useState<ThreeControlState>({
    machineType: 's-boom',
    sBoomAngle: 36,
    sBoomExtend: 45,
    sBoomRotate: 25,
    zLowerAngle: 54,
    zUpperAngle: 18,
    zRotate: 20,
    scissorHeight: 12,
    autoOrbit: false,
  });

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [liveHeight, setLiveHeight] = useState<number>(24.0);
  const [resetCamSignal, setResetCamSignal] = useState<number>(0);

  // Height Advisor state
  const [advisorHeight, setAdvisorHeight] = useState<number>(16);
  const [advisorEnv, setAdvisorEnv] = useState<EnvironmentType>('indoor');

  // Recruitment modal & Quote prefill
  const [isRecruitmentOpen, setIsRecruitmentOpen] = useState<boolean>(false);
  const [quoteSubject, setQuoteSubject] = useState<string>('');

  // Lenis Smooth Scroll + GSAP ScrollTrigger Camera Choreography
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    const rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#hero-3d',
        start: 'top top',
        end: 'bottom center',
        onEnter: () => setCameraPreset('overview'),
        onEnterBack: () => setCameraPreset('overview'),
      });

      ScrollTrigger.create({
        trigger: '#height-advisor',
        start: 'top 80%',
        end: 'bottom 40%',
        onEnter: () => setCameraPreset('hydraulics'),
        onEnterBack: () => setCameraPreset('hydraulics'),
      });

      ScrollTrigger.create({
        trigger: '#services',
        start: 'top 80%',
        end: 'bottom 40%',
        onEnter: () => setCameraPreset('basket'),
        onEnterBack: () => setCameraPreset('basket'),
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  const handleMachineChange = (type: MachineType) => {
    setControls((prev) => ({ ...prev, machineType: type }));
  };

  // Sync Height Advisor -> 3D Stage automatically
  const syncAdvisorTo3D = useCallback((height: number, env: EnvironmentType) => {
    const rec = getHeightRecommendation(height, env);
    setControls((prev) => {
      if (rec.machineType === 'scissor') {
        return {
          ...prev,
          machineType: 'scissor',
          scissorHeight: Math.min(16, Math.max(2, height)),
        };
      }
      if (rec.machineType === 'z-boom') {
        const ratio = Math.min(1, Math.max(0, (height - 8) / 16));
        return {
          ...prev,
          machineType: 'z-boom',
          zLowerAngle: Math.round(35 + ratio * 38),
          zUpperAngle: Math.round(-5 + ratio * 55),
        };
      }
      const ratio = Math.min(1, Math.max(0, (height - 20) / 25));
      return {
        ...prev,
        machineType: 's-boom',
        sBoomAngle: Math.round(28 + ratio * 40),
        sBoomExtend: Math.round(20 + ratio * 80),
      };
    });
  }, []);

  const handleAdvisorHeightChange = (h: number) => {
    setAdvisorHeight(h);
    syncAdvisorTo3D(h, advisorEnv);
  };

  const handleAdvisorEnvChange = (env: EnvironmentType) => {
    setAdvisorEnv(env);
    syncAdvisorTo3D(advisorHeight, env);
  };

  const scrollToContactWithSubject = (subject: string) => {
    setQuoteSubject(subject);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToHero = (machineType: MachineType) => {
    handleMachineChange(machineType);
    setCameraPreset('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeMachine = MACHINES[controls.machineType];

  return (
    <div className="min-h-screen bg-[#070D17] bg-cyber-grid relative pb-20 md:pb-0">
      {/* Sticky Industrial Header */}
      <header className="sticky top-0 z-40 border-b border-[#0EA5E9]/20 bg-[#070D17]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#hero-3d" className="shrink-0">
            <HlcLogo />
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#hero-3d" className="hover:text-[#0EA5E9] transition">
              Mô hình 3D
            </a>
            <a href="#height-advisor" className="hover:text-[#0EA5E9] transition">
              Chọn xe theo cao độ
            </a>
            <a href="#services" className="hover:text-[#0EA5E9] transition">
              Thiết bị & Kho Hòa Nhơn
            </a>
            <a href="#contact" className="hover:text-[#0EA5E9] transition">
              Liên hệ khảo sát
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsRecruitmentOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-[#EF4444]/45 text-xs font-semibold text-slate-100 transition cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#EF4444]" />
              <span className="hidden sm:inline">Tuyển dụng HLC</span>
              <span className="sm:hidden">Tuyển dụng</span>
            </button>

            <a
              href={`tel:${COMPANY_INFO.hotline1Raw}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold font-mono shadow-[0_0_16px_rgba(0,102,255,0.4)] transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{COMPANY_INFO.hotline1}</span>
              <span className="md:hidden">Gọi 24/7</span>
            </a>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* HERO: GENIE / JLG STYLE 3D STUDIO CONFIGURATOR */}
      {/* ===================================================================== */}
      <section
        id="hero-3d"
        className="relative w-full h-[calc(100vh-4rem)] min-h-[680px] max-h-[960px] overflow-hidden border-b border-[#0EA5E9]/20"
      >
        {/* R3F Warehouse Studio 3D Canvas */}
        <ThreeStage
          controls={controls}
          cameraPreset={cameraPreset}
          onCalculatedHeight={setLiveHeight}
          resetCameraSignal={resetCamSignal}
        />

        {/* Top-Left Spec & Machine Selector HUD */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 sm:right-auto sm:top-6 sm:left-6 z-10 max-w-xl space-y-2.5">
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0B1220]/90 border border-[#0EA5E9]/35 text-[11px] font-mono text-slate-200">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            KHO HÒA NHƠN (ĐÀ NẴNG) · GIAO XE TRONG 2 GIỜ
          </div>

          <div className="pointer-events-auto glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-mono font-bold text-[#F59E0B] tracking-widest uppercase">
                {activeMachine.code} · {activeMachine.heightRange}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-0.5 rounded-md bg-[#0EA5E9]/15 border border-[#0EA5E9]/40 text-[#0EA5E9]">
                <Crosshair className="w-3.5 h-3.5" />
                LASER: <strong className="text-white">{liveHeight.toFixed(1)}m</strong>
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {activeMachine.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 line-clamp-2">
              {activeMachine.highlight}
            </p>

            {/* 3 Machine Switcher Tabs */}
            <div className="grid grid-cols-3 gap-2 mt-4">
              {(['s-boom', 'z-boom', 'scissor'] as MachineType[]).map((type) => {
                const m = MACHINES[type];
                const isActive = controls.machineType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleMachineChange(type)}
                    className={`px-2.5 py-2 rounded-xl text-left border transition cursor-pointer ${
                      isActive
                        ? 'bg-[#0066FF]/30 border-[#0EA5E9] text-white'
                        : 'bg-[#070D17]/80 border-slate-700/70 text-slate-400 hover:text-white hover:border-slate-500'
                    }`}
                  >
                    <div className="text-[10px] font-mono uppercase text-[#0EA5E9]">
                      {m.heightRange}
                    </div>
                    <div className="text-xs font-bold truncate">
                      {type === 's-boom' ? 'S-Boom Thẳng' : type === 'z-boom' ? 'Z-Boom Gấp' : 'Cắt Kéo'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom-Right Hydraulic & Camera Control Deck */}
        <div className="pointer-events-auto absolute bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-10 w-auto sm:w-[375px] glass-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
              <SlidersHorizontal className="w-4 h-4 text-[#0EA5E9]" />
              Bảng Điều Khiển 3D
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setControls((p) => ({ ...p, autoOrbit: !p.autoOrbit }))}
                title="Tự động xoay 360°"
                className={`p-1.5 rounded-lg border text-xs transition cursor-pointer ${
                  controls.autoOrbit
                    ? 'bg-[#0EA5E9]/25 border-[#0EA5E9] text-[#0EA5E9]'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Orbit className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCameraPreset('overview');
                  setResetCamSignal((n) => n + 1);
                }}
                title="Đặt lại góc nhìn"
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Camera Angle Presets */}
          <div className="grid grid-cols-3 gap-1.5 mb-3.5">
            {(
              [
                { id: 'overview', label: 'Toàn cảnh' },
                { id: 'hydraulics', label: 'Thủy lực' },
                { id: 'basket', label: 'Giỏ nâng' },
              ] as { id: CameraPreset; label: string }[]
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraPreset(preset.id)}
                className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-mono border transition cursor-pointer ${
                  cameraPreset === preset.id
                    ? 'bg-[#0EA5E9]/20 border-[#0EA5E9] text-white'
                    : 'bg-[#070D17]/75 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Camera className="w-3 h-3" />
                {preset.label}
              </button>
            ))}
          </div>

          {/* Sliders per Machine Type */}
          {controls.machineType === 's-boom' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Góc nâng cần</span>
                  <span className="font-mono text-[#0EA5E9] font-bold">{controls.sBoomAngle}°</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={72}
                  value={controls.sBoomAngle}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, sBoomAngle: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Vươn ống lồng</span>
                  <span className="font-mono text-[#0EA5E9] font-bold">{controls.sBoomExtend}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={controls.sBoomExtend}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, sBoomExtend: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Xoay toa 360°</span>
                  <span className="font-mono text-[#F59E0B] font-bold">{controls.sBoomRotate}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={controls.sBoomRotate}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, sBoomRotate: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
            </div>
          )}

          {controls.machineType === 'z-boom' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Khớp cần dưới</span>
                  <span className="font-mono text-[#0EA5E9] font-bold">{controls.zLowerAngle}°</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={78}
                  value={controls.zLowerAngle}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, zLowerAngle: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Khớp gập chữ Z</span>
                  <span className="font-mono text-[#0EA5E9] font-bold">{controls.zUpperAngle}°</span>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={70}
                  value={controls.zUpperAngle}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, zUpperAngle: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Xoay toa 360°</span>
                  <span className="font-mono text-[#F59E0B] font-bold">{controls.zRotate}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={controls.zRotate}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, zRotate: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
            </div>
          )}

          {controls.machineType === 'scissor' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Nâng hạ dàn chữ X</span>
                  <span className="font-mono text-[#22D3EE] font-bold">
                    {controls.scissorHeight.toFixed(1)}m / 16m
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={16}
                  step={0.5}
                  value={controls.scissorHeight}
                  onChange={(e) =>
                    setControls((p) => ({ ...p, scissorHeight: Number(e.target.value) }))
                  }
                  className="cyber-slider w-full"
                />
              </div>
              <div className="rounded-xl bg-[#070D17] border border-slate-800 p-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-400">Thước đo Laser thực tế</span>
                <span className="font-mono font-bold text-[#22D3EE]">
                  0.0m → {controls.scissorHeight.toFixed(1)}m
                </span>
              </div>
            </div>
          )}

          <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Kéo màn hình để xoay 360°</span>
            <a
              href="#height-advisor"
              className="inline-flex items-center gap-1 text-[#0EA5E9] hover:text-white font-semibold"
            >
              Chọn theo cao độ <ChevronDown className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* B2B SECTIONS */}
      {/* ===================================================================== */}
      <HeightAdvisor
        targetHeight={advisorHeight}
        environment={advisorEnv}
        onChangeHeight={handleAdvisorHeightChange}
        onChangeEnvironment={handleAdvisorEnvChange}
        onFocus3DStage={scrollToHero}
        onSelectModelForQuote={(model, h) =>
          scrollToContactWithSubject(`Cần báo giá thuê xe ${model} cho cao độ ${h}m`)
        }
      />

      <ServicesBento
        onQuickQuote={(service) =>
          scrollToContactWithSubject(`Yêu cầu báo giá: ${service}`)
        }
      />

      <ContactSection preselectedSubject={quoteSubject} />

      <RecruitmentModal
        isOpen={isRecruitmentOpen}
        onClose={() => setIsRecruitmentOpen(false)}
      />

      {/* Sticky Mobile Quick-Call & Zalo Bar (Pinned at bottom on mobile) */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 glass-panel rounded-2xl p-2 flex items-center gap-2 border border-[#0EA5E9]/40">
        <a
          href={`tel:${COMPANY_INFO.hotline1Raw}`}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F59E0B] text-[#070D17] font-extrabold text-xs font-mono"
        >
          <PhoneCall className="w-4 h-4" />
          Gọi {COMPANY_INFO.hotline1}
        </a>
        <a
          href={`https://zalo.me/${COMPANY_INFO.hotline1Raw}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#0066FF] text-white font-bold text-xs"
        >
          <MessageSquare className="w-4 h-4" />
          Zalo Mr. Hải
        </a>
      </div>
    </div>
  );
}

export default App;
