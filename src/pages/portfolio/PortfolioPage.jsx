import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://telvo.alwaysdata.net';

const ROOM_TYPES = [
  { value: '', label: 'All' },
  { value: 'living_room', label: 'Living Room' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'full_home', label: 'Full Home' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'outdoor', label: 'Outdoor' },
];

export default function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProjects() {
      setLoading(true);
      setError('');
      try {
        const query = activeFilter ? `?room_type=${activeFilter}` : '';
        const response = await fetch(
          `${API_BASE_URL}/api/v2/portfolio/projects/${query}`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error('Failed to load portfolio.');
        const data = await response.json();
        setProjects(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Could not load the portfolio right now. Is the backend running?');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
    return () => controller.abort();
  }, [activeFilter]);

  return (
    <div className="min-h-screen bg-parchment">
      <header className="bg-espresso pt-28 min-[861px]:pt-36 pb-10 min-[861px]:pb-14">
        <div className="container-site">
          <p className="label text-brass-bright mb-3">Our Work</p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.25rem)] text-parchment max-w-[18ch] mb-8">
            Rooms we've brought to life.
          </h1>

          <div className="flex flex-wrap gap-2.5">
            {ROOM_TYPES.map((type) => (
              <button
                key={type.value}
                onClick={() => setActiveFilter(type.value)}
                className={`rounded-full border px-4.5 py-2 text-sm transition-all ${
                  activeFilter === type.value
                    ? 'bg-brass border-brass text-espresso font-semibold'
                    : 'bg-transparent border-line-dark text-parchment/75 hover:text-parchment hover:border-brass-bright'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="container-site">
        {loading && (
          <div className="text-ink">
            <Loader label="Loading projects…" />
          </div>
        )}
        {error && (
          <p className="py-16 text-center text-red-700">{error}</p>
        )}
        {!loading && !error && projects.length === 0 && (
          <p className="py-16 text-center text-ink/60">
            No published projects yet for this category.
          </p>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="grid grid-cols-1 min-[561px]:grid-cols-2 min-[961px]:grid-cols-3 gap-6 min-[961px]:gap-8 py-10 min-[961px]:py-16">
            {projects.map((project) => (
              <article className="group" key={project.id}>
                <div className="aspect-[4/5] overflow-hidden rounded-sm bg-espresso-soft">
                  {project.cover_image ? (
                    <img
                      src={
                        project.cover_image.startsWith('http')
                          ? project.cover_image
                          : `${API_BASE_URL}${project.cover_image}`
                      }
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-walnut to-espresso opacity-40" />
                  )}
                </div>
                <div className="flex justify-between items-baseline mt-3.5">
                  <h3 className="font-display text-lg font-medium text-ink">{project.title}</h3>
                  <span className="label text-walnut">{project.style_tag}</span>
                </div>
                {project.location && (
                  <p className="text-sm text-ink/55 mt-1">{project.location}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
