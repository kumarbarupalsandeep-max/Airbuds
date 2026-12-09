import React, { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FinishId } from './types/product';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LifestyleSection } from './components/LifestyleSection';
import { FeaturesSection } from './components/FeaturesSection';
import { ShopModal } from './components/ShopModal';

const ShowcaseSection = React.lazy(() =>
  import('./components/ShowcaseSection').then((m) => ({ default: m.ShowcaseSection })),
);
const FinalCtaSection = React.lazy(() =>
  import('./components/FinalCtaSection').then((m) => ({ default: m.FinalCtaSection })),
);

gsap.registerPlugin(ScrollTrigger);

const SectionLoader: React.FC<{ label: string }> = ({ label }) => (
  <div className="py-32 flex flex-col items-center justify-center bg-[#06030C] border-t border-purple-300/10">
    <div className="w-10 h-10 rounded-full border-2 border-purple-500/20 border-t-purple-400 animate-spin" />
    <span className="mt-3 text-xs uppercase tracking-widest text-purple-200/60">{label}</span>
  </div>
);

export default function App() {
  const [finishId, setFinishId] = useState<FinishId>('lavender');
  const [isShopOpen, setIsShopOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroScrollProgressRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Hero subtle entrance lift
      gsap.from('.hero-stagger > *', {
        y: 14,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      // Hero 3D product rotates and lifts earbuds as user scrolls toward Lifestyle section
      ScrollTrigger.create({
        trigger: '#product',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          heroScrollProgressRef.current = self.progress;
        },
      });

      // Lifestyle section portrait subtle parallax
      gsap.to('.lifestyle-parallax', {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Lifestyle editorial entrance
      gsap.from('.lifestyle-reveal > *', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top 72%',
          once: true,
        },
      });

      // Features asymmetric bento entrance
      gsap.from('.feature-card', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.features-grid',
          start: 'top 78%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen bg-[#06030C] text-[#F5F2FF] relative">
      <Navbar onOpenShop={() => setIsShopOpen(true)} />

      <main>
        <HeroSection
          finishId={finishId}
          onSelectFinish={setFinishId}
          onOpenShop={() => setIsShopOpen(true)}
          scrollProgressRef={heroScrollProgressRef}
        />

        <LifestyleSection />

        <Suspense fallback={<SectionLoader label="Preparing 3D Earbuds Showcase" />}>
          <ShowcaseSection finishId={finishId} onSelectFinish={setFinishId} />
        </Suspense>

        <FeaturesSection />

        <Suspense fallback={<SectionLoader label="Preparing Final 3D Stage" />}>
          <FinalCtaSection
            finishId={finishId}
            onSelectFinish={setFinishId}
            onOpenShop={() => setIsShopOpen(true)}
          />
        </Suspense>
      </main>

      <ShopModal
        isOpen={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        finishId={finishId}
        onSelectFinish={setFinishId}
      />
    </div>
  );
}
