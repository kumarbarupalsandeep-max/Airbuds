import React, { useState } from 'react';
import {
  AudioLines,
  ShieldCheck,
  Orbit,
  Cable,
  BatteryCharging,
  Feather,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FeatureSpec, TECH_FEATURES } from '../types/product';

const ICON_MAP: Record<FeatureSpec['iconName'], typeof AudioLines> = {
  audio: AudioLines,
  anc: ShieldCheck,
  spatial: Orbit,
  usbc: Cable,
  battery: BatteryCharging,
  lightweight: Feather,
};

const EQUALIZER_BARS = [0.45, 0.72, 0.92, 0.6, 0.85, 0.98, 0.68, 0.82, 0.55, 0.76, 0.42, 0.64];

const FeatureVisualStage: React.FC<{ feature: FeatureSpec }> = ({ feature }) => {
  return (
    <div className="relative h-full min-h-[340px] rounded-3xl border border-purple-400/25 bg-gradient-to-br from-[#160B2B]/90 via-[#0C0618]/90 to-[#070310] p-7 sm:p-8 flex flex-col justify-between overflow-hidden shadow-[0_20px_70px_rgba(126,34,206,0.22)]">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-purple-600/20 blur-[90px]"
      />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <span className="text-xs font-semibold tracking-[0.22em] uppercase text-purple-300/85">
          Acoustic Telemetry
        </span>
        <span className="text-xs font-semibold text-purple-200 tabular-nums">
          {feature.metric}
        </span>
      </div>

      {/* Animated Visual Stage per Active Feature */}
      <div className="relative z-10 my-8 flex items-center justify-center min-h-[190px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="w-full flex items-center justify-center"
          >
            {feature.id === 'hifi-audio' && (
              <div className="flex items-end justify-center gap-2 h-36 px-4">
                {EQUALIZER_BARS.map((val, idx) => (
                  <motion.div
                    key={idx}
                    className="w-2.5 rounded-full bg-gradient-to-t from-purple-700 via-violet-400 to-fuchsia-200 shadow-[0_0_16px_rgba(168,85,247,0.45)]"
                    animate={{
                      height: [
                        `${Math.round(val * 110)}px`,
                        `${Math.round(Math.max(0.25, 1 - val * 0.55) * 110)}px`,
                        `${Math.round(val * 110)}px`,
                      ],
                    }}
                    transition={{
                      duration: 1.1 + idx * 0.08,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>
            )}

            {feature.id === 'anc' && (
              <div className="relative w-full max-w-xs h-36 flex items-center justify-center">
                <svg viewBox="0 0 280 120" className="w-full h-full" fill="none">
                  {/* External noise wave */}
                  <motion.path
                    d="M 10 60 Q 45 15, 75 60 T 140 60 T 205 60 T 270 60"
                    stroke="rgba(216, 180, 254, 0.35)"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                    animate={{ pathOffset: [0, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  />
                  {/* Inverted phase cancellation wave */}
                  <motion.path
                    d="M 10 60 Q 45 105, 75 60 T 140 60 T 205 60 T 270 60"
                    stroke="#A855F7"
                    strokeWidth="2.5"
                    animate={{ opacity: [0.45, 0.95, 0.45] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  {/* Resulting silent flatline */}
                  <line
                    x1="10"
                    y1="60"
                    x2="270"
                    y2="60"
                    stroke="#F5F3FF"
                    strokeWidth="2"
                  />
                </svg>
                <span className="absolute bottom-0 text-[11px] tracking-widest uppercase text-purple-200/70">
                  Phase Inversion Active
                </span>
              </div>
            )}

            {feature.id === 'spatial-audio' && (
              <div className="relative w-44 h-44 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-purple-400/25" />
                <div className="absolute inset-5 rounded-full border border-purple-400/35" />
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-purple-300 shadow-[0_0_16px_#c084fc] mx-auto -mt-1.5" />
                </motion.div>
                <motion.div
                  className="absolute inset-5"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'linear' }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-fuchsia-300 shadow-[0_0_14px_#e879f9] mx-auto -mt-1" />
                </motion.div>
                <div className="w-10 h-10 rounded-full bg-purple-600/30 border border-purple-300/60 flex items-center justify-center text-purple-100">
                  <Orbit className="w-5 h-5" />
                </div>
              </div>
            )}

            {feature.id === 'usb-c' && (
              <div className="flex flex-col items-center gap-4 w-full max-w-xs">
                <div className="relative w-48 h-16 rounded-2xl border-2 border-purple-400/50 bg-[#0A0515] flex items-center justify-center overflow-hidden">
                  <motion.div
                    className="absolute inset-y-1.5 left-1.5 rounded-xl bg-gradient-to-r from-purple-700/70 via-violet-500/80 to-fuchsia-400/70"
                    animate={{ width: ['18%', '92%', '18%'] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <span className="relative z-10 text-xs font-bold tracking-widest uppercase text-white">
                    USB-C Fast Charge
                  </span>
                </div>
                <span className="text-xs text-purple-200/70 tabular-nums">
                  5 min charge = 1 hour listening
                </span>
              </div>
            )}

            {feature.id === 'battery' && (
              <div className="flex items-center gap-6">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="rgba(168,85,247,0.2)"
                      strokeWidth="8"
                      fill="none"
                    />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#C084FC"
                      strokeWidth="8"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray="251.2"
                      initial={{ strokeDashoffset: 251.2 }}
                      animate={{ strokeDashoffset: 48 }}
                      transition={{ duration: 1.1, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-display text-xl font-bold text-white tabular-nums">
                      30h
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-purple-200/70">
                      Case
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-purple-100/80 tabular-nums">
                  <div>
                    <span className="font-semibold text-white">6.0 hrs</span> ANC Playback
                  </div>
                  <div>
                    <span className="font-semibold text-white">24.0 hrs</span> Case Reserve
                  </div>
                </div>
              </div>
            )}

            {feature.id === 'lightweight' && (
              <div className="relative flex flex-col items-center gap-3">
                <motion.div
                  animate={{ y: [-6, 6, -6] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-24 h-24 rounded-full border border-purple-300/45 bg-gradient-to-br from-purple-500/25 to-transparent flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.3)]"
                >
                  <Feather className="w-10 h-10 text-purple-200" />
                </motion.div>
                <span className="text-xs text-purple-200/75 tabular-nums">
                  Balanced 5.3g Ergonomic Contour
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-10 border-t border-purple-300/15 pt-5">
        <h3 className="font-display text-xl font-bold text-white">{feature.title}</h3>
        <p className="mt-2 text-sm text-purple-100/75 leading-relaxed">{feature.description}</p>
      </div>
    </div>
  );
};

export const FeaturesSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(TECH_FEATURES[0].id);
  const activeFeature = TECH_FEATURES.find((f) => f.id === selectedId) ?? TECH_FEATURES[0];

  return (
    <section
      id="features"
      className="scroll-mt-16 relative py-24 lg:py-32 bg-[#06030C] border-t border-purple-300/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 w-[480px] h-[480px] rounded-full bg-purple-700/15 blur-[140px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 features-header">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.26em] uppercase text-purple-300/85 mb-3">
              Engineered From The Core
            </p>
            <h2 className="font-display font-bold tracking-tight text-white text-[clamp(2rem,4vw,3.25rem)] leading-[1.08]">
              Six acoustic breakthroughs. Zero compromises.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-purple-100/70 max-w-md leading-relaxed">
            Select or hover any capability below to inspect its live acoustic response and
            engineering specifications.
          </p>
        </div>

        {/* 12-Column Interactive Split: 7 Cols Glassmorphism Feature Cards + 5 Cols Live Visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch features-grid">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TECH_FEATURES.map((feature) => {
              const Icon = ICON_MAP[feature.iconName];
              const isSelected = selectedId === feature.id;

              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => setSelectedId(feature.id)}
                  onMouseEnter={() => setSelectedId(feature.id)}
                  className={`feature-card group text-left rounded-2xl p-5 sm:p-6 transition-all duration-200 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#1B0E33] via-[#130926] to-[#0D061A] border-purple-400/55 shadow-[0_12px_40px_rgba(147,51,234,0.24)]'
                      : 'bg-[#0E071B]/85 border-purple-300/12 hover:border-purple-400/35 hover:bg-[#130A24]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 ${
                        isSelected
                          ? 'border-purple-300/55 bg-purple-500/20 text-purple-200 shadow-[0_0_22px_rgba(168,85,247,0.45)]'
                          : 'border-purple-400/25 bg-purple-950/50 text-purple-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <span className="text-[11px] font-medium tracking-wider uppercase text-purple-300/80 tabular-nums">
                      {feature.metric}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-white tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="mt-1.5 text-xs sm:text-sm text-purple-100/70 leading-relaxed line-clamp-2">
                    {feature.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <FeatureVisualStage feature={activeFeature} />
          </div>
        </div>
      </div>
    </section>
  );
};
