import { useScrollReveal } from '../hooks/useScrollReveal';
import SwatchRail from './SwatchRail';

export default function Footer() {
  const ref = useScrollReveal();

  return (
    <footer id="contact" className="bg-espresso pt-section pb-10">
      <div className="container-site">
        <div ref={ref} className="reveal max-w-[44ch]">
          <p className="label text-brass-bright">Start your project</p>
          <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] text-parchment mt-3.5 leading-[1.08]">
            Tell us about the room.
            <br />
            We'll take it from there.
          </h2>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <a
              href="mailto:studio@damainteriors.co.ke"
              className="bg-brass text-espresso font-semibold px-8 py-4 rounded text-[0.95rem] transition-all hover:bg-brass-bright hover:-translate-y-px"
            >
              studio@damainteriors.co.ke
            </a>
            <a
              href="tel:+254700000000"
              className="text-parchment text-[0.95rem] border-b border-line-dark pb-0.5 transition-colors hover:border-parchment"
            >
              +254 700 000 000
            </a>
          </div>
        </div>

        <div className="mt-[clamp(3.5rem,7vw,5.5rem)] pt-9 border-t border-line-dark">
          <SwatchRail tone="dark" />
        </div>

        <div className="mt-12 pt-6 border-t border-line-dark flex flex-wrap gap-3 min-[641px]:gap-6 justify-between flex-col min-[641px]:flex-row">
          <span className="label text-parchment/55">DamaInteriors · Nairobi</span>
          <span className="label text-parchment/55">
            © {new Date().getFullYear()} — Design, visualize, build.
          </span>
        </div>
      </div>
    </footer>
  );
}
