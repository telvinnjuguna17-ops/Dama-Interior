import { useScrollReveal } from '../hooks/useScrollReveal';
import SwatchRail from './SwatchRail';

const PHASES = [
  {
    tag: 'Phase — Concept',
    title: 'Mood board',
    copy: 'You and your designer build a shared mood board — real swatches, real materials, a real budget. This is where the idea stops being vague.',
  },
  {
    tag: 'Phase — Visualize',
    title: 'AI room render',
    copy: 'Before anything is ordered, we generate a photo-real preview of your actual room in the style you chose — not a stock photo, your room.',
  },
  {
    tag: 'Phase — Execute',
    title: 'Book & build',
    copy: 'Approve the concept, pay securely by M-Pesa, and we schedule the crew. You track the whole build from one place.',
  },
];

export default function Process() {
  const headingRef = useScrollReveal();

  return (
    <section id="process" className="py-section bg-linen">
      <div className="container-site">
        <div ref={headingRef} className="reveal max-w-[34ch] mb-[clamp(2.5rem,6vw,4rem)]">
          <p className="label">How a room gets remade</p>
          <h2 className="text-[clamp(1.9rem,3.5vw,2.75rem)] mt-3">
            Three phases. No surprises.
          </h2>
        </div>

        <div className="grid grid-cols-1 min-[861px]:grid-cols-3 gap-8 min-[861px]:gap-10">
          {PHASES.map((phase, i) => (
            <ProcessCard key={phase.title} phase={phase} index={i} />
          ))}
        </div>

        <div className="mt-[clamp(3rem,6vw,4.5rem)] pt-10 border-t border-line">
          <SwatchRail tone="light" />
        </div>
      </div>
    </section>
  );
}

function ProcessCard({ phase, index }) {
  const ref = useScrollReveal();
  return (
    <div
      ref={ref}
      className="reveal border-t border-line pt-7"
      style={{ transitionDelay: `${index * 0.1}s` }}
    >
      <span className="label text-walnut">{phase.tag}</span>
      <h3 className="text-2xl mt-3.5">{phase.title}</h3>
      <p className="mt-3.5 text-ink/75 leading-relaxed max-w-[34ch]">{phase.copy}</p>
    </div>
  );
}
