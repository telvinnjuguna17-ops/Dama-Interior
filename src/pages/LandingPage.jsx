import { useEffect, useState } from 'react';
import Nav from '../components/Nav';
import VideoCarousel from '../components/VideoCarousel';
import Hero from '../components/Hero';
import MaterialCarousel3D from '../components/MaterialCarousel3D';
import Process from '../components/Process';
import Portfolio from '../components/Portfolio';
import Footer from '../components/Footer';
import StartProjectModal from '../components/StartProjectModal';

export default function LandingPage() {
  const [floatingVisible, setFloatingVisible] = useState(false);
  const [floatingDismissed, setFloatingDismissed] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [startMenuCopy, setStartMenuCopy] = useState({
    eyebrow: 'Start your project',
    heading: 'How would you like to begin?',
  });

  const openStudioPrompt = () => {
    setStartMenuCopy({
      eyebrow: 'Studio',
      heading: 'Would you like to create your own mood board? Sign in or log in if you already have an account.',
    });
    setStartMenuOpen(true);
  };

  useEffect(() => {
    const timer = setTimeout(() => setFloatingVisible(true), 4500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = document.getElementById('top');
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showFloating = floatingVisible && !floatingDismissed && !heroInView;

  return (
    <div>
      <Nav onStudioClick={openStudioPrompt} />
      <main>
        <VideoCarousel />
        <Hero />
        <MaterialCarousel3D />
        <Process />
        <Portfolio />
      </main>
      <Footer />

      {showFloating && (
        <div className="fixed left-1/2 bottom-10 z-50 -translate-x-1/2 bg-espresso border border-line-dark rounded-lg px-7 py-5 flex items-center gap-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] animate-floatIn max-[560px]:left-4 max-[560px]:right-4 max-[560px]:translate-x-0 max-[560px]:flex-col max-[560px]:items-stretch max-[560px]:text-center">
          <button
            className="absolute -top-2.5 -right-2.5 w-[26px] h-[26px] rounded-full bg-parchment text-espresso border-none text-base leading-none flex items-center justify-center"
            onClick={() => setFloatingDismissed(true)}
            aria-label="Dismiss"
          >
            ×
          </button>
          <p className="text-parchment text-[0.95rem] whitespace-nowrap max-[560px]:whitespace-normal">
            Ready when you are.
          </p>
          <button
            className="bg-brass text-espresso font-semibold px-6 py-3 rounded text-[0.9rem] transition-colors hover:bg-brass-bright"
            onClick={() => {
              setStartMenuCopy({
                eyebrow: 'Start your project',
                heading: 'How would you like to begin?',
              });
              setStartMenuOpen(true);
            }}
          >
            Let's Get Started
          </button>
        </div>
      )}

      <StartProjectModal
        open={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
        eyebrow={startMenuCopy.eyebrow}
        heading={startMenuCopy.heading}
      />
    </div>
  );
}