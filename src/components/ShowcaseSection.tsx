import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Eye, Sparkles, Compass, ZoomIn, ZoomOut } from 'lucide-react';
import { FinishId, PRODUCT_FINISHES } from '../types/product';
import { ShowcasePreset, ShowcaseScene3D } from './ShowcaseScene3D';

gsap.registerPlugin(ScrollTrigger);

interface ShowcaseSectionProps {
  finishId: FinishId;
  onSelectFinish: (id: FinishId) => void;
}

const PRESETS: { id: ShowcasePreset; label: string; icon: typeof Compass; note: string }[] = [
  {
    id: 'float',
    label: 'Dual Orbit',
    icon: Compass,
    note: 'Synchronized 360° levitation above the anodized neon stage.',
  },
  {
    id: 'vents',
    label: 'Acoustic Vents',
    icon: Sparkles,
    note: 'Precision-milled pressure relief meshes equalize ear canal acoustics.',
  },
  {
    id: 'tips',
    label: 'Silicone Seal',
    icon: Eye,
    note: 'Flared soft-touch silicone tips lock in sub-bass resonance.',
  },
];

const STORY_CHAPTERS = [
  {
    num: '01.',
    title: 'Sculpted Acoustic Chamber',
    detail: 'Custom high-excursion low-distortion transducer housed inside an acoustically damped shell.',
  },
  {
    num: '02.',
    title: 'Dual-Mic Vent Array',
    detail: 'Precision laser-etched mesh ports eliminate pressure buildup while stabilizing spatial bass.',
  },
  {
    num: '03.',
    title: 'Force-Sensor Stem',
    detail: 'Capacitive touch-control stem with brushed chrome charging collar and beamforming mic.',
  },
] as const;

export const ShowcaseSection: React.FC<ShowcaseSectionProps> = ({
  finishId,
  onSelectFinish,
}) => {
  const [preset, setPreset] = useState<ShowcasePreset>('float');
  const [zoomClose, setZoomClose] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0);

  const activePreset = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          const idx = self.progress < 0.34 ? 0 : self.progress < 0.68 ? 1 : 2;
          setActiveChapter((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="technology"
      ref={sectionRef}
      className="scroll-mt-16 relative py-24 lg:py-32 bg-gradient-to-b from-[#06030C] via-[#0B0518] to-[#06030C] border-t border-purple-300/10 overflow-hidden"
    >
      {/* Ambient Radial Neon Stage Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[560px] rounded-full bg-purple-700/20 blur-[150px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto showcase-reveal">
          <p className="text-xs font-semibold tracking-[0.26em] uppercase text-purple-300/85 mb-3">
            Dual Acoustic Architecture
          </p>
          <h2 className="font-display font-extrabold tracking-tight text-white text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.04]">
            TUNE IN TO{' '}
            <span className="bg-gradient-to-r from-purple-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              PERFECTION.
            </span>
          </h2>
          <p className="mt-4 text-base text-purple-100/75 leading-relaxed">
            Scroll to zoom and rotate through the acoustic anatomy, or drag anywhere across the 3D
            stage to inspect every chamfer and vent.
          </p>
        </div>

        {/* Scroll-synchronized 3-Chapter Engineering Strip */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          {STORY_CHAPTERS.map((chap, idx) => {
            const isActive = activeChapter === idx;
            return (
              <button
                key={chap.num}
                type="button"
                onClick={() => {
                  setActiveChapter(idx);
                  setPreset(idx === 0 ? 'float' : idx === 1 ? 'vents' : 'tips');
                }}
                className={`text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border-purple-400/50 bg-[#140A28]/90 shadow-[0_10px_36px_rgba(147,51,234,0.2)]'
                    : 'border-purple-300/12 bg-[#0A0515]/75 hover:border-purple-400/30'
                }`}
              >
                <div className="text-xs font-semibold tracking-widest uppercase text-purple-300/85 tabular-nums">
                  {chap.num}
                </div>
                <div className="mt-1.5 font-display text-base font-bold text-white">
                  {chap.title}
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-purple-100/70 leading-relaxed">
                  {chap.detail}
                </p>
              </button>
            );
          })}
        </div>

        {/* Central 3D Dual Earbuds Showcase Viewport */}
        <div className="mt-8 relative rounded-3xl border border-purple-400/20 bg-[#080412]/80 overflow-hidden shadow-[0_28px_100px_rgba(126,34,206,0.22)]">
          <div className="h-[460px] sm:h-[540px] lg:h-[600px] w-full">
            <ShowcaseScene3D
              finishId={finishId}
              preset={preset}
              zoomClose={zoomClose}
              scrollProgressRef={scrollProgressRef}
            />
          </div>

          {/* Bottom Camera, Zoom & Finish Dock */}
          <div className="border-t border-purple-300/15 bg-[#0A0516]/95 px-5 py-4 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {PRESETS.map((item) => {
                const Icon = item.icon;
                const active = preset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreset(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-gradient-to-r from-purple-600 to-violet-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                        : 'bg-[#140B26] text-purple-200/75 hover:text-white border border-purple-400/15'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setZoomClose((prev) => !prev)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 border ${
                  zoomClose
                    ? 'border-purple-300/60 bg-purple-900/70 text-white'
                    : 'border-purple-400/15 bg-[#140B26] text-purple-200/75 hover:text-white'
                }`}
              >
                {zoomClose ? (
                  <ZoomOut className="w-3.5 h-3.5 text-purple-300" />
                ) : (
                  <ZoomIn className="w-3.5 h-3.5 text-purple-300" />
                )}
                <span>{zoomClose ? '1.0x View' : '1.4x Macro'}</span>
              </button>
            </div>

            <p className="text-xs text-purple-200/70 text-center lg:text-right max-w-sm">
              {activePreset.note}
            </p>

            <div className="flex items-center gap-2 shrink-0">
              {(Object.keys(PRODUCT_FINISHES) as FinishId[]).map((id) => {
                const fin = PRODUCT_FINISHES[id];
                const active = finishId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectFinish(id)}
                    aria-label={`Switch showcase to ${fin.name}`}
                    className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-purple-300 ring-offset-2 ring-offset-[#0A0516] scale-110'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: fin.swatchHex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
