import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Loader from '../../components/Loader';
import DashboardLayout from '../../components/DashboardLayout';

export default function DesignerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/v2/dashboards/designer/')
      .then(setData)
      .catch(() => setError('Could not load your dashboard.'));
  }, []);

  if (error) return <DashboardLayout><p className="text-red-700 text-center py-16">{error}</p></DashboardLayout>;
  if (!data) return <DashboardLayout><Loader label="Loading your dashboard…" /></DashboardLayout>;

  return (
    <DashboardLayout>
    <div className="min-h-screen bg-parchment">
      <header className="bg-espresso pt-16 min-[861px]:pt-8 pb-6 border-b border-line-dark">
        <div className="container-site">
          <p className="flex items-baseline gap-2 mb-1">
            <span className="label text-brass-bright !text-[0.62rem] !tracking-[0.16em]">Welcome back</span>
            <span className="font-display italic text-parchment/90 text-[0.95rem]">{data.profile.username}</span>
          </p>
          <h1 className="font-display text-[clamp(1.4rem,2.6vw,1.9rem)] text-parchment">
            Your assignments.
          </h1>
        </div>
      </header>

      <div className="container-site py-12">
        <div className="grid grid-cols-3 gap-5 mb-12">
          <Stat label="Assigned boards" value={data.overview.assigned_boards_count} />
          <Stat label="Pending renders" value={data.overview.pending_renders_count} />
          <Stat label="Upcoming bookings" value={data.overview.upcoming_bookings_count} />
        </div>

        <div className="grid grid-cols-1 min-[901px]:grid-cols-2 gap-12">
          <section>
            <h2 className="label text-walnut mb-4">Assigned mood boards</h2>
            <div className="flex flex-col gap-3">
              {data.assigned_mood_boards.map((b) => (
                <Link
                  key={b.id}
                  to={`/studio/moodboards/${b.id}`}
                  className="border border-line rounded-lg p-4 bg-white/40 hover:border-walnut transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-ink font-medium">{b.title}</span>
                    <span className="label text-walnut">{b.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-ink/50 text-sm mt-1">Client: {b.client_username}</p>
                </Link>
              ))}
              {data.assigned_mood_boards.length === 0 && (
                <p className="text-ink/50 text-sm">No boards assigned yet.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="label text-walnut mb-4">Pending renders</h2>
            <div className="flex flex-col gap-3">
              {data.pending_renders.map((r) => (
                <div key={r.id} className="border border-line rounded-lg p-4 bg-white/40">
                  <span className="text-ink font-medium">{r.mood_board_title}</span>
                  <p className="text-ink/50 text-sm mt-1">Status: {r.status}</p>
                </div>
              ))}
              {data.pending_renders.length === 0 && (
                <p className="text-ink/50 text-sm">Nothing generating right now.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
}

function Stat({ label, value }) {
  return (
    <div className="border border-line rounded-lg p-5 bg-white/40 text-center">
      <p className="font-display text-3xl text-ink mb-1">{value}</p>
      <p className="label text-walnut">{label}</p>
    </div>
  );
}