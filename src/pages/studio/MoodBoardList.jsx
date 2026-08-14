import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Loader from '../../components/Loader';
import DashboardLayout from '../../components/DashboardLayout';

const STATUS_STYLES = {
  draft: 'bg-line-dark text-parchment/70',
  in_review: 'bg-brass/20 text-brass-bright',
  approved: 'bg-sage/25 text-sage',
  locked: 'bg-brass text-espresso font-semibold',
};

const HEADER_COPY = {
  client: { label: 'Studio', title: 'Your mood boards.' },
  designer: { label: 'Studio', title: 'Assigned mood boards.' },
  admin: { label: 'Studio', title: 'All mood boards.' },
};

export default function MoodBoardList() {
  const role = localStorage.getItem('dama_role');
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ?client=<username> — set when arriving from the admin dashboard's
  // Clients panel. There's no server-side filter for this (studio/views.py's
  // mood_board_list ignores query params entirely, admin just gets
  // MoodBoard.objects.all()), so this filters the already-fetched list
  // client-side rather than needing a backend change.
  const [searchParams, setSearchParams] = useSearchParams();
  const clientFilter = searchParams.get('client');

  useEffect(() => {
    apiFetch('/api/v2/studio/moodboards/')
      .then(setBoards)
      .catch(() => setError('Could not load mood boards.'))
      .finally(() => setLoading(false));
  }, []);

  const showClientTag = role === 'designer' || role === 'admin';
  const copy = HEADER_COPY[role] || HEADER_COPY.client;

  const visibleBoards = clientFilter
    ? boards.filter((b) => b.client_username === clientFilter)
    : boards;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-parchment">
        <header className="bg-espresso pt-16 min-[861px]:pt-8 pb-6 border-b border-line-dark">
          <div className="container-site">
            <p className="label text-brass-bright !text-[0.62rem] !tracking-[0.16em] mb-1">{copy.label}</p>
            <h1 className="font-display text-[clamp(1.4rem,2.6vw,1.9rem)] text-parchment">
              {clientFilter ? `Boards for ${clientFilter}.` : copy.title}
            </h1>
            {clientFilter && (
              <button
                onClick={() => setSearchParams({})}
                className="label text-parchment/50 hover:text-parchment/80 mt-2"
              >
                × Clear filter
              </button>
            )}
          </div>
        </header>

        <div className="container-site py-12">
          {loading && <Loader label="Loading mood boards…" />}
          {error && <p className="text-red-700 py-8 text-center">{error}</p>}

          {!loading && !error && visibleBoards.length === 0 && (
            <p className="text-ink/60 py-8 text-center">
              {clientFilter
                ? `${clientFilter} doesn't have any mood boards yet.`
                : role === 'designer'
                ? 'No boards assigned to you yet.'
                : "No mood boards yet — once a designer sets one up with you, it'll show up here."}
            </p>
          )}

          {!loading && !error && visibleBoards.length > 0 && (
            <div className="grid grid-cols-1 min-[641px]:grid-cols-2 min-[961px]:grid-cols-3 gap-6">
              {visibleBoards.map((board) => (
                <Link
                  key={board.id}
                  to={`/studio/moodboards/${board.id}`}
                  className="block border border-line rounded-lg p-6 bg-white/40 hover:border-walnut transition-colors"
                >
                  <span
                    className={`inline-block label !normal-case !tracking-normal rounded-full px-3 py-1 mb-4 ${
                      STATUS_STYLES[board.status] || 'bg-line-dark text-parchment/70'
                    }`}
                  >
                    {board.status.replace('_', ' ')}
                  </span>
                  <h2 className="font-display text-xl text-ink mb-1.5">{board.title}</h2>
                  {showClientTag && board.client_username && (
                    <p className="label text-walnut mb-1.5">Client: {board.client_username}</p>
                  )}
                  {board.description && (
                    <p className="text-ink/60 text-sm line-clamp-2">{board.description}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}