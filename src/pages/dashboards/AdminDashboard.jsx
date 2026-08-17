import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { apiFetch } from '../../lib/api';
import Loader from '../../components/Loader';
import DashboardLayout from '../../components/DashboardLayout';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const section =
    searchParams.get('section') || 'overview';

  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const [renders, setRenders] = useState([]);
  const [loadingRenders, setLoadingRenders] =
    useState(false);

  const [showCreateDesigner, setShowCreateDesigner] =
    useState(false);

  const [designerForm, setDesignerForm] = useState({
    username: '',
    email: '',
    password: '',
    phone_number: '',
    specialization: '',
    portfolio_link: '',
  });

  const [creatingDesigner, setCreatingDesigner] =
    useState(false);

  const [createDesignerError, setCreateDesignerError] =
    useState('');

  /* ============================================================
     DASHBOARD
  ============================================================ */

  const loadDashboard = async () => {
    try {
      setError('');

      const response = await apiFetch(
        '/api/v2/dashboards/admin/'
      );

      setData(response);
    } catch (err) {
      setError(
        err.message ||
          'Could not load the admin dashboard.'
      );
    }
  };

  /* ============================================================
     RENDERS
  ============================================================ */

  const loadRenders = async () => {
    setLoadingRenders(true);

    try {
      const response = await apiFetch(
        '/api/v2/studio/renders/'
      );

      setRenders(
        response.results || response
      );
    } catch (err) {
      console.error(
        'Could not load room renders:',
        err
      );

      setRenders([]);
    } finally {
      setLoadingRenders(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (section === 'renders') {
      loadRenders();
    }
  }, [section]);

  /* ============================================================
     BACK NAVIGATION
  ============================================================ */

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/dashboards/admin');
    }
  };

  /* ============================================================
     DESIGNER
  ============================================================ */

  const handleDesignerFormChange = (event) => {
    setDesignerForm({
      ...designerForm,
      [event.target.name]:
        event.target.value,
    });
  };

  const handleCreateDesigner = async (event) => {
    event.preventDefault();

    setCreatingDesigner(true);
    setCreateDesignerError('');

    try {
      await apiFetch(
        '/api/v1/auth/admin/create-designer/',
        {
          method: 'POST',
          body: JSON.stringify({
            username:
              designerForm.username,
            email:
              designerForm.email,
            password:
              designerForm.password,
            phone_number:
              designerForm.phone_number ||
              undefined,
            specialization:
              designerForm.specialization ||
              undefined,
            portfolio_link:
              designerForm.portfolio_link ||
              undefined,
          }),
        }
      );

      setDesignerForm({
        username: '',
        email: '',
        password: '',
        phone_number: '',
        specialization: '',
        portfolio_link: '',
      });

      setShowCreateDesigner(false);

      await loadDashboard();
    } catch (err) {
      setCreateDesignerError(
        err.message ||
          'Could not create designer account.'
      );
    } finally {
      setCreatingDesigner(false);
    }
  };

  /* ============================================================
     LOADING / ERROR
  ============================================================ */

  if (error) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-parchment flex items-center justify-center">
          <div className="text-center px-6">

            <button
              type="button"
              onClick={handleBack}
              className="mb-6 inline-flex items-center gap-2 text-sm text-walnut hover:text-ink"
            >
              ← Back
            </button>

            <p className="text-red-700">
              {error}
            </p>

          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout>
        <Loader label="Loading dashboard…" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>

      <div className="min-h-screen bg-parchment">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="bg-espresso pt-16 min-[861px]:pt-8 pb-8 border-b border-line-dark">

          <div className="container-site">

            {section !== 'overview' && (
              <button
                type="button"
                onClick={handleBack}
                className="mb-6 inline-flex items-center gap-2 text-sm text-parchment/60 hover:text-parchment transition-colors"
              >
                <span className="text-lg">
                  ←
                </span>

                <span>
                  Back
                </span>
              </button>
            )}

            <p className="label text-brass-bright !text-[0.62rem] mb-2">
              Administrator
            </p>

            <h1 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] text-parchment">
              {getSectionTitle(section)}
            </h1>

            <p className="text-parchment/50 text-sm mt-2 max-w-xl">
              {getSectionDescription(section)}
            </p>

          </div>
        </header>

        {/* =====================================================
            CONTENT
        ====================================================== */}

        <main className="container-site py-10">

          {section === 'overview' && (
            <OverviewSection data={data} />
          )}

          {section === 'clients' && (
            <ClientsSection
              clients={
                data.accounts?.clients?.list
              }
            />
          )}

          {section === 'moodboards' && (
            <MoodBoardsSection
              projects={
                data.operations
                  ?.active_projects || []
              }
            />
          )}

          {section === 'bookings' && (
            <BookingsSection
              data={data}
              onBookingUpdated={loadDashboard}
            />
          )}

          {section === 'payments' && (
            <PaymentsSection
              finance={data.finance}
            />
          )}

          {section === 'operations' && (
            <OperationsSection
              operations={data.operations}
            />
          )}

          {section === 'renders' && (
            <RendersSection
              renders={renders}
              loading={loadingRenders}
            />
          )}

          {section === 'designers' && (
            <DesignersSection
              showCreateDesigner={
                showCreateDesigner
              }
              setShowCreateDesigner={
                setShowCreateDesigner
              }
              designerForm={designerForm}
              onDesignerFormChange={
                handleDesignerFormChange
              }
              onCreateDesigner={
                handleCreateDesigner
              }
              creatingDesigner={
                creatingDesigner
              }
              createDesignerError={
                createDesignerError
              }
              designers={
                data.accounts?.designers?.active_list
              }
            />
          )}

        </main>

      </div>

    </DashboardLayout>
  );
}


