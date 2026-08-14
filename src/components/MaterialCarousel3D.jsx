/**
 * A pure-CSS 3D rotating ring of material swatches — the "materials on
 * display" counterpart to SwatchRail's flat strip. Same swatch data model
 * (label + hex), just staged as a slow-spinning showcase instead of a
 * horizontal rail. No animation library: a rotateY ring driven entirely by
 * CSS keyframes (see .carousel-3d rules in index.css).
 */
import { useScrollReveal } from '../hooks/useScrollReveal';

const MATERIALS = [
  { label: 'Walnut', hex: '#8A7D6B' },
  { label: 'Brass', hex: '#A8875A' },
  { label: 'Linen', hex: '#F0ECE4' },
  { label: 'Sage', hex: '#8B968A' },
  { label: 'Espresso', hex: '#2C2A26' },
  { label: 'Parchment', hex: '#F7F5F0' },
  { label: 'Brass Bright', hex: '#C2A06A' },
  { label: 'Walnut Deep', hex: '#6B5F4F' },
];

export default function MaterialCarousel3D() {
  const headingRef = useScrollReveal();
  const n = MATERIALS.length;
  const angleStep = 360 / n;

  return (
    <section className="py-section bg-parchment overflow-hidden">
      <div className="container-site">
        <div ref={headingRef} className="reveal max-w-[34ch] mb-[clamp(2.5rem,6vw,4rem)]">
          <p className="label">Materials, in the round</p>
          <h2 className="text-[clamp(1.9rem,3.5vw,2.75rem)] mt-3">
            Every swatch, at a glance.
          </h2>
        </div>

        <div className="flex justify-center py-16">
          <div className="carousel-3d">
            {MATERIALS.map((m, i) => (
              <div
                key={m.hex}
                className="carousel-3d-item"
                style={{
                  transform: `translate(-50%, -50%) rotateY(${angleStep * i}deg) translateZ(180px)`,
                  animationDelay: `${-(i * (24 / n))}s`,
                }}
              >
                <div className="w-full h-[70%]" style={{ background: m.hex }} />
                <div className="px-2.5 py-2 flex-1 flex flex-col justify-end">
                  <span className="font-mono text-[0.65rem] tracking-[0.05em] text-espresso">
                    {m.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
