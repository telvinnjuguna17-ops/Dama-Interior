import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Loader from '../../components/Loader';
import DashboardLayout from '../../components/DashboardLayout';

export default function ClientDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const createFormRef = useRef(null);

  // Inline "Pay Now" flow for an upcoming booking (e.g. one an admin just
  // reactivated by re-quoting execution_fee after a cancellation). Only one
  // booking's pay form is open at a time, keyed by booking id.
  const [payingBookingId, setPayingBookingId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [payingNow, setPayingNow] = useState(false);
  const [payError, setPayError] = useState('');
  const pollRef = useRef(null);

  const loadDashboard = () => {
    return apiFetch('/api/v2/dashboards/client/')
      .then(setData)
      .catch(() => setError('Could not load your dashboard.'));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Poll while any upcoming booking has a payment awaiting M-Pesa confirmation,
  // same pattern as BookingDetail.jsx.
  useEffect(() => {
    const hasPending = data?.upcoming_bookings_list?.some((b) => b.has_pending_payment);

    if (hasPending && !pollRef.current) {
      pollRef.current = setInterval(async () => {
        await loadDashboard();
      }, 4000);
    }

    if (!hasPending && pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }

    return () => {
      if (!hasPending && pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [data]);

  const handlePayBooking = async (e, booking) => {
    e.preventDefault();
    const digits = phoneNumber.replace(/\D/g, '');
    const looksValid =
      (digits.startsWith('0') && digits.length === 10) ||
      (digits.startsWith('254') && digits.length === 12) ||
      ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9);
    if (!looksValid) {
      setPayError('Enter a valid Safaricom number, e.g. 0712345678 or 254712345678.');
      return;
    }
    setPayingNow(true);
    setPayError('');
    try {
      await apiFetch(`/api/v2/bookings/${booking.id}/payments/`, {
        method: 'POST',
        body: JSON.stringify({
          amount: booking.execution_fee,
          phone_number: phoneNumber,
        }),
      });
      setPhoneNumber('');
      setPayingBookingId(null);
      await loadDashboard();
    } catch (err) {
      setPayError(err.message || 'Could not initiate the payment.');
    } finally {
      setPayingNow(false);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    try {
      const board = await apiFetch('/api/v2/studio/moodboards/', {
        method: 'POST',
        body: JSON.stringify({ title: newTitle, description: newDescription }),
      });
      setNewTitle('');
      setNewDescription('');
      setShowCreate(false);
      navigate(`/studio/moodboards/${board.id}`);
    } catch (err) {
      setCreateError(err.message || 'Could not create mood board.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteBoard = async (id) => {
    if (!window.confirm('Delete this mood board? This cannot be undone.')) return;
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/`, { method: 'DELETE' });
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Could not delete mood board.');
    }
  };

  const handlePrimaryCta = () => {
    const total = data.overview.total_mood_boards;
    if (total === 0) {
      setShowCreate(true);
      requestAnimationFrame(() => {
        createFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    } else if (total === 1 && data.recent_mood_boards[0]) {
      navigate(`/studio/moodboards/${data.recent_mood_boards[0].id}`);
    } else {
      navigate('/studio/moodboards');
    }
  };

  if (error) return <DashboardLayout><p className="text-red-700 text-center py-16">{error}</p></DashboardLayout>;
  if (!data) return <DashboardLayout><Loader label="Loading your dashboard…" /></DashboardLayout>;

  const total = data.overview.total_mood_boards;
  const primaryCtaLabel =
    total === 0 ? 'Start Your Mood Board' : total === 1 ? 'Go to Your Mood Board' : 'View Your Mood Boards';

  return (
    <DashboardLayout>
    <div className="min-h-screen bg-parchment">
      <header className="bg-espresso pt-16 min-[861px]:pt-8 pb-6 border-b border-line-dark">
        <div className="container-site flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-baseline gap-2 mb-1">
              <span className="label text-brass-bright !text-[0.62rem] !tracking-[0.16em]">Welcome back</span>
              <span className="font-display italic text-parchment/90 text-[0.95rem]">{data.profile.username}</span>
            </p>
            <h1 className="font-display text-[clamp(1.4rem,2.6vw,1.9rem)] text-parchment">
              Your projects.
            </h1>
          </div>
          <button
            onClick={handlePrimaryCta}
            className="bg-brass text-espresso font-semibold px-5 py-2.5 rounded text-sm hover:bg-brass-bright transition-colors shrink-0"
          >
            {primaryCtaLabel}
          </button>
        </div>
      </header>

      <div className="container-site py-12">
        <div className="grid grid-cols-2 min-[641px]:grid-cols-4 gap-5 mb-12">
          <Stat label="Mood boards" value={data.overview.total_mood_boards} />
          <Stat label="Awaiting approval" value={data.overview.boards_awaiting_approval} />
          <Stat label="Approved" value={data.overview.approved_boards} />
          <Stat label="Upcoming bookings" value={data.overview.upcoming_bookings} />
        </div>

        <div className="grid grid-cols-1 min-[901px]:grid-cols-2 gap-12">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="label text-walnut">Recent mood boards</h2>
              <button
                onClick={() => setShowCreate((v) => !v)}
                className="label text-brass hover:text-brass-bright"
              >
                {showCreate ? 'Cancel' : '+ New mood board'}
              </button>
            </div>

            {showCreate && (
              <form
                ref={createFormRef}
                onSubmit={handleCreateBoard}
                className="border border-line rounded-lg p-5 bg-white/40 flex flex-col gap-3 mb-4"
              >
                {createError && (
                  <p className="text-red-700 text-sm">{createError}</p>
                )}
                <input
                  type="text"
                  placeholder="Title (e.g. Living room refresh)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="border border-line rounded px-3 py-2 text-sm bg-white"
                />
                <textarea
                  placeholder="Description (optional)"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={2}
                  className="border border-line rounded px-3 py-2 text-sm bg-white resize-none"
                />
                <button
                  type="submit"
                  disabled={creating}
                  className="bg-brass text-espresso font-semibold rounded py-2.5 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
                >
                  {creating ? 'Creating…' : 'Create Mood Board'}
                </button>
              </form>
            )}

            <div className="flex flex-col gap-3">
              {data.recent_mood_boards.map((b) => (
                <div
                  key={b.id}
                  className="border border-line rounded-lg p-4 bg-white/40 hover:border-walnut transition-colors flex justify-between items-center gap-3"
                >
                  <Link to={`/studio/moodboards/${b.id}`} className="flex-1 min-w-0">
                    <span className="text-ink font-medium block truncate">{b.title}</span>
                    <span className="label text-walnut">{b.status.replace('_', ' ')}</span>
                  </Link>
                  <button
                    onClick={() => handleDeleteBoard(b.id)}
                    aria-label={`Delete ${b.title}`}
                    className="text-red-700 hover:text-red-800 text-sm shrink-0"
                  >
                    Delete
                  </button>
                </div>
              ))}
              {data.recent_mood_boards.length === 0 && (
                <p className="text-ink/50 text-sm">No mood boards yet.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="label text-walnut mb-4">Upcoming bookings</h2>
            <div className="flex flex-col gap-3">
              {data.upcoming_bookings_list.map((b) => {
                const canPay =
                  b.status === 'pending_payment' &&
                  b.execution_fee !== null &&
                  b.execution_fee !== undefined &&
                  Number(b.execution_fee) > 0 &&
                  !b.has_completed_payment &&
                  !b.has_pending_payment;
                const formattedFee =
                  b.execution_fee !== null && b.execution_fee !== undefined
                    ? Number(b.execution_fee).toLocaleString('en-KE', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })
                    : null;

                return (
                  <div
                    key={b.id}
                    className="border border-line rounded-lg p-4 bg-white/40 hover:border-walnut transition-colors"
                  >
                    <Link to={`/bookings/${b.id}`} className="block">
                      <div className="flex justify-between items-center">
                        <span className="text-ink font-medium">{b.mood_board_title}</span>
                        <span className="label text-walnut">{b.status.replace('_', ' ')}</span>
                      </div>
                      <p className="text-ink/50 text-sm mt-1">
                        {new Date(b.scheduled_date).toLocaleDateString('en-KE', { dateStyle: 'medium' })}
                      </p>
                      {formattedFee && (
                        <p className="text-ink/50 text-sm">KES {formattedFee}</p>
                      )}
                    </Link>

                    {b.has_pending_payment && (
                      <p className="text-brass-bright text-sm mt-2">
                        Payment processing — check your phone to enter your M-Pesa PIN.
                      </p>
                    )}

                    {canPay && payingBookingId !== b.id && (
                      <button
                        onClick={() => {
                          setPayingBookingId(b.id);
                          setPhoneNumber('');
                          setPayError('');
                        }}
                        className="mt-3 bg-brass text-espresso font-semibold px-4 py-2 rounded text-sm hover:bg-brass-bright transition-colors"
                      >
                        Pay Now
                      </button>
                    )}

                    {canPay && payingBookingId === b.id && (
                      <form
                        onSubmit={(e) => handlePayBooking(e, b)}
                        className="mt-3 flex flex-col gap-2"
                      >
                        {payError && <p className="text-red-700 text-sm">{payError}</p>}
                        <input
                          type="tel"
                          placeholder="M-Pesa phone number (e.g. 0712345678)"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          disabled={payingNow}
                          className="border border-line rounded px-3 py-2 text-sm bg-white disabled:opacity-60"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={payingNow}
                            className="bg-brass text-espresso font-semibold px-4 py-2 rounded text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
                          >
                            {payingNow ? 'Sending…' : `Pay KES ${formattedFee}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPayingBookingId(null)}
                            disabled={payingNow}
                            className="text-ink/50 text-sm hover:text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
              {data.upcoming_bookings_list.length === 0 && (
                <p className="text-ink/50 text-sm">
                  No upcoming bookings. Approve a mood board to schedule one.
                </p>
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