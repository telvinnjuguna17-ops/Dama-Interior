import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiFetch, API_BASE_URL } from '../../lib/api';
import Loader from '../../components/Loader';
import DashboardLayout from '../../components/DashboardLayout';

const SWATCH_TYPES = ['color', 'material', 'texture', 'fabric'];

const STATUS_OPTIONS = ['draft', 'in_review', 'approved'];
const STATUS_STYLES = {
  draft: 'bg-white/10 text-parchment/70',
  in_review: 'bg-brass/20 text-brass-bright',
  approved: 'bg-sage/25 text-sage',
  locked: 'bg-brass text-espresso font-semibold',
};

export default function MoodBoardDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem('dama_role');

  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [swatchLabel, setSwatchLabel] = useState('');
  const [swatchType, setSwatchType] = useState('color');
  const [swatchHex, setSwatchHex] = useState('#A8875A');
  const [addingSwatch, setAddingSwatch] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [triggeringRender, setTriggeringRender] = useState(false);
  const pollRef = useRef(null);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [scheduledDate, setScheduledDate] = useState('');
  const [address, setAddress] = useState('');
  const [existingBookings, setExistingBookings] = useState(null);
  const [bookingBoard, setBookingBoard] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Status control (admin only)
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Designer assignment (admin only)
  const [designers, setDesigners] = useState(null);
  const [assigningDesigner, setAssigningDesigner] = useState(false);

  // Render deletion (admin or assigned designer, matches render_detail()'s
  // real permission check on the backend)
  const [deletingRenderId, setDeletingRenderId] = useState(null);

  const loadBoard = () => {
    return apiFetch(`/api/v2/studio/moodboards/${id}/`)
      .then(setBoard)
      .catch(() => setError('Could not load this mood board.'));
  };

  const loadBookings = () => {
    return apiFetch(`/api/v2/bookings/moodboards/${id}/`)
      .then(setExistingBookings)
      .catch(() => setExistingBookings([]));
  };

  useEffect(() => {
    setLoading(true);
    loadBoard().finally(() => setLoading(false));
    loadBookings();
    return () => clearInterval(pollRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const hasPending = board?.renders?.some((r) => r.status === 'processing');
    if (hasPending && !pollRef.current) {
      pollRef.current = setInterval(() => {
        loadBoard().then(() => {
          const stillPending = board?.renders?.some((r) => r.status === 'processing');
          if (!stillPending) {
            clearInterval(pollRef.current);
            pollRef.current = null;
          }
        });
      }, 4000);
    }
    return () => {
      if (!board?.renders?.some((r) => r.status === 'processing')) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  useEffect(() => {
    if (role !== 'admin') return;
    apiFetch('/api/v2/dashboards/admin/')
      .then((d) => setDesigners(d.accounts?.designers?.active_list || []))
      .catch(() => setDesigners([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const handleAddSwatch = async (e) => {
    e.preventDefault();
    setAddingSwatch(true);
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/swatches/`, {
        method: 'POST',
        body: JSON.stringify({
          label: swatchLabel,
          swatch_type: swatchType,
          color_hex: swatchType === 'color' ? swatchHex : null,
        }),
      });
      setSwatchLabel('');
      await loadBoard();
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingSwatch(false);
    }
  };

  const handleTriggerRender = async (e) => {
    e.preventDefault();
    setTriggeringRender(true);
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/renders/`, {
        method: 'POST',
        body: JSON.stringify({ prompt }),
      });
      setPrompt('');
      await loadBoard();
    } catch (err) {
      setError(err.message);
    } finally {
      setTriggeringRender(false);
    }
  };

  const startEditing = () => {
    setEditTitle(board.title);
    setEditDescription(board.description || '');
    setEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ title: editTitle, description: editDescription }),
      });
      setEditing(false);
      await loadBoard();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteBoard = async () => {
    if (!window.confirm('Delete this mood board? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/`, { method: 'DELETE' });
      navigate('/studio/moodboards');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === board.status) return;
    setUpdatingStatus(true);
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      await loadBoard();
    } catch (err) {
      setError(err.message || 'Could not update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssignDesigner = async (e) => {
    const value = e.target.value;
    const designerId = value === '' ? null : Number(value);
    if (designerId === board.designer) return;
    setAssigningDesigner(true);
    try {
      await apiFetch(`/api/v2/studio/moodboards/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ designer: designerId }),
      });
      await loadBoard();
    } catch (err) {
      setError(err.message || 'Could not assign designer.');
    } finally {
      setAssigningDesigner(false);
    }
  };

  const handleDeleteRender = async (renderId, renderStatus) => {
    const warning =
      renderStatus === 'processing'
        ? 'This render is still generating. Deleting it now will remove it here, but the Stability AI request already in flight will still finish in the background (and still counts against usage) — the result just gets discarded. Delete anyway?'
        : 'Delete this render? This cannot be undone.';
    if (!window.confirm(warning)) return;
    setDeletingRenderId(renderId);
    try {
      await apiFetch(`/api/v2/studio/renders/${renderId}/`, { method: 'DELETE' });
      await loadBoard();
    } catch (err) {
      setError(err.message || 'Could not delete render.');
    } finally {
      setDeletingRenderId(null);
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setBookingBoard(true);
    setBookingError('');
    try {
      const booking = await apiFetch(`/api/v2/bookings/moodboards/${id}/`, {
        method: 'POST',
        body: JSON.stringify({ scheduled_date: scheduledDate, address }),
      });
      navigate(`/bookings/${booking.id}`);
    } catch (err) {
      setBookingError(err.message || 'Could not create booking.');
    } finally {
      setBookingBoard(false);
    }
  };

  if (loading) return <DashboardLayout><Loader label="Loading mood board…" /></DashboardLayout>;
  if (error && !board) return <DashboardLayout><p className="text-red-700 text-center py-16">{error}</p></DashboardLayout>;
  if (!board) return null;

  const canAddSwatch = role === 'client';
  const canTriggerRender = role === 'designer' || role === 'admin';
  const canEditBoard = role === 'client';
  const canBook =
    role === 'client' &&
    (board.status === 'approved' || board.status === 'locked') &&
    Array.isArray(existingBookings) &&
    existingBookings.length === 0;
  const isAdmin = role === 'admin';

  return (
    <DashboardLayout>
    <div className="min-h-screen bg-parchment">
      <header className="bg-espresso pt-16 min-[861px]:pt-8 pb-6 border-b border-line-dark">
        <div className="container-site">
          <Link to="/studio/moodboards" className="label text-parchment/50 hover:text-parchment/80">
            ← All mood boards
          </Link>

          {editing ? (
            <form onSubmit={handleSaveEdit} className="mt-4 flex flex-col gap-3 max-w-[540px]">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
                className="border border-line-dark rounded px-3 py-2 text-sm bg-espresso-soft text-parchment"
              />
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={2}
                className="border border-line-dark rounded px-3 py-2 text-sm bg-espresso-soft text-parchment resize-none"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-brass text-espresso font-semibold rounded px-4 py-2 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
                >
                  {savingEdit ? 'Saving…' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="text-parchment/70 hover:text-parchment text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-start justify-between gap-4 mt-4">
              <div>
                <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] text-parchment">
                  {board.title}
                </h1>
                {board.description && (
                  <p className="text-parchment/70 mt-2 max-w-[60ch]">{board.description}</p>
                )}

                <div className="mt-4 flex items-center gap-3 flex-wrap">
                  <span className={`label px-3 py-1 rounded-full ${STATUS_STYLES[board.status] || ''}`}>
                    {board.status.replace('_', ' ')}
                  </span>

                  {isAdmin && (
                    <div className="flex gap-1.5 flex-wrap">
                      {STATUS_OPTIONS.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(s)}
                          disabled={updatingStatus || s === board.status}
                          className={`label px-2.5 py-1 rounded border transition-colors disabled:cursor-default ${
                            s === board.status
                              ? 'border-brass-bright text-brass-bright'
                              : 'border-line-dark text-parchment/50 hover:text-parchment hover:border-parchment/40'
                          }`}
                        >
                          {s.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  )}

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <span className="label text-parchment/50">Designer:</span>
                      <select
                        value={board.designer ?? ''}
                        onChange={handleAssignDesigner}
                        disabled={assigningDesigner || designers === null}
                        className="bg-espresso-soft border border-line-dark rounded px-2 py-1 text-sm text-parchment disabled:opacity-60"
                      >
                        <option value="">Unassigned</option>
                        {(designers || []).map((d) => (
                          <option key={d.id} value={d.id}>{d.username}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
              {canEditBoard && (
                <div className="flex gap-4 shrink-0 pt-2">
                  <button onClick={startEditing} className="label text-brass-bright hover:text-brass">
                    Edit
                  </button>
                  <button
                    onClick={handleDeleteBoard}
                    disabled={deleting}
                    className="label text-red-400 hover:text-red-300 disabled:opacity-60"
                  >
                    {deleting ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="container-site py-12 grid grid-cols-1 min-[901px]:grid-cols-[1.2fr_1fr] gap-12">
        <section>
          <h2 className="label text-walnut mb-4">Swatches</h2>
          <div className="flex flex-wrap gap-4 mb-8">
            {board.swatches?.map((s) => (
              <div key={s.id} className="flex items-center gap-2.5 border border-line rounded px-3 py-2 bg-white/50">
                {s.color_hex && (
                  <span
                    className="w-4 h-4 rounded shrink-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]"
                    style={{ background: s.color_hex }}
                  />
                )}
                <span className="text-sm text-ink">{s.label}</span>
              </div>
            ))}
            {board.swatches?.length === 0 && (
              <p className="text-ink/50 text-sm">No swatches pinned yet.</p>
            )}
          </div>

          {canAddSwatch && (
            <form onSubmit={handleAddSwatch} className="border border-line rounded-lg p-5 bg-white/40 flex flex-col gap-3">
              <p className="label text-walnut">Add a swatch</p>
              <input
                type="text"
                placeholder="Label (e.g. Accent wall paint)"
                value={swatchLabel}
                onChange={(e) => setSwatchLabel(e.target.value)}
                required
                className="border border-line rounded px-3 py-2 text-sm bg-white"
              />
              <div className="flex gap-3">
                <select
                  value={swatchType}
                  onChange={(e) => setSwatchType(e.target.value)}
                  className="border border-line rounded px-3 py-2 text-sm bg-white flex-1"
                >
                  {SWATCH_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {swatchType === 'color' && (
                  <input
                    type="color"
                    value={swatchHex}
                    onChange={(e) => setSwatchHex(e.target.value)}
                    className="w-12 h-10 border border-line rounded"
                  />
                )}
              </div>
              <button
                type="submit"
                disabled={addingSwatch}
                className="bg-brass text-espresso font-semibold rounded py-2.5 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
              >
                {addingSwatch ? 'Adding…' : 'Add Swatch'}
              </button>
            </form>
          )}
        </section>

        <section>
          <h2 className="label text-walnut mb-4">AI Room Renders</h2>
          <div className="flex flex-col gap-5 mb-8">
            {board.renders?.map((r) => (
              <div key={r.id} className="border border-line rounded-lg overflow-hidden bg-white/40">
                {r.status === 'done' && r.result_image && (
                  <img
                    src={r.result_image.startsWith('http') ? r.result_image : `${API_BASE_URL}${r.result_image}`}
                    alt={r.prompt}
                    className="w-full aspect-[4/3] object-cover"
                  />
                )}
                {r.status === 'processing' && (
                  <div className="aspect-[4/3] flex items-center justify-center bg-espresso-soft">
                    <Loader label="Generating…" />
                  </div>
                )}
                {r.status === 'failed' && (
                  <div className="aspect-[4/3] flex items-center justify-center bg-red-950/10 text-red-700 text-sm p-4 text-center">
                    Render failed: {r.error_message}
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 p-3">
                  <p className="text-xs text-ink/50 flex-1 min-w-0 truncate">{r.prompt}</p>
                  {canTriggerRender && (
                    <button
                      onClick={() => handleDeleteRender(r.id, r.status)}
                      disabled={deletingRenderId === r.id}
                      className="text-red-700 hover:text-red-800 text-xs shrink-0 disabled:opacity-60"
                    >
                      {deletingRenderId === r.id
                        ? 'Removing…'
                        : r.status === 'processing'
                        ? 'Stop'
                        : 'Delete'}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {board.renders?.length === 0 && (
              <p className="text-ink/50 text-sm">No renders generated yet.</p>
            )}
          </div>

          {canTriggerRender && (
            <form onSubmit={handleTriggerRender} className="border border-line rounded-lg p-5 bg-white/40 flex flex-col gap-3 mb-8">
              <p className="label text-walnut">Generate a new render</p>
              <textarea
                placeholder="e.g. warm afternoon lighting, walnut flooring"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                className="border border-line rounded px-3 py-2 text-sm bg-white resize-none"
              />
              <button
                type="submit"
                disabled={triggeringRender}
                className="bg-brass text-espresso font-semibold rounded py-2.5 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
              >
                {triggeringRender ? 'Sending…' : 'Generate Render'}
              </button>
            </form>
          )}

          {canBook && (
            <form
              onSubmit={handleCreateBooking}
              className="border-2 border-brass rounded-lg p-5 bg-brass/10 flex flex-col gap-3"
            >
              <p className="label text-brass-bright">🎉 Ready to book</p>
              <p className="text-ink text-sm">
                This mood board is {board.status.replace('_', ' ')} — schedule the execution whenever you're ready.
              </p>
              {bookingError && <p className="text-red-700 text-sm">{bookingError}</p>}
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
                className="border border-line rounded px-3 py-2 text-sm bg-white"
              />
              <textarea
                placeholder="Site address for the execution team"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                rows={2}
                className="border border-line rounded px-3 py-2 text-sm bg-white resize-none"
              />
              <button
                type="submit"
                disabled={bookingBoard}
                className="bg-brass text-espresso font-semibold rounded py-2.5 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
              >
                {bookingBoard ? 'Scheduling…' : 'Create Booking'}
              </button>
            </form>
          )}

          {role === 'client' &&
            (board.status === 'approved' || board.status === 'locked') &&
            Array.isArray(existingBookings) &&
            existingBookings.length > 0 && (
              <Link
                to={`/bookings/${existingBookings[0].id}`}
                className="block border border-line rounded-lg p-5 bg-white/40 hover:border-walnut transition-colors"
              >
                <p className="label text-walnut mb-1">Already booked</p>
                <p className="text-ink text-sm">View your booking and payment status →</p>
              </Link>
            )}
        </section>
      </div>
    </div>
    </DashboardLayout>
  );
}