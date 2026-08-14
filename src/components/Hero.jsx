import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SwatchRail from './SwatchRail';
import StartProjectModal from './StartProjectModal';

gsap.registerPlugin(ScrollTrigger);

const easeOut = 'ease-[cubic-bezier(0.16,1,0.3,1)]';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1774200981075-a728eaaa3824?auto=format&fit=crop&w=1920&q=80';

export default function Hero() {
  const [loaded, setLoaded] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const sectionRef = useRef(null);
  const imageWrapRef = useRef(null);
  const scrimRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 120);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(imageWrapRef.current, {
        scale: 1.15,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(scrimRef.current, {
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] flex items-end overflow-hidden bg-espresso"
    >
      <div ref={imageWrapRef} className="absolute inset-0 will-change-transform">
        <img
          className="w-full h-full object-cover"
          src={HERO_IMAGE}
          alt="A warmly lit, Japandi-style living room"
        />
      </div>

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(44,42,38,0.4) 0%, rgba(44,42,38,0.12) 32%, rgba(44,42,38,0.42) 68%, rgba(44,42,38,0.8) 100%)',
        }}
      />

      <div
        ref={scrimRef}
        className="absolute inset-0 bg-espresso opacity-0"
      />

      <div className="container-site relative z-[1] w-full pt-28 sm:pt-36 pb-[clamp(3rem,6vw,4.5rem)]">
        <p
          className={`label text-brass-bright mb-5 transition-all duration-700 ${easeOut} ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[10px]'
          }`}
        >
          Nairobi · Interior Design Studio
        </p>

        <h1 className="text-parchment text-[clamp(2.6rem,7vw,5.5rem)] leading-[1.02] font-normal max-w-[16ch]">
          <span
            className={`block overflow-hidden transition-all duration-[900ms] ${easeOut} ${
              loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'
            }`}
          >
            Your room,
          </span>

          <span
            className={`block overflow-hidden italic text-brass-bright transition-all duration-[900ms] delay-[100ms] ${easeOut} ${
              loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'
            }`}
          >
            reimagined
          </span>

          <span
            className={`block overflow-hidden transition-all duration-[900ms] delay-[200ms] ${easeOut} ${
              loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'
            }`}
          >
            before a wall moves.
          </span>
        </h1>

        <p
          className={`mt-7 max-w-[42ch] text-[1.1rem] text-parchment/90 transition-all duration-[800ms] delay-[400ms] ${easeOut} ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[14px]'
          }`}
        >
          We pair you with a designer, visualize the finished room before anything is
          ordered, and handle the renovation start to finish — from first sketch to
          final coat.
        </p>

        <div
          className={`mt-10 flex gap-5 flex-wrap items-center transition-all duration-[800ms] delay-[400ms] ${easeOut} ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[14px]'
          }`}
        >
          <button
            type="button"
            onClick={() => setStartMenuOpen(true)}
            className="bg-brass text-espresso font-semibold px-8 py-4 rounded text-[0.95rem] transition-all hover:bg-brass-bright hover:-translate-y-px"
          >
            Start Your Project
          </button>

          <a
            href="#process"
            className="text-parchment text-[0.95rem] border-b border-line-dark pb-0.5 transition-colors hover:border-parchment"
          >
            See how it works ↓
          </a>
        </div>

        <div
          className={`mt-14 sm:mt-10 pt-8 border-t border-line-dark transition-all duration-[800ms] delay-[550ms] ${easeOut} ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[14px]'
          }`}
        >
          <p className="label text-parchment/55 mb-4">
            Materials from a recent project
          </p>

          <SwatchRail tone="dark" />
        </div>
      </div>

      <StartProjectModal
        open={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
      />
    </section>
  );
}