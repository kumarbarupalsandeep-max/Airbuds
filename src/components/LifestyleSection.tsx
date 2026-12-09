import React, { useState } from 'react';
import { VolumeX, Waves, Sparkles } from 'lucide-react';
import { LifestyleHalo3D } from './LifestyleHalo3D';

type AncMode = 'anc' | 'transparency' | 'adaptive';

const ANC_MODES: {
  id: AncMode;
  label: string;
  metric: string;
  summary: string;
  icon: typeof VolumeX;
}[] = [
  {
    id: 'anc',
    label: 'Noise Cancellation',
    metric: '-48 dB Acoustic Isolation',
    summary:
      'Dual microphones and real-time acoustic algorithms cancel external rumble up to twice as effectively.',
    icon: VolumeX,
  },
  {
    id: 'adaptive',
    label: 'Adaptive Audio',
    metric: 'Dynamic 48 kHz Blending',
    summary:
      'Continuously tailors noise control as your surroundings shift, keeping important voices crystal clear.',
    icon: Sparkles,
  },
  {
    id: 'transparency',
    label: 'Transparency',
    metric: 'Zero-Latency Pass-Through',
    summary:
      'Lets outside sound filter in naturally so you stay effortlessly connected to the world around you.',
    icon: Waves,
  },
];

export const LifestyleSection: React.FC = () => {
  const [ancMode, setAncMode] = useState<AncMode>('anc');
  const [imgError, setImgError] = useState(false);
  const activeMode = ANC_MODES.find((m) => m.id === ancMode) ?? ANC_MODES[0];

  return (
    <section
      id="experience"
      className="scroll-mt-16 relative min-h-[85vh] lg:min-h-screen w-full overflow-hidden bg-[#06030C] border-t border-purple-300/10 flex items-center"
    >
      {/* Full-screen Cinematic Portrait Canvas with smooth radial fade into #06030C */}
      <div className="absolute inset-0 z-0 overflow-hidden flex justify-end">
        {!imgError ? (
          <img
            src="/assets/lifestyle-portrait.png"
            alt="Listener experiencing pure music with lavender AirPods Pro"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={{
              maskImage:
                'radial-gradient(ellipse 68% 76% at 64% 42%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0) 82%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 68% 76% at 64% 42%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0) 82%)',
            }}
            className="lifestyle-parallax w-full lg:w-[76%] h-full object-cover object-[72%_22%] scale-105 opacity-95"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-950/60 via-[#090414] to-[#06030C]" />
        )}

        {/* Smooth directional scrim for guaranteed WCAG text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#06030C] via-[#06030C]/75 lg:via-[#06030C]/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#06030C] via-transparent to-[#06030C]/65"
        />
      </div>

      {/* Real-time 3D Glowing Circular Ring & Particle Atmosphere */}
      <LifestyleHalo3D ancMode={ancMode} />

      {/* Foreground Semantic Editorial Typography & Interactive ANC Mode Selector */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-8 py-20 lg:py-28">
        <div className="max-w-xl lifestyle-reveal">
          <p className="text-xs font-semibold tracking-[0.26em] uppercase text-purple-300/85 mb-4">
            Acoustic Immersion
          </p>

          <h2 className="font-display font-bold tracking-tight leading-[1.02] text-white text-[clamp(2.25rem,4.5vw,3.75rem)]">
            NO NOISE.
            <span className="block italic font-medium text-transparent bg-gradient-to-r from-purple-300 via-violet-300 to-fuchsia-300 bg-clip-text my-1.5">
              Just You
            </span>
            <span className="block text-xl sm:text-2xl font-semibold tracking-[0.16em] text-purple-100/90 mt-2">
              AND YOUR MUSIC.
            </span>
          </h2>

          <p className="mt-6 text-base text-purple-100/75 leading-relaxed max-w-md">
            Step inside a quiet sanctuary sculpted by real-time computational audio. Hear every
            breath, string resonance, and sub-bass transient with zero external distraction.
          </p>

          {/* Interactive Listening Mode Control */}
          <div className="mt-8 p-5 rounded-2xl bg-[#0D071A]/90 border border-purple-400/20 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#06030C]/80 border border-purple-300/10">
              {ANC_MODES.map((mode) => {
                const Icon = mode.icon;
                const active = ancMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setAncMode(mode.id)}
                    className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-purple-600 to-violet-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                        : 'text-purple-200/70 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-1">
              <div className="text-xs font-semibold tracking-wider uppercase text-purple-300 tabular-nums">
                {activeMode.metric}
              </div>
              <p className="text-sm text-purple-100/75 leading-relaxed">{activeMode.summary}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
