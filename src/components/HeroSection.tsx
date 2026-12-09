import React, { useState } from 'react';
import { AudioLines, BatteryCharging, Bluetooth, Feather, RotateCw, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { FinishId, HERO_HIGHLIGHTS, PRODUCT_FINISHES } from '../types/product';
import { HeroScene3D } from './HeroScene3D';

interface HeroSectionProps {
  finishId: FinishId;
  onSelectFinish: (id: FinishId) => void;
  onOpenShop: () => void;
  scrollProgressRef: React.MutableRefObject<number>;
}

const HIGHLIGHT_ICONS = [AudioLines, BatteryCharging, Bluetooth, Feather] as const;
const WAVE_BARS = [0.35, 0.72, 0.95, 0.55, 0.88, 0.42, 0.78, 0.48];

export const HeroSection: React.FC<HeroSectionProps> = ({
  finishId,
  onSelectFinish,
  onOpenShop,
  scrollProgressRef,
}) => {
  const [exploded, setExploded] = useState(true);
  const [lidOpen, setLidOpen] = useState(true);
  const [mouseSpotlight, setMouseSpotlight] = useState({ x: 65, y: 45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMouseSpotlight({ x, y });
  };

  return (
    <section
      id="product"
      onMouseMove={handleMouseMove}
      className="scroll-mt-16 relative min-h-screen pt-20 pb-14 flex items-center overflow-hidden bg-[#06030C]"
    >
      {/* Animated purple radial background lighting + subtle mouse-following spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(620px circle at ${mouseSpotlight.x}% ${mouseSpotlight.y}%, rgba(168, 85, 247, 0.14), transparent 65%)`,
          }}
        />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[540px] rounded-full bg-purple-700/20 blur-[140px]" />
        <div className="absolute bottom-0 right-[8%] w-[520px] h-[520px] rounded-full bg-violet-600/20 blur-[130px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 flex flex-col items-start text-left hero-stagger">
          <p className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-purple-200/80 mb-3">
            Feel Every Beat. Own Every Moment.
          </p>

          <h1 className="font-display font-extrabold tracking-tight leading-[0.95] text-white text-[clamp(2.75rem,5.5vw,4.75rem)]">
            AIRPODS
            <span className="flex items-center gap-3.5 mt-1.5">
              {/* Live Animated Sound-Wave Graphic */}
              <span
                className="inline-flex items-center gap-1 h-8 px-1"
                aria-hidden="true"
              >
                {WAVE_BARS.map((height, idx) => (
                  <motion.span
                    key={idx}
                    className="w-1 rounded-full bg-gradient-to-t from-purple-500 to-fuchsia-300"
                    initial={{ scaleY: height }}
                    animate={{ scaleY: [height, Math.max(0.22, 1 - height * 0.65), height] }}
                    transition={{
                      duration: 1.4 + idx * 0.12,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ height: '26px', transformOrigin: 'center' }}
                  />
                ))}
              </span>
              <span className="bg-gradient-to-r from-purple-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                PRO
              </span>
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-purple-100/75 leading-relaxed max-w-md">
            Precision-sculpted acoustic architecture engineered with next-generation Active Noise
            Cancellation, adaptive transparency, and spatial depth that moves with you.
          </p>

          {/* 4 Compact Feature Indicators */}
          <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 w-full max-w-md border-t border-purple-300/15 pt-6">
            {HERO_HIGHLIGHTS.map((item, idx) => {
              const Icon = HIGHLIGHT_ICONS[idx];
              return (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full border border-purple-400/35 bg-purple-950/50 flex items-center justify-center shrink-0 text-purple-300">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white leading-tight">
                      {item.label}
                    </div>
                    <div className="text-xs text-purple-200/60 mt-0.5">{item.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Primary CTA Row */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenShop}
              className="px-8 py-3.5 text-sm font-semibold tracking-wider uppercase text-white rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-purple-500 hover:from-purple-500 hover:to-violet-400 shadow-[0_0_32px_rgba(168,85,247,0.5)] border border-purple-300/30 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
            >
              Shop Now
            </button>
            <a
              href="#technology"
              className="px-6 py-3.5 text-sm font-medium text-purple-100 hover:text-white rounded-full border border-purple-400/25 hover:border-purple-300/50 bg-[#120A22]/70 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              Inspect 3D Design
            </a>
          </div>
        </div>

        {/* Right 3D Product Viewport Column */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="relative w-full h-[430px] sm:h-[520px] lg:h-[600px] rounded-3xl border border-purple-400/15 bg-gradient-to-b from-[#130A26]/70 via-[#0A0515]/50 to-[#06030C]/80 overflow-hidden shadow-[0_24px_90px_rgba(88,28,135,0.28)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-purple-400/20 shadow-[0_0_90px_rgba(168,85,247,0.35)]" />
            </div>

            <HeroScene3D
              finishId={finishId}
              exploded={exploded}
              lidOpen={lidOpen}
              scrollProgressRef={scrollProgressRef}
            />

            {/* Single-row Compact Control Bar */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-2.5 px-3.5 py-2 rounded-full bg-[#0C0618]/92 border border-purple-300/15 whitespace-nowrap max-w-[95%]">
              <div className="flex items-center gap-2 pr-2.5 border-r border-purple-300/15">
                <span className="text-[11px] font-medium text-purple-200/70 hidden sm:inline">
                  Finish
                </span>
                {(Object.keys(PRODUCT_FINISHES) as FinishId[]).map((id) => {
                  const fin = PRODUCT_FINISHES[id];
                  const active = finishId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectFinish(id)}
                      aria-label={`Select ${fin.name} finish`}
                      aria-pressed={active}
                      className={`w-5 h-5 rounded-full transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${
                        active
                          ? 'ring-2 ring-purple-300 ring-offset-2 ring-offset-[#0C0618] scale-110'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: fin.swatchHex }}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setLidOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-purple-100 hover:text-white rounded-full bg-purple-950/75 hover:bg-purple-900/75 border border-purple-400/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCw className="w-3.5 h-3.5 text-purple-300" />
                {lidOpen ? 'Close Case' : 'Open Case'}
              </button>

              <button
                type="button"
                onClick={() => setExploded((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-purple-100 hover:text-white rounded-full bg-purple-950/75 hover:bg-purple-900/75 border border-purple-400/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Layers className="w-3.5 h-3.5 text-purple-300" />
                {exploded ? 'Dock Buds' : 'Float Buds'}
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs text-purple-200/55 tracking-wide">
            Drag anywhere on the 3D stage to inspect 360° · Active finish:{' '}
            <span className="text-purple-200 font-medium">
              {PRODUCT_FINISHES[finishId].name}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
};