/* ============================================================
   SECTION TITLES
============================================================ */

function getSectionTitle(section) {
  const titles = {
    overview: 'Platform overview.',
    clients: 'Clients.',
    moodboards: 'Mood boards.',
    bookings: 'Bookings.',
    payments: 'Payments.',
    operations: 'Operations.',
    renders: 'Room renders.',
    designers: 'Designers.',
  };

  return (
    titles[section] ||
    'Platform overview.'
  );
}


function getSectionDescription(section) {
  const descriptions = {
    overview:
      'A quick view of the studio, clients, designers, bookings and financial activity.',

    clients:
      'View the clients currently registered with Dama Interiors and access their design work.',

    moodboards:
      'Review the active design work and move projects through the studio workflow.',

    bookings:
      'Review scheduled client work and monitor the booking stage.',

    payments:
      'Monitor pending, completed and failed M-Pesa payments.',

    operations:
      'Monitor active projects and their current workflow status.',

    renders:
      'Manage the AI-generated room visualisations used by the studio.',

    designers:
      'Manage the design team and create new designer accounts.',
  };

  return (
    descriptions[section] ||
    descriptions.overview
  );
}


/* ============================================================
   OVERVIEW
============================================================ */

function OverviewSection({ data }) {
  return (
    <div className="space-y-10">

      <div className="grid grid-cols-2 min-[641px]:grid-cols-4 gap-5">

        <Stat
          label="Designers"
          value={
            data.accounts?.designers
              ?.active ?? 0
          }
        />

        <Stat
          label="Clients"
          value={
            data.accounts?.clients
              ?.total_registered ?? 0
          }
        />

        <Stat
          label="Bookings"
          value={
            data.bookings
              ?.total_bookings ?? 0
          }
        />

        <Stat
          label="Projects"
          value={
            data.operations
              ?.active_projects_count ?? 0
          }
        />

      </div>


      <div className="grid grid-cols-1 min-[901px]:grid-cols-2 gap-6">

        <WorkflowCard
          number="01"
          title="Review mood boards"
          description="Make sure the client's design work is ready before moving into booking."
          link="/dashboards/admin?section=moodboards"
        />

        <WorkflowCard
          number="02"
          title="Review bookings"
          description="Check the client's requested schedule and booking details."
          link="/dashboards/admin?section=bookings"
        />

        <WorkflowCard
          number="03"
          title="Monitor payments"
          description="Track pending and completed M-Pesa transactions."
          link="/dashboards/admin?section=payments"
        />

        <WorkflowCard
          number="04"
          title="Manage operations"
          description="Follow projects after booking and payment through completion."
          link="/dashboards/admin?section=operations"
        />

      </div>


      <section>

        <h2 className="label text-walnut mb-4">
          Workflow
        </h2>

        <div className="border border-line rounded-lg bg-white/40 p-6">

          <div className="grid grid-cols-1 min-[641px]:grid-cols-4 gap-3">

            <StatusCard
              number="01"
              title="Design"
              text="Client and designer complete the design process."
            />

            <StatusCard
              number="02"
              title="Booking"
              text="Client schedules the physical execution."
            />

            <StatusCard
              number="03"
              title="Payment"
              text="Admin sets the execution fee and the client pays."
            />

            <StatusCard
              number="04"
              title="Operations"
              text="The approved booking moves into execution."
            />

          </div>

        </div>

      </section>

    </div>
  );
}


