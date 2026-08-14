/**
 * Dedicated video carousel — sits above Hero.jsx at the very top of the
 * landing page. Same restrained language as the rest of the site (slow
 * silent crossfade, no dots/arrows, one thin progress line), but built
 * specifically to hold multiple video slides.
 *
 * Only VIDEO_SLIDES[0] is a real file today (/hero-placeholder.mp4, itself
 * a placeholder gradient per the project handoff doc). Slides 1-3 point at
 * files that don't exist yet under /videos/ — drop the real .mp4 files
 * into public/videos/ with these exact names and they'll just start
 * playing; no code changes needed. Until then, this component detects the
 * failed loads and quietly skips those slides in rotation instead of
 * showing a broken video box.
 */
import { useEffect, useRef, useState } from 'react';

const SLIDE_DURATION_MS = 7000;

const VIDEO_SLIDES = [
  {
    src: '/videos/sitting-walkthrough.mp4',
    poster: '/hero-placeholder-poster.jpg',
    room: 'Living Room',
  },
  {
    // Not yet supplied — add public/videos/kitchen-walkthrough.mp4
    src: '/videos/kitchen-walkthrough.mp4',
    poster: null,
    room: 'Kitchen',
  },
  {
    // Not yet supplied — add public/videos/bedroom-walkthrough.mp4
    src: '/videos/bedroom-walkthrough.mp4',
    poster: null,
    room: 'Bedroom',
  },
  {
    // Not yet supplied — add public/videos/bathroom-walkthrough.mp4
    src: '/videos/bathroom-walkthrough.mp4',
    poster: null,
    room: 'Bathroom',
  },
];

export default function VideoCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [brokenSlides, setBrokenSlides] = useState(() => new Set());
  const timerRef = useRef(null);
  const progressRef = useRef(null);

  const nextWorkingIndex = (from) => {
    for (let step = 1; step <= VIDEO_SLIDES.length; step++) {
      const candidate = (from + step) % VIDEO_SLIDES.length;
      if (!brokenSlides.has(candidate)) return candidate;
    }
    return from; // everything broken — stay put rather than loop forever
  };

  const handleVideoError = (index) => {
    setBrokenSlides((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
    if (index === active) {
      setActive((i) => nextWorkingIndex(i));
    }
  };

  useEffect(() => {
    if (paused || brokenSlides.size >= VIDEO_SLIDES.length) return;

    if (progressRef.current) {
      progressRef.current.style.transition = 'none';
      progressRef.current.style.width = '0%';
      requestAnimationFrame(() => {
        if (!progressRef.current) return;
        progressRef.current.style.transition = `width ${SLIDE_DURATION_MS}ms linear`;
        progressRef.current.style.width = '100%';
      });
    }

    timerRef.current = setTimeout(() => {
      setActive((i) => nextWorkingIndex(i));
    }, SLIDE_DURATION_MS);

    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, brokenSlides]);

  if (brokenSlides.size >= VIDEO_SLIDES.length) {
    // All slides failed (e.g. fresh checkout, no video files present at all yet) —
    // collapse gracefully instead of showing a stack of broken video boxes.
    return null;
  }

  return (
    <section
      id="top"
      className="relative h-[80vh] min-h-[440px] overflow-hidden bg-espresso"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {VIDEO_SLIDES.map((s, i) => (
        <div
          key={s.src}
          className="absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
          style={{ opacity: i === active ? 1 : 0, pointerEvents: i === active ? 'auto' : 'none' }}
        >
          <video
            className="absolute inset-0 w-full h-full object-cover"
            src={s.src}
            poster={s.poster || undefined}
            autoPlay
            muted
            loop
            playsInline
            onError={() => handleVideoError(i)}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(44,42,38,0.35) 0%, rgba(44,42,38,0.05) 40%, rgba(44,42,38,0.7) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 px-edge pb-8">
            <p className="label text-brass-bright">{s.room}</p>
          </div>
        </div>
      ))}

      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-parchment/10">
        <div ref={progressRef} className="h-full bg-brass-bright/70" style={{ width: '0%' }} />
      </div>
    </section>
  );
}