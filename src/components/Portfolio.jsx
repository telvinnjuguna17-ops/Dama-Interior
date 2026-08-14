import { useScrollReveal } from '../hooks/useScrollReveal';

const PROJECTS = [
  {
    room: 'Living Room',
    style: 'Japandi Warm',
    image: 'https://images.unsplash.com/photo-1774200981075-a728eaaa3824?auto=format&fit=crop&w=1200&q=80',
  },
  {
    room: 'Kitchen',
    style: 'Modern Rustic',
    image: 'https://images.unsplash.com/photo-1764526624453-db32c24eca55?auto=format&fit=crop&w=1200&q=80',
  },
  {
    room: 'Bedroom',
    style: 'Quiet Minimal',
    image: 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    room: 'Bathroom',
    style: 'Spa Neutral',
    image: 'https://images.unsplash.com/photo-1753605788101-04d1e653e74a?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function Portfolio() {
  const headingRef = useScrollReveal();

  return (
    <section id="portfolio" className="py-section bg-parchment">
      <div className="container-site">
        <div ref={headingRef} className="reveal max-w-[34ch] mb-[clamp(2.5rem,6vw,4rem)]">
          <p className="label">Recent work</p>
          <h2 className="text-[clamp(1.9rem,3.5vw,2.75rem)] mt-3">
            A few rooms we've reimagined.
          </h2>
        </div>

        <div className="grid grid-cols-1 min-[761px]:grid-cols-2 gap-6 min-[761px]:gap-8">
          {PROJECTS.map((p, i) => (
            <ProjectTile key={p.room} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectTile({ project, index }) {
  const ref = useScrollReveal();
  const isFirst = index === 0;
  return (
    <div
      ref={ref}
      className={`reveal group block ${isFirst ? 'min-[761px]:row-span-2' : ''}`}
      style={{ transitionDelay: `${(index % 2) * 0.1}s` }}
    >
      <div
        className={`overflow-hidden rounded-sm bg-espresso-soft ${
          isFirst ? 'aspect-[4/6.4]' : 'aspect-[4/5]'
        }`}
      >
        <img
          src={project.image}
          alt={`${project.room} — ${project.style}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
        />
      </div>
      <div className="flex justify-between items-baseline mt-3.5">
        <span className="font-display text-[1.15rem] text-ink">{project.room}</span>
        <span className="label text-walnut">{project.style}</span>
      </div>
    </div>
  );
}
