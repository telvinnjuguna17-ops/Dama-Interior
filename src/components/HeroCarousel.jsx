/**
 * Full-bleed background hero with a slow, silent auto-advancing crossfade —
 * deliberately NOT a swipeable/dotted/arrowed carousel. The restraint is the
 * point: one calm image or video fills the screen at a time, fading gently
 * into the next with no visible controls, no dots, no arrows. The only
 * indicator is a single thin progress line, easy to miss unless you're
 * looking for it.
 *
 * Only the first slide is a real video asset (/hero-placeholder.mp4 — per
 * the project handoff doc, this is a placeholder gradient, not real footage
 * yet). The rest are the same Unsplash photography already used in
 * Portfolio.jsx. Structured so dropping in more real video files later is a
 * one-line change per slide (kind: 'video', src: '...'), not a rebuild.
 */
import { useEffect, useRef, useState } from 'react';

const SLIDE_DURATION_MS = 7000;

const SLIDES = [
  {
    kind: 'video',
    src: '/hero-placeholder.mp4',
    poster: '/hero-placeholder-poster.jpg',
    room: 'Living Room',
    line: 'A room that finally feels finished.',
  },
  {
    kind: 'image',
    src: 'https://images.unsplash.com/photo-1774200981075-a728eaaa3824?auto=format&fit=crop&w=1600&q=80',
    room: 'Living Room',
    line: 'Japandi warmth, done properly.',
  },
  {
    kind: 'image',
    src: 'https://images.unsplash.com/photo-1764526624453-db32c24eca55?auto=format&fit=crop&w=1600&q=80',
    room: 'Kitchen',
    line: 'Built for the way you actually cook.',
  },
  {
    kind: 'image',
    src: 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?auto=format&fit=crop&w=1600&q=80',
    room: 'Bedroom',
    line: 'Quiet, considered, restful.',
  },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    if (paused) return;

    const start = Date.now();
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
      setActive((i) => (i + 1) % SLIDES.length);
    }, SLIDE_DURATION_MS);

    return () => {
      clearTimeout(timerRef.current);
      void start;
    };
  }, [active, paused]);

  return (
    <section
      className="relative h-[92vh] min-h-[560px] overflow-hidden"
      id="top"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SLIDES.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
          style={{ opacity: i === active ? 1 : 0, pointerEvents: i === active ? 'auto' : 'none' }}
        >
          {s.kind === 'video' ? (
            <video
              className="absolute inset-0 w-full h-full object-cover"
              src={s.src}
              poster={s.poster}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={s.src}
              alt={s.room}
              className="absolute inset-0 w-full h-full object-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(44,42,38,0.45) 0%, rgba(44,42,38,0.05) 35%, rgba(44,42,38,0.15) 60%, rgba(44,42,38,0.85) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 px-edge pb-16">
            <p className="label text-brass-bright mb-3">{s.room}</p>
            <h1 className="font-display font-light text-parchment text-[clamp(1.9rem,5vw,3.6rem)] max-w-[18ch] leading-[1.1]">
              {s.line}
            </h1>
          </div>
        </div>
      ))}

      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-parchment/10">
        <div ref={progressRef} className="h-full bg-brass-bright/70" style={{ width: '0%' }} />
      </div>
    </section>
  );
}