/* ============================================================
   CLIENTS
============================================================ */

function ClientsSection({ clients }) {
  if (!clients) {
    return (
      <EmptyState message="Client information is not currently returned by the admin API." />
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyState message="No clients registered yet." />
    );
  }

  return (
    <div className="grid grid-cols-1 min-[641px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-5">

      {clients.map((client) => (
        <Link
          key={client.id}
          to={`/studio/moodboards?client=${encodeURIComponent(
            client.username
          )}`}
          className="border border-line rounded-lg p-5 bg-white/40 hover:border-walnut transition-colors"
        >
          <p className="font-display text-xl text-ink">
            {client.username}
          </p>

          {client.email && (
            <p className="text-ink/50 text-sm mt-1">
              {client.email}
            </p>
          )}

          <p className="label text-brass mt-5">
            View mood boards →
          </p>
        </Link>
      ))}

    </div>
  );
}


/* ============================================================
   MOOD BOARDS
============================================================ */

function MoodBoardsSection({ projects }) {
  if (projects.length === 0) {
    return (
      <EmptyState message="There are currently no active mood boards." />
    );
  }

  return (
    <div className="space-y-3">

      {projects.map((project) => (
        <Link
          key={project.mood_board_id}
          to={`/studio/moodboards/${project.mood_board_id}`}
          className="border border-line rounded-lg p-5 bg-white/40 hover:border-walnut transition-colors flex flex-col min-[701px]:flex-row min-[701px]:items-center min-[701px]:justify-between gap-4"
        >
          <div>

            <p className="font-display text-xl text-ink">
              {project.title}
            </p>

            <p className="text-ink/50 text-sm mt-1">
              Client: {project.client_username}
            </p>

            <p className="text-ink/50 text-sm">
              Designer:{' '}
              {project.designer_username ||
                'Unassigned'}
            </p>

          </div>

          <div className="text-left min-[701px]:text-right">

            <span className="label text-walnut block">
              {formatStatus(
                project.board_status
              )}
            </span>

            <span className="text-xs text-ink/40">
              {formatStatus(
                project.booking_status
              )}
            </span>

          </div>

        </Link>
      ))}

    </div>
  );
}


/* ============================================================
   BOOKINGS
   ONLY FUNCTIONAL ADDITION:
   - Set Amount
   - Edit Amount
   - PATCH execution_fee
============================================================ */

function BookingsSection({
  data,
  onBookingUpdated,
}) {
  const total =
    data.bookings?.total_bookings ?? 0;

  const bookings =
    data.bookings?.list || [];

  const [editingBookingId, setEditingBookingId] =
    useState(null);

  const [executionFee, setExecutionFee] =
    useState('');

  const [savingFee, setSavingFee] =
    useState(false);

  const [feeError, setFeeError] =
    useState('');

  const [feeSuccess, setFeeSuccess] =
    useState('');

  const handleSetAmount = (booking) => {
    setEditingBookingId(booking.id);

    setExecutionFee(
      booking.execution_fee !== null &&
        booking.execution_fee !== undefined
        ? booking.execution_fee
        : ''
    );

    setFeeError('');
    setFeeSuccess('');
  };

  const handleCancelAmount = () => {
    setEditingBookingId(null);
    setExecutionFee('');
    setFeeError('');
    setFeeSuccess('');
  };

  const handleSaveAmount = async (bookingId) => {
    if (
      executionFee === '' ||
      executionFee === null ||
      executionFee === undefined
    ) {
      setFeeError('Please enter an amount.');
      return;
    }

    if (Number.isNaN(Number(executionFee))) {
      setFeeError(
        'Please enter a valid amount.'
      );
      return;
    }

    if (Number(executionFee) < 0) {
      setFeeError(
        'The execution fee cannot be negative.'
      );
      return;
    }

    setSavingFee(true);
    setFeeError('');
    setFeeSuccess('');

    try {
      await apiFetch(
        `/api/v2/bookings/${bookingId}/`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            execution_fee: executionFee,
          }),
        }
      );

      setFeeSuccess(
        'Execution fee updated successfully.'
      );

      setEditingBookingId(null);
      setExecutionFee('');

      if (onBookingUpdated) {
        await onBookingUpdated();
      }
    } catch (err) {
      setFeeError(
        err.message ||
          'Could not update the execution fee.'
      );
    } finally {
      setSavingFee(false);
    }
  };

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 min-[641px]:grid-cols-3 gap-5">

        <Stat
          label="Total bookings"
          value={total}
        />

        <Stat
          label="Pending payment"
          value={
            data.finance?.pending?.count ?? 0
          }
        />

        <Stat
          label="Completed payments"
          value={
            data.finance?.completed?.count ??
            0
          }
        />

      </div>


      <div className="border border-line rounded-lg bg-white/40 p-6">

        <h2 className="font-display text-2xl text-ink">
          Booking workflow
        </h2>

        <p className="text-ink/60 text-sm mt-2 max-w-2xl">
          New bookings currently enter the
          <strong> pending payment </strong>
          stage. The existing backend does not
          have a separate booking-approval status.
        </p>

        <div className="mt-6 grid grid-cols-1 min-[641px]:grid-cols-4 gap-3">

          <StatusCard
            number="01"
            title="Booking created"
            text="Client selects a date and provides the required address."
          />

          <StatusCard
            number="02"
            title="Payment pending"
            text="Admin reviews the booking and sets the execution fee."
          />

          <StatusCard
            number="03"
            title="Payment received"
            text="M-Pesa confirms the client's payment."
          />

          <StatusCard
            number="04"
            title="Confirmed"
            text="Admin confirms the booking after successful payment."
          />

        </div>

      </div>


      {/* =====================================================
          BOOKING LIST
      ====================================================== */}

      <section>

        <div className="flex items-center justify-between mb-4">

          <div>

            <h2 className="label text-walnut">
              Booking records
            </h2>

            <p className="text-ink/50 text-sm mt-1">
              Review bookings and set the execution
              fee before payment.
            </p>

          </div>

        </div>


        {bookings.length === 0 ? (

          <EmptyState message="No bookings have been created yet." />

        ) : (

          <div className="space-y-3">

            {bookings.map((booking) => (

              <div
                key={booking.id}
                className="border border-line rounded-lg p-5 bg-white/40"
              >

                <div className="flex flex-col min-[801px]:flex-row min-[801px]:items-start min-[801px]:justify-between gap-5">

                  {/* BOOKING INFORMATION */}

                  <div className="flex-1">

                    <div className="flex flex-wrap items-center gap-3">

                      <p className="font-display text-xl text-ink">

                        {booking.mood_board_title ||
                          booking.title ||
                          `Booking #${booking.id}`}

                      </p>

                      <span className="text-xs bg-brass/15 text-brass rounded px-2 py-1">

                        {formatStatus(
                          booking.status
                        )}

                      </span>

                    </div>


                    <div className="mt-3 space-y-1">

                      <p className="text-sm text-ink/60">

                        Client:{' '}

                        <span className="text-ink">

                          {booking.client_username ||
                            'Unknown'}

                        </span>

                      </p>


                      <p className="text-sm text-ink/60">

                        Designer:{' '}

                        <span className="text-ink">

                          {booking.designer_username ||
                            'Unassigned'}

                        </span>

                      </p>


                      {booking.scheduled_date && (

                        <p className="text-sm text-ink/60">

                          Scheduled:{' '}

                          <span className="text-ink">

                            {new Date(
                              booking.scheduled_date
                            ).toLocaleString(
                              'en-KE'
                            )}

                          </span>

                        </p>

                      )}


                      {booking.address && (

                        <p className="text-sm text-ink/60">

                          Address:{' '}

                          <span className="text-ink">

                            {booking.address}

                          </span>

                        </p>

                      )}

                    </div>

                  </div>


                  {/* EXECUTION FEE */}

                  <div className="min-[801px]:w-[260px]">

                    {editingBookingId ===
                    booking.id ? (

                      <div className="border border-line rounded-lg p-4 bg-parchment">

                        <p className="label text-walnut mb-2">
                          Execution fee
                        </p>

                        <div className="flex items-center gap-2">

                          <span className="text-sm text-ink/60">
                            KES
                          </span>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={executionFee}
                            onChange={(event) =>
                              setExecutionFee(
                                event.target.value
                              )
                            }
                            placeholder="Enter amount"
                            className="flex-1 min-w-0 border border-line rounded px-3 py-2 text-sm bg-white text-ink"
                            disabled={savingFee}
                          />

                        </div>


                        {feeError && (

                          <p className="text-red-700 text-xs mt-2">
                            {feeError}
                          </p>

                        )}


                        {feeSuccess && (

                          <p className="text-sage text-xs mt-2">
                            {feeSuccess}
                          </p>

                        )}


                        <div className="flex gap-2 mt-3">

                          <button
                            type="button"
                            onClick={() =>
                              handleSaveAmount(
                                booking.id
                              )
                            }
                            disabled={savingFee}
                            className="flex-1 bg-brass text-espresso font-semibold rounded px-3 py-2 text-xs hover:bg-brass-bright disabled:opacity-60"
                          >
                            {savingFee
                              ? 'Saving…'
                              : 'Save amount'}
                          </button>


                          <button
                            type="button"
                            onClick={
                              handleCancelAmount
                            }
                            disabled={savingFee}
                            className="px-3 py-2 border border-line rounded text-xs text-ink hover:border-walnut disabled:opacity-60"
                          >
                            Cancel
                          </button>

                        </div>

                      </div>

                    ) : (

                      <div className="border border-line rounded-lg p-4 bg-parchment">

                        <p className="label text-walnut">
                          Execution fee
                        </p>

                        <p className="font-display text-2xl text-ink mt-1">

                          {booking.execution_fee !==
                            null &&
                          booking.execution_fee !==
                            undefined
                            ? `KES ${booking.execution_fee}`
                            : 'Not set'}

                        </p>


                        <button
                          type="button"
                          onClick={() =>
                            handleSetAmount(
                              booking
                            )
                          }
                          className="mt-3 w-full bg-brass text-espresso font-semibold rounded px-3 py-2.5 text-sm hover:bg-brass-bright transition-colors"
                        >
                          {booking.execution_fee !==
                            null &&
                          booking.execution_fee !==
                            undefined
                            ? 'Change Amount'
                            : 'Set Amount'}
                        </button>

                      </div>

                    )}

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}


/* ============================================================
   PAYMENTS
============================================================ */

function PaymentsSection({ finance }) {
  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 min-[641px]:grid-cols-3 gap-5">

        <Stat
          label="Pending"
          value={
            finance?.pending?.count ?? 0
          }
        />

        <Stat
          label="Completed"
          value={
            finance?.completed?.count ?? 0
          }
        />

        <Stat
          label="Failed"
          value={
            finance?.failed?.count ?? 0
          }
        />

      </div>


      <div className="border border-line rounded-lg bg-white/40 p-6">

        <h2 className="font-display text-2xl text-ink">
          Payment activity
        </h2>

        <p className="text-ink/60 text-sm mt-2">
          Monitor pending, completed and failed
          M-Pesa transactions.
        </p>

      </div>

    </div>
  );
}


/* ============================================================
   OPERATIONS
============================================================ */

function OperationsSection({ operations }) {
  const projects =
    operations?.active_projects || [];

  if (projects.length === 0) {
    return (
      <EmptyState message="There are currently no active operations." />
    );
  }

  return (
    <div className="space-y-3">

      {projects.map((project) => (

        <Link
          key={project.mood_board_id}
          to={`/studio/moodboards/${project.mood_board_id}`}
          className="border border-line rounded-lg p-5 bg-white/40 hover:border-walnut transition-colors flex flex-col min-[701px]:flex-row min-[701px]:items-center min-[701px]:justify-between gap-4"
        >

          <div>

            <p className="font-display text-xl text-ink">
              {project.title}
            </p>

            <p className="text-ink/50 text-sm mt-1">
              Client: {project.client_username}
            </p>

            <p className="text-ink/50 text-sm">
              Designer:{' '}
              {project.designer_username ||
                'Unassigned'}
            </p>

          </div>


          <div className="text-left min-[701px]:text-right">

            <span className="label text-walnut block">
              {formatStatus(
                project.board_status
              )}
            </span>

            <span className="text-xs text-ink/40">
              {formatStatus(
                project.booking_status
              )}
            </span>

          </div>

        </Link>

      ))}

    </div>
  );
}


/* ============================================================
   RENDERS
============================================================ */

function RendersSection({
  renders,
  loading,
}) {
  if (loading) {
    return (
      <Loader label="Loading room renders…" />
    );
  }

  if (!renders.length) {
    return (
      <EmptyState message="No room renders are currently available." />
    );
  }

  return (
    <div className="grid grid-cols-1 min-[641px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-5">

      {renders.map((render) => (

        <div
          key={render.id}
          className="border border-line rounded-lg bg-white/40 p-5"
        >

          {render.image && (
            <img
              src={render.image}
              alt="Room render"
              className="w-full rounded-lg object-cover"
            />
          )}

          <p className="font-display text-xl text-ink mt-4">
            {render.mood_board_title || `Render #${render.id}`}
          </p>

          {render.client_username && (
            <p className="text-ink/50 text-sm">
              Client: {render.client_username}
            </p>
          )}

          <p className="text-ink/50 text-sm mt-1">
            {formatStatus(
              render.status
            )}
          </p>

        </div>

      ))}

    </div>
  );
}


/* ============================================================
   DESIGNERS
============================================================ */

function DesignersSection({
  showCreateDesigner,
  setShowCreateDesigner,
  designerForm,
  onDesignerFormChange,
  onCreateDesigner,
  creatingDesigner,
  createDesignerError,
  designers,
}) {
  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">

        <div>
          <h2 className="label text-walnut">
            Design team
          </h2>

          <p className="text-ink/50 text-sm mt-1">
            Manage designers and create new
            designer accounts.
          </p>
        </div>


        <button
          type="button"
          onClick={() =>
            setShowCreateDesigner(
              !showCreateDesigner
            )
          }
          className="bg-brass text-espresso font-semibold rounded px-4 py-2 text-sm hover:bg-brass-bright"
        >
          {showCreateDesigner
            ? 'Cancel'
            : 'Create designer'}
        </button>

      </div>


      {showCreateDesigner && (

        <form
          onSubmit={onCreateDesigner}
          className="border border-line rounded-lg bg-white/40 p-6 space-y-4"
        >

          {createDesignerError && (
            <p className="text-red-700 text-sm">
              {createDesignerError}
            </p>
          )}


          <input
            type="text"
            name="username"
            value={designerForm.username}
            onChange={onDesignerFormChange}
            placeholder="Username"
            required
            className="w-full border border-line rounded px-3 py-2 text-sm bg-white text-ink"
          />


          <input
            type="email"
            name="email"
            value={designerForm.email}
            onChange={onDesignerFormChange}
            placeholder="Email"
            required
            className="w-full border border-line rounded px-3 py-2 text-sm bg-white text-ink"
          />


          <input
            type="password"
            name="password"
            value={designerForm.password}
            onChange={onDesignerFormChange}
            placeholder="Password"
            required
            className="w-full border border-line rounded px-3 py-2 text-sm bg-white text-ink"
          />


          <input
            type="text"
            name="phone_number"
            value={designerForm.phone_number}
            onChange={onDesignerFormChange}
            placeholder="Phone number"
            className="w-full border border-line rounded px-3 py-2 text-sm bg-white text-ink"
          />


          <input
            type="text"
            name="specialization"
            value={designerForm.specialization}
            onChange={onDesignerFormChange}
            placeholder="Specialization"
            className="w-full border border-line rounded px-3 py-2 text-sm bg-white text-ink"
          />


          <input
            type="url"
            name="portfolio_link"
            value={designerForm.portfolio_link}
            onChange={onDesignerFormChange}
            placeholder="Portfolio link"
            className="w-full border border-line rounded px-3 py-2 text-sm bg-white text-ink"
          />


          <button
            type="submit"
            disabled={creatingDesigner}
            className="bg-brass text-espresso font-semibold rounded px-4 py-2 text-sm hover:bg-brass-bright disabled:opacity-60"
          >
            {creatingDesigner
              ? 'Creating…'
              : 'Create designer'}
          </button>

        </form>

      )}


      {!designers?.length ? (

        <EmptyState message="No designers registered yet." />

      ) : (

        <div className="grid grid-cols-1 min-[641px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-5">

          {designers.map((designer) => (

            <div
              key={designer.id}
              className="border border-line rounded-lg p-5 bg-white/40"
            >

              <p className="font-display text-xl text-ink">
                {designer.username}
              </p>

              {designer.email && (
                <p className="text-ink/50 text-sm mt-1">
                  {designer.email}
                </p>
              )}

            </div>

          ))}

        </div>

      )}

    </div>
  );
}


/* ============================================================
   SHARED COMPONENTS
============================================================ */

function Stat({ label, value }) {
  return (
    <div className="border border-line rounded-lg bg-white/40 p-5">

      <p className="label text-walnut">
        {label}
      </p>

      <p className="font-display text-3xl text-ink mt-2">
        {value}
      </p>

    </div>
  );
}


function WorkflowCard({
  number,
  title,
  description,
  link,
}) {
  return (
    <Link
      to={link}
      className="border border-line rounded-lg bg-white/40 p-6 hover:border-walnut transition-colors"
    >

      <span className="label text-brass">
        {number}
      </span>

      <h2 className="font-display text-2xl text-ink mt-3">
        {title}
      </h2>

      <p className="text-ink/50 text-sm mt-2">
        {description}
      </p>

    </Link>
  );
}


function StatusCard({
  number,
  title,
  text,
}) {
  return (
    <div className="border border-line rounded-lg p-4">

      <span className="label text-brass">
        {number}
      </span>

      <h3 className="font-display text-lg text-ink mt-2">
        {title}
      </h3>

      <p className="text-ink/50 text-sm mt-1">
        {text}
      </p>

    </div>
  );
}


function EmptyState({ message }) {
  return (
    <div className="border border-line rounded-lg bg-white/40 p-8 text-center">

      <p className="text-ink/50 text-sm">
        {message}
      </p>

    </div>
  );
}


function formatStatus(status) {
  if (!status) {
    return 'Unknown';
  }

  return status
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}