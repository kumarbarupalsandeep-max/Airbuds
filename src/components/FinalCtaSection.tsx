import React, { useState } from 'react';
import { AudioLines, ShieldCheck, Orbit, Cable, ChevronDown } from 'lucide-react';
import { FinishId, PRODUCT_FINISHES } from '../types/product';
import { FinalCtaScene3D } from './FinalCtaScene3D';

interface FinalCtaSectionProps {
  finishId: FinishId;
  onSelectFinish: (id: FinishId) => void;
  onOpenShop: () => void;
}

const FINAL_SPECS = [
  { label: 'Hi-Fi Audio', icon: AudioLines },
  { label: 'Active Noise Cancellation', icon: ShieldCheck },
  { label: 'Spatial Audio', icon: Orbit },
  { label: 'USB-C Charging', icon: Cable },
] as const;

const SUPPORT_TOPICS = [
  {
    id: 'compatibility',
    title: 'Device Compatibility & Bluetooth 5.3',
    answer:
      'Pairs instantaneously across iOS, macOS, and Bluetooth 5.3 devices with automatic spatial switching and low-latency audio streaming.',
  },
  {
    id: 'eartips',
    title: 'Acoustic Ear-Tip Fit Guide',
    answer:
      'Every box includes four precision-molded silicone tip sizes (XS, S, M, L) engineered for an ergonomic seal and consistent sub-bass response.',
  },
  {
    id: 'coverage',
    title: 'Care, Warranty & USB-C Service',
    answer:
      'Protected by a 2-year hardware acoustic warranty with firmware updates over wireless charging or USB-C.',
  },
] as const;

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  finishId,
  onSelectFinish,
  onOpenShop,
}) => {
  const [openTopic, setOpenTopic] = useState<string>('compatibility');
  const activeFinish = PRODUCT_FINISHES[finishId];

  return (
    <>
      <section
        id="shop"
        className="scroll-mt-16 relative py-24 lg:py-32 bg-gradient-to-b from-[#06030C] via-[#100622] to-[#06030C] border-t border-purple-300/10 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[500px] rounded-full bg-purple-600/20 blur-[150px]"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 flex flex-col items-center text-center final-cta-reveal">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10 mb-10">
            {FINAL_SPECS.map((spec) => {
              const Icon = spec.icon;
              return (
                <div key={spec.label} className="flex flex-col items-center gap-2.5">
                  <div className="w-12 h-12 rounded-full border border-purple-300/35 bg-[#150B28] flex items-center justify-center text-purple-200 shadow-[0_0_24px_rgba(168,85,247,0.28)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-purple-100/85 max-w-[120px] leading-snug">
                    {spec.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="w-full max-w-2xl h-[380px] sm:h-[450px] lg:h-[490px] rounded-3xl border border-purple-400/20 bg-[#090414]/75 overflow-hidden shadow-[0_24px_90px_rgba(126,34,206,0.28)]">
            <FinalCtaScene3D finishId={finishId} />
          </div>

          <h2 className="mt-10 font-display font-extrabold tracking-tight text-white text-[clamp(2rem,4vw,3.5rem)] leading-[1.06]">
            PURE SOUND.{' '}
            <span className="bg-gradient-to-r from-purple-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              POWERFUL EXPERIENCE.
            </span>
          </h2>

          <p className="mt-4 text-base text-purple-100/75 max-w-lg">
            Choose your finish and bring home studio-grade sound in{' '}
            <span className="text-white font-medium">{activeFinish.name}</span> —{' '}
            <span className="tabular-nums font-semibold text-purple-200">
              ${activeFinish.price}
            </span>
            .
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {(Object.keys(PRODUCT_FINISHES) as FinishId[]).map((id) => {
              const fin = PRODUCT_FINISHES[id];
              const active = finishId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectFinish(id)}
                  className={`flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                    active
                      ? 'border-purple-300/60 bg-purple-950/80 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                      : 'border-purple-300/15 bg-[#0D061A] text-purple-200/70 hover:text-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: fin.swatchHex }}
                  />
                  <span>{fin.name}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={onOpenShop}
              className="px-10 py-4 text-sm font-bold tracking-[0.18em] uppercase text-white rounded-full bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-[0_0_40px_rgba(168,85,247,0.55)] border border-purple-300/35 transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
            >
              Shop Now — ${activeFinish.price}
            </button>
          </div>
        </div>
      </section>

      {/* Support & Technical Assistance Strip */}
      <section
        id="support"
        className="scroll-mt-16 border-t border-purple-300/10 bg-[#07030F] py-16"
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-purple-300/80">
              Product Support
            </p>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
              Everything you need to know.
            </h3>
          </div>

          <div className="space-y-3">
            {SUPPORT_TOPICS.map((topic) => {
              const isOpen = openTopic === topic.id;
              return (
                <div
                  key={topic.id}
                  className="rounded-2xl border border-purple-300/15 bg-[#0D0619]/85 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenTopic(isOpen ? '' : topic.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-purple-950/25 transition-colors"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-white">
                      {topic.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-purple-300 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-sm text-purple-100/75 leading-relaxed border-t border-purple-300/10 pt-3">
                      {topic.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-purple-300/10 bg-[#05020A] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-purple-200/55">
          <div className="font-display font-bold tracking-[0.16em] text-purple-100/85">
            AIRPODS PRO
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#product" className="hover:text-purple-100 transition-colors">
              Product
            </a>
            <a href="#features" className="hover:text-purple-100 transition-colors">
              Features
            </a>
            <a href="#technology" className="hover:text-purple-100 transition-colors">
              Technology
            </a>
            <a href="#support" className="hover:text-purple-100 transition-colors">
              Support
            </a>
          </div>

          <div>© 2026 AirPods Pro Studio Showcase. All rights reserved.</div>
        </div>
      </footer>
    </>
  );
};
