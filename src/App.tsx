import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  PhoneCall,
  RotateCcw,
  Orbit,
  SlidersHorizontal,
  Crosshair,
  MessageSquare,
  Camera,
  FileText,
} from 'lucide-react';
import { HlcLogo } from './components/HlcLogo';
import { ThreeStage, type CameraPreset, type ThreeControlState } from './components/ThreeStage';
import { HeightAdvisor } from './components/HeightAdvisor';
import { FleetCatalog } from './components/FleetCatalog';
import { ServicesBento } from './components/ServicesBento';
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

  // Quote prefill
  const [quoteSubject, setQuoteSubject] = useState<string>('');

  // Lightweight Lenis smooth wheel scroll + GSAP ScrollTrigger camera choreography
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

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
        trigger: '#fleet-catalog',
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

  // Sync Height Advisor -> 3D Stage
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
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#070D17] bg-cyber-grid relative pb-20 md:pb-0">
      {/* Sticky Industrial Header (100% Focused on Rental, Sales & M&E) */}
      <header className="sticky top-0 z-40 w-full border-b border-[#0EA5E9]/20 bg-[#070D17]/95 backdrop-blur-md">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <a href="#hero-3d" className="shrink-0">
            <HlcLogo />
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#hero-3d" className="hover:text-[#0EA5E9] transition whitespace-nowrap">
              Mô hình 3D
            </a>
            <a href="#height-advisor" className="hover:text-[#0EA5E9] transition whitespace-nowrap">
              Chọn xe theo cao độ
            </a>
            <a href="#fleet-catalog" className="hover:text-[#0EA5E9] transition whitespace-nowrap">
              Cho thuê &amp; Bán xe
            </a>
            <a href="#services" className="hover:text-[#0EA5E9] transition whitespace-nowrap">
              Thiết bị &amp; M&amp;E
            </a>
            <a href="#contact" className="hover:text-[#0EA5E9] transition whitespace-nowrap">
              Liên hệ báo giá
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`https://zalo.me/${COMPANY_INFO.hotline1Raw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-[#0EA5E9]/40 text-xs font-semibold text-[#0EA5E9] transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Zalo Mr. Hải</span>
            </a>

            <a
              href={`tel:${COMPANY_INFO.hotline1Raw}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold font-mono transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{COMPANY_INFO.hotline1}</span>
            </a>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* HERO: 2-COLUMN SPLIT (60% 3D STAGE / 40% CONFIGURATOR & SPECS) */}
      {/* ===================================================================== */}
      <section
        id="hero-3d"
        className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10 lg:pt-8 lg:pb-14"
      >
        {/* Top Compact Brand Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0B1220] border border-[#0EA5E9]/35 text-[11px] font-mono text-slate-200">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" />
            <span>CHO THUÊ &amp; MUA BÁN XE NÂNG · KHO HÒA NHƠN (ĐÀ NẴNG) — GIAO TRONG 2 GIỜ</span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            MST: {COMPANY_INFO.taxId} · {COMPANY_INFO.director}
          </span>
        </div>

        {/* 12-Column Responsive Split: 7 cols (~58-60%) 3D Stage | 5 cols (~40-42%) Control Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT COLUMN (60%): UNOBSTRUCTED 3D STUDIO STAGE */}
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#0EA5E9]/25 bg-[#070D17] h-[390px] sm:h-[480px] lg:h-[640px] min-w-0">
            <ThreeStage
              controls={controls}
              cameraPreset={cameraPreset}
              onCalculatedHeight={setLiveHeight}
              resetCameraSignal={resetCamSignal}
            />

            {/* Minimal Top-Left Live Laser Readout */}
            <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-[#070D17]/85 border border-[#0EA5E9]/40 font-mono text-xs text-[#0EA5E9] inline-flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5" />
                <span>CHIỀU CAO LASER:</span>
                <strong className="text-white text-sm">{liveHeight.toFixed(1)}m</strong>
              </div>
              <div className="hidden sm:inline-flex px-2.5 py-1.5 rounded-lg bg-[#070D17]/85 border border-slate-700 font-mono text-[11px] text-slate-300">
                Kéo màn hình để xoay 360°
              </div>
            </div>

            {/* Minimal Bottom Camera Controls Bar */}
            <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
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
                    className={`inline-flex items-center gap-1 py-1.5 px-2.5 rounded-lg text-[11px] font-mono border transition cursor-pointer ${
                      cameraPreset === preset.id
                        ? 'bg-[#0066FF] border-[#0EA5E9] text-white'
                        : 'bg-[#070D17]/85 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3 h-3" />
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setControls((p) => ({ ...p, autoOrbit: !p.autoOrbit }))}
                  title="Tự động xoay 360°"
                  className={`inline-flex items-center gap-1 py-1.5 px-2.5 rounded-lg border text-[11px] font-mono transition cursor-pointer ${
                    controls.autoOrbit
                      ? 'bg-[#0EA5E9]/25 border-[#0EA5E9] text-[#0EA5E9]'
                      : 'bg-[#070D17]/85 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Orbit className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Xoay 360°</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCameraPreset('overview');
                    setResetCamSignal((n) => n + 1);
                  }}
                  title="Đặt lại góc nhìn"
                  className="p-1.5 rounded-lg bg-[#070D17]/85 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (40%): CONTROL DECK + SPECS (NEVER OVERLAPS 3D LIFT) */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
            <div className="space-y-5">
              {/* Active Machine Header */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-mono font-bold text-[#F59E0B] tracking-wider uppercase">
                    {activeMachine.code} · {activeMachine.heightRange}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">● Sẵn kho Hòa Nhơn</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
                  {activeMachine.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                  {activeMachine.highlight}
                </p>
              </div>

              {/* 3 Machine Switcher Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {(['s-boom', 'z-boom', 'scissor'] as MachineType[]).map((type) => {
                  const m = MACHINES[type];
                  const isActive = controls.machineType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleMachineChange(type)}
                      className={`px-2.5 py-2.5 rounded-xl text-left border transition cursor-pointer min-w-0 ${
                        isActive
                          ? 'bg-[#0066FF]/25 border-[#0EA5E9] text-white'
                          : 'bg-[#070D17] border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                      }`}
                    >
                      <div className="text-[10px] font-mono text-[#0EA5E9] truncate">
                        {m.heightRange}
                      </div>
                      <div className="text-xs font-bold truncate mt-0.5">
                        {type === 's-boom'
                          ? 'S-Boom Thẳng'
                          : type === 'z-boom'
                          ? 'Z-Boom Gấp'
                          : 'Cắt Kéo'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Hydraulic Sliders Panel */}
              <div className="rounded-xl bg-[#070D17] border border-slate-800 p-4 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#0EA5E9]" />
                  Điều Khiển Cần &amp; Thủy Lực 3D
                </div>

                {controls.machineType === 's-boom' && (
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">Góc nâng cần (Xi-lanh thủy lực)</span>
                        <span className="font-mono text-[#0EA5E9] font-bold">
                          {controls.sBoomAngle}°
                        </span>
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
                        <span className="text-slate-300">Vươn ống lồng (Telescopic)</span>
                        <span className="font-mono text-[#0EA5E9] font-bold">
                          {controls.sBoomExtend}%
                        </span>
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
                        <span className="font-mono text-[#F59E0B] font-bold">
                          {controls.sBoomRotate}°
                        </span>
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
                        <span className="font-mono text-[#0EA5E9] font-bold">
                          {controls.zLowerAngle}°
                        </span>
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
                        <span className="font-mono text-[#0EA5E9] font-bold">
                          {controls.zUpperAngle}°
                        </span>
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
                        <span className="font-mono text-[#F59E0B] font-bold">
                          {controls.zRotate}°
                        </span>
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
                        <span className="text-slate-300">Nâng hạ dàn chữ X (0m → 16m)</span>
                        <span className="font-mono text-[#22D3EE] font-bold">
                          {controls.scissorHeight.toFixed(1)}m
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
                  </div>
                )}
              </div>

              {/* Technical Summary Strip */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#070D17] border border-slate-800 p-3">
                  <div className="text-slate-400 text-[11px]">Tải trọng giỏ</div>
                  <div className="font-mono font-bold text-white mt-0.5">
                    {activeMachine.capacity}
                  </div>
                </div>
                <div className="rounded-xl bg-[#070D17] border border-slate-800 p-3">
                  <div className="text-slate-400 text-[11px]">Động cơ</div>
                  <div className="font-semibold text-white mt-0.5 truncate">
                    {activeMachine.power}
                  </div>
                </div>
              </div>
            </div>

            {/* Direct CTA Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() =>
                  scrollToContactWithSubject(
                    `Yêu cầu báo giá thuê/mua ${activeMachine.name} (${activeMachine.heightRange})`
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Báo giá nhanh</span>
              </button>
              <a
                href={`tel:${COMPANY_INFO.hotline1Raw}`}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#F59E0B] hover:brightness-110 text-[#070D17] text-xs sm:text-sm font-extrabold font-mono transition"
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>{COMPANY_INFO.hotline1}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* B2B SECTIONS: HEIGHT ADVISOR -> RENTAL/SALES CATALOG -> SERVICES -> CONTACT */}
      {/* ===================================================================== */}
      <HeightAdvisor
        targetHeight={advisorHeight}
        environment={advisorEnv}
        onChangeHeight={handleAdvisorHeightChange}
        onChangeEnvironment={handleAdvisorEnvChange}
        onFocus3DStage={scrollToHero}
        onSelectModelForQuote={(model, h) =>
          scrollToContactWithSubject(`Cần báo giá thuê/mua xe ${model} cho cao độ ${h}m`)
        }
      />

      <FleetCatalog
        onRequestQuote={scrollToContactWithSubject}
        onPreview3D={scrollToHero}
      />

      <ServicesBento
        onQuickQuote={(service) =>
          scrollToContactWithSubject(`Yêu cầu báo giá: ${service}`)
        }
      />

      <ContactSection preselectedSubject={quoteSubject} />

      {/* Sticky Mobile Quick-Call & Zalo Bar */}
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
