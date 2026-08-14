import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Loader from '../../components/Loader';


const STATUS_STYLES = {
  pending: 'bg-brass/20 text-brass-bright',
  pending_approval: 'bg-brass/20 text-brass-bright',
  pending_payment: 'bg-brass/20 text-brass-bright',
  confirmed: 'bg-sage/25 text-sage',
  completed: 'bg-brass text-espresso font-semibold',
  cancelled: 'bg-red-950/10 text-red-700',
};


export default function BookingDetail() {
  const { id } = useParams();

  const role = localStorage.getItem('dama_role');


  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  const [phoneNumber, setPhoneNumber] = useState('');
  const [payingNow, setPayingNow] = useState(false);

  const pollRef = useRef(null);


  /* ============================================================
     EXECUTION FEE
  ============================================================ */

  const [feeInput, setFeeInput] = useState('');
  const [savingFee, setSavingFee] = useState(false);
  const [feeError, setFeeError] = useState('');
  const [feeSuccess, setFeeSuccess] = useState('');


  /* ============================================================
     LOAD BOOKING
  ============================================================ */

  const loadBooking = async () => {
    try {
      const data = await apiFetch(
        `/api/v2/bookings/${id}/`
      );

      setBooking(data);

      setFeeInput(
        data.execution_fee !== null &&
        data.execution_fee !== undefined
          ? data.execution_fee
          : ''
      );

      return data;

    } catch (err) {
      setError(
        err.message ||
          'Could not load this booking.'
      );

      return null;
    }
  };


  /* ============================================================
     INITIAL LOAD
  ============================================================ */

  useEffect(() => {
    let mounted = true;

    const fetchBooking = async () => {
      setLoading(true);
      setError('');

      const data = await loadBooking();

      if (!mounted) {
        return;
      }

      setLoading(false);

      if (!data) {
        return;
      }
    };


    fetchBooking();


    return () => {
      mounted = false;

      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [id]);


  /* ============================================================
     M-PESA PAYMENT POLLING
  ============================================================ */

  useEffect(() => {
    const hasPendingPayment =
      booking?.payments?.some(
        (payment) =>
          payment.status === 'pending'
      );


    /*
     * Start polling only when there is actually
     * a pending payment.
     */
    if (
      hasPendingPayment &&
      !pollRef.current
    ) {
      pollRef.current = setInterval(
        async () => {
          const fresh = await loadBooking();


          /*
           * Stop polling once the pending payment
           * is no longer pending.
           */
          const stillPending =
            fresh?.payments?.some(
              (payment) =>
                payment.status === 'pending'
            );


          if (!stillPending) {
            clearInterval(
              pollRef.current
            );

            pollRef.current = null;
          }
        },
        4000
      );
    }


    /*
     * If there is no pending payment anymore,
     * make sure an old polling interval is gone.
     */
    if (
      !hasPendingPayment &&
      pollRef.current
    ) {
      clearInterval(
        pollRef.current
      );

      pollRef.current = null;
    }


    return () => {
      /*
       * Do not clear an active interval just
       * because booking state changed.
       *
       * It will be cleared above when there is
       * no pending payment.
       */
    };
  }, [booking]);


  /* ============================================================
     CLIENT — PAYMENT
  ============================================================ */

  const handlePay = async (event) => {
    event.preventDefault();


    setError('');


    if (!booking) {
      setError(
        'Booking information is not available.'
      );

      return;
    }


    if (
      booking.execution_fee === null ||
      booking.execution_fee === undefined ||
      Number(booking.execution_fee) <= 0
    ) {
      setError(
        'An execution fee has not been set yet.'
      );

      return;
    }


    if (
      booking.status !== 'pending_payment'
    ) {
      setError(
        'This booking is not currently available for payment.'
      );

      return;
    }


    const completedPayment =
      booking.payments?.some(
        (payment) =>
          payment.status === 'completed'
      );


    if (completedPayment) {
      setError(
        'This booking has already been paid.'
      );

      return;
    }


    const pendingPayment =
      booking.payments?.some(
        (payment) =>
          payment.status === 'pending'
      );


    if (pendingPayment) {
      setError(
        'A payment request is already pending for this booking.'
      );

      return;
    }


    const cleanedPhone =
      phoneNumber.trim();


    if (!cleanedPhone) {
      setError(
        'Please enter the M-Pesa phone number.'
      );

      return;
    }


    /*
     * Accept common Kenyan formats:
     *
     * 2547XXXXXXXX
     * 2541XXXXXXXX
     * 07XXXXXXXX
     * 01XXXXXXXX
     * +2547XXXXXXXX
     * +2541XXXXXXXX
     */
    const normalizedPhone =
      cleanedPhone.replace(
        /[\s-]/g,
        ''
      );


    const phonePattern =
      /^(?:\+?254|0)(?:7|1)\d{8}$/;


    if (
      !phonePattern.test(
        normalizedPhone
      )
    ) {
      setError(
        'Please enter a valid Kenyan M-Pesa number, for example 254712345678.'
      );

      return;
    }


    /*
     * Convert 07XXXXXXXX / 01XXXXXXXX
     * into 2547XXXXXXXX / 2541XXXXXXXX.
     */
    let mpesaPhone =
      normalizedPhone;


    if (
      mpesaPhone.startsWith('+254')
    ) {
      mpesaPhone =
        mpesaPhone.substring(1);
    }


    if (
      mpesaPhone.startsWith('0')
    ) {
      mpesaPhone =
        `254${mpesaPhone.substring(1)}`;
    }


    setPayingNow(true);


    try {
      await apiFetch(
        `/api/v2/bookings/${id}/payments/`,
        {
          method: 'POST',
          body: JSON.stringify({
            /*
             * The server remains the source of truth.
             * We send the displayed execution fee,
             * while the backend validates it and
             * ultimately forces its own execution_fee.
             */
            amount:
              booking.execution_fee,

            phone_number:
              mpesaPhone,
          }),
        }
      );


      setPhoneNumber('');


      /*
       * Reload immediately so the newly-created
       * pending Payment appears.
       */
      await loadBooking();

    } catch (err) {
      setError(
        err.message ||
          'Could not initiate the payment.'
      );
    } finally {
      setPayingNow(false);
    }
  };


  /* ============================================================
     ADMIN — SET EXECUTION FEE
  ============================================================ */

  const handleSetFee = async (event) => {
    event.preventDefault();


    const amount =
      String(feeInput).trim();


    setFeeError('');
    setFeeSuccess('');


    if (!amount) {
      setFeeError(
        'Please enter an execution fee.'
      );

      return;
    }


    /*
     * Only normal decimal numbers.
     */
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(
        amount
      )
    ) {
      setFeeError(
        'Please enter a valid numeric amount with up to 2 decimal places.'
      );

      return;
    }


    const numericAmount =
      Number(amount);


    if (
      !Number.isFinite(
        numericAmount
      )
    ) {
      setFeeError(
        'Please enter a valid numeric amount.'
      );

      return;
    }


    if (
      numericAmount <= 0
    ) {
      setFeeError(
        'The execution fee must be greater than zero.'
      );

      return;
    }


    setSavingFee(true);
    setError('');


    try {
      const updatedBooking =
        await apiFetch(
          `/api/v2/bookings/${id}/`,
          {
            method: 'PATCH',
            body: JSON.stringify({
              execution_fee:
                amount,
            }),
          }
        );


      /*
       * Django should return the updated
       * booking. Use it immediately.
       */
      if (updatedBooking) {
        setBooking(
          updatedBooking
        );

        setFeeInput(
          updatedBooking.execution_fee !== null &&
          updatedBooking.execution_fee !== undefined
            ? updatedBooking.execution_fee
            : amount
        );
      } else {
        await loadBooking();
      }


      setFeeSuccess(
        'Execution fee saved successfully.'
      );

    } catch (err) {
      setFeeError(
        err.message ||
          'Could not save the execution fee.'
      );
    } finally {
      setSavingFee(false);
    }
  };


  /* ============================================================
     ADMIN — CONFIRM BOOKING
  ============================================================ */

  const handleConfirm = async () => {
    setError('');
    setFeeError('');
    setFeeSuccess('');


    const hasCompletedPayment =
      booking?.payments?.some(
        (payment) =>
          payment.status === 'completed'
      );


    if (!hasCompletedPayment) {
      setError(
        'The booking cannot be confirmed until payment has been completed.'
      );

      return;
    }


    try {
      await apiFetch(
        `/api/v2/bookings/${id}/`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: 'confirmed',
          }),
        }
      );


      await loadBooking();

    } catch (err) {
      setError(
        err.message ||
          'Could not confirm this booking.'
      );
    }
  };


  /* ============================================================
     CLIENT — CANCEL BOOKING
  ============================================================ */

  const handleCancel = async () => {
    const confirmed =
      window.confirm(
        'Are you sure you want to cancel this booking?'
      );


    if (!confirmed) {
      return;
    }


    setError('');


    try {
      await apiFetch(
        `/api/v2/bookings/${id}/`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: 'cancelled',
          }),
        }
      );


      await loadBooking();

    } catch (err) {
      setError(
        err.message ||
          'Could not cancel this booking.'
      );
    }
  };


  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <Loader label="Loading booking…" />
    );
  }


  /* ============================================================
     ERROR
  ============================================================ */

  if (error && !booking) {
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center px-6">

        <div className="text-center">

          <p className="text-red-700">
            {error}
          </p>

          <Link
            to={
              role === 'admin'
                ? '/dashboards/admin?section=bookings'
                : '/dashboards/client'
            }
            className="inline-block mt-5 text-sm text-brass hover:text-brass-bright"
          >
            ← Back
          </Link>

        </div>

      </div>
    );
  }


  if (!booking) {
    return null;
  }


  /* ============================================================
     PAYMENT STATE
  ============================================================ */

  const hasCompletedPayment =
    booking.payments?.some(
      (payment) =>
        payment.status === 'completed'
    );


  const hasPendingPayment =
    booking.payments?.some(
      (payment) =>
        payment.status === 'pending'
    );


  const canPay =
    role === 'client' &&
    booking.status === 'pending_payment' &&
    booking.execution_fee !== null &&
    booking.execution_fee !== undefined &&
    Number(booking.execution_fee) > 0 &&
    !hasCompletedPayment &&
    !hasPendingPayment;


  const formattedFee =
    booking.execution_fee !== null &&
    booking.execution_fee !== undefined
      ? Number(
          booking.execution_fee
        ).toLocaleString(
          'en-KE',
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }
        )
      : null;


  return (
    <div className="min-h-screen bg-parchment">

      {/* ======================================================
          HEADER
      ======================================================= */}

      <header className="bg-espresso pt-28 pb-10">

        <div className="container-site">

          <Link
            to={
              role === 'admin'
                ? '/dashboards/admin?section=bookings'
                : '/dashboards/client'
            }
            className="label text-parchment/50 hover:text-parchment/80"
          >
            ← Back
          </Link>


          <div className="flex items-center gap-4 mt-4 flex-wrap">

            <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] text-parchment">
              {booking.mood_board_title ||
                `Booking #${booking.id}`}
            </h1>


            <span
              className={`label !normal-case !tracking-normal rounded-full px-3 py-1 ${
                STATUS_STYLES[
                  booking.status
                ] ||
                'bg-brass/20 text-brass-bright'
              }`}
            >
              {booking.status?.replace(
                /_/g,
                ' '
              )}
            </span>

          </div>


          <p className="text-parchment/70 mt-2">
            {booking.address ||
              'No address provided'}
          </p>


          {booking.scheduled_date && (
            <p className="text-parchment/70">
              {new Date(
                booking.scheduled_date
              ).toLocaleString(
                'en-KE',
                {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }
              )}
            </p>
          )}

        </div>

      </header>


      {/* ======================================================
          MAIN CONTENT
      ======================================================= */}

      <div className="container-site py-12 grid grid-cols-1 min-[901px]:grid-cols-[1fr_1fr] gap-12">

        {/* ====================================================
            DETAILS
        ===================================================== */}

        <section>

          <h2 className="label text-walnut mb-4">
            Details
          </h2>


          <dl className="space-y-3 text-sm">

            <Row
              label="Client"
              value={
                booking.client_username ||
                'Not available'
              }
            />


            <Row
              label="Designer"
              value={
                booking.designer_username ||
                'Unassigned'
              }
            />


            <Row
              label="Execution fee"
              value={
                formattedFee
                  ? `KES ${formattedFee}`
                  : 'Not set yet'
              }
            />


            {booking.notes && (
              <Row
                label="Notes"
                value={
                  booking.notes
                }
              />
            )}

          </dl>


          {/* ==================================================
              ADMIN CONTROLS
          =================================================== */}

          {role === 'admin' && (

            <div className="mt-8 flex flex-col gap-4">

              {/* ==============================================
                  SET / UPDATE FEE
              =============================================== */}

              <form
                onSubmit={
                  handleSetFee
                }
                className="border border-line rounded-lg p-5 bg-white/40 flex flex-col gap-3"
              >

                <div>

                  <p className="label text-walnut">

                    {booking.execution_fee !==
                      null &&
                    booking.execution_fee !==
                      undefined
                      ? 'Update execution fee'
                      : 'Set execution fee'}

                  </p>

                  <p className="text-ink/50 text-xs mt-1">
                    This amount will be used as the
                    client's M-Pesa payment amount.
                  </p>

                </div>


                <div className="relative">

                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink/40">
                    KES
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      feeInput
                    }
                    onChange={(event) => {
                      setFeeInput(
                        event.target.value
                      );

                      setFeeError('');
                      setFeeSuccess('');
                    }}
                    placeholder="Enter amount"
                    disabled={
                      savingFee
                    }
                    className="w-full border border-line rounded px-3 py-2 pl-12 text-sm bg-white disabled:opacity-60"
                  />

                </div>


                {feeError && (
                  <div className="bg-red-900/10 border border-red-800/30 text-red-700 rounded px-3.5 py-3 text-sm">
                    {feeError}
                  </div>
                )}


                {feeSuccess && (
                  <div className="bg-sage/10 border border-sage/30 text-sage rounded px-3.5 py-3 text-sm">
                    {feeSuccess}
                  </div>
                )}


                <button
                  type="submit"
                  disabled={
                    savingFee
                  }
                  className="bg-brass text-espresso font-semibold rounded py-2.5 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
                >
                  {savingFee
                    ? 'Saving…'
                    : booking.execution_fee !==
                        null &&
                      booking.execution_fee !==
                        undefined
                    ? 'Update Amount'
                    : 'Set Amount'}
                </button>

              </form>


              {/* ==============================================
                  PAYMENT CONFIRMATION
              =============================================== */}

              {booking.status ===
                'pending_payment' &&
                hasCompletedPayment && (

                  <button
                    type="button"
                    onClick={
                      handleConfirm
                    }
                    className="bg-sage/25 text-sage font-semibold rounded py-2.5 text-sm hover:bg-sage/35 transition-colors"
                  >
                    Confirm Booking
                  </button>

                )}

            </div>

          )}


          {/* ==================================================
              CLIENT CANCELLATION
          =================================================== */}

          {role === 'client' &&
            booking.status ===
              'pending_payment' && (

              <button
                type="button"
                onClick={
                  handleCancel
                }
                className="mt-6 text-red-700 text-sm border-b border-red-700/40 hover:border-red-700"
              >
                Cancel this booking
              </button>

            )}

        </section>


        {/* ====================================================
            PAYMENT
        ===================================================== */}

        <section>

          <h2 className="label text-walnut mb-4">
            Payment
          </h2>


          {/* ==================================================
              CLIENT — APPROVED / PAYMENT READY
          =================================================== */}

          {role === 'client' &&
            booking.status ===
              'pending_payment' && (

              <div className="bg-sage/10 border border-sage/30 text-sage rounded-lg p-4 text-sm mb-5">

                <p className="font-semibold mb-1">
                  Your booking has been approved.
                </p>

                {booking.execution_fee ? (

                  <p>
                    The execution fee has been set
                    to{' '}
                    <strong>
                      KES {formattedFee}
                    </strong>
                    . You can now proceed with
                    payment.
                  </p>

                ) : (

                  <p>
                    The booking has been approved,
                    but the administrator has not
                    set the execution fee yet.
                  </p>

                )}

              </div>

            )}


          {/* ==================================================
              CLIENT — WAITING FOR ADMIN
          =================================================== */}

          {role === 'client' &&
            (
              booking.status ===
                'pending' ||
              booking.status ===
                'pending_approval'
            ) && (

              <div className="bg-brass/10 border border-brass/30 text-brass-bright rounded-lg p-4 text-sm mb-5">

                Your booking request is waiting for
                administrator approval.

              </div>

            )}


          {/* ==================================================
              CLIENT — PAYMENT PENDING
          =================================================== */}

          {role === 'client' &&
            hasPendingPayment && (

              <div className="bg-brass/10 border border-brass/30 text-brass-bright rounded-lg p-4 text-sm mb-5">

                <p className="font-semibold mb-1">
                  Payment request sent.
                </p>

                <p>
                  Check your phone and complete
                  the M-Pesa payment. We are
                  waiting for confirmation.
                </p>

              </div>

            )}


          {/* ==================================================
              GENERAL ERROR
          =================================================== */}

          {error && (

            <div className="bg-red-900/10 border border-red-800/30 text-red-700 rounded px-3.5 py-3 text-sm mb-4">
              {error}
            </div>

          )}


          {/* ==================================================
              PAYMENT HISTORY
          =================================================== */}

          <div className="flex flex-col gap-3 mb-6">

            {booking.payments?.map(
              (payment) => (

                <div
                  key={
                    payment.id
                  }
                  className="border border-line rounded-lg p-4 bg-white/40 text-sm"
                >

                  <div className="flex justify-between items-center gap-4">

                    <span className="font-semibold">
                      KES{' '}
                      {Number(
                        payment.amount
                      ).toLocaleString(
                        'en-KE'
                      )}
                    </span>


                    <span
                      className={`label !normal-case !tracking-normal rounded-full px-2.5 py-0.5 ${
                        payment.status ===
                        'completed'
                          ? 'bg-sage/25 text-sage'
                          : payment.status ===
                            'failed'
                          ? 'bg-red-950/10 text-red-700'
                          : 'bg-brass/20 text-brass-bright'
                      }`}
                    >
                      {
                        payment.status
                      }
                    </span>

                  </div>


                  {payment.phone_number && (
                    <p className="text-ink/50 mt-1">
                      {
                        payment.phone_number
                      }
                    </p>
                  )}


                  {payment.mpesa_receipt_number && (

                    <p className="text-ink/50 text-xs mt-1">
                      Receipt:{' '}
                      {
                        payment.mpesa_receipt_number
                      }
                    </p>

                  )}


                  {payment.status ===
                    'pending' && (

                    <p className="text-brass-bright text-xs mt-2">
                      Waiting for M-Pesa
                      confirmation — check your
                      phone.
                    </p>

                  )}

                </div>

              )
            )}


            {(!booking.payments ||
              booking.payments.length ===
                0) && (

              <p className="text-ink/50 text-sm">
                No payment attempts yet.
              </p>

            )}

          </div>


          {/* ==================================================
              CLIENT PAYMENT FORM
          =================================================== */}

          {canPay && (

            <form
              onSubmit={
                handlePay
              }
              className="border border-line rounded-lg p-5 bg-white/40 flex flex-col gap-3"
            >

              <div>

                <p className="label text-walnut">
                  Pay KES{' '}
                  {formattedFee}{' '}
                  via M-Pesa
                </p>

                <p className="text-ink/50 text-xs mt-1">
                  The payment amount is fixed by
                  the administrator.
                </p>

              </div>


              <input
                type="tel"
                placeholder="2547XXXXXXXX"
                value={
                  phoneNumber
                }
                onChange={(event) =>
                  setPhoneNumber(
                    event.target.value
                  )
                }
                required
                disabled={
                  payingNow
                }
                className="border border-line rounded px-3 py-2 text-sm bg-white disabled:opacity-60"
              />


              <button
                type="submit"
                disabled={
                  payingNow
                }
                className="bg-brass text-espresso font-semibold rounded py-2.5 text-sm hover:bg-brass-bright transition-colors disabled:opacity-60"
              >
                {payingNow
                  ? 'Sending payment request…'
                  : `Pay KES ${formattedFee} with M-Pesa`}
              </button>

            </form>

          )}


          {/* ==================================================
              FEE NOT SET
          =================================================== */}

          {role === 'client' &&
            booking.status ===
              'pending_payment' &&
            (
              booking.execution_fee ===
                null ||
              booking.execution_fee ===
                undefined ||
              Number(
                booking.execution_fee
              ) <= 0
            ) &&
            !hasCompletedPayment && (

              <div className="border border-line rounded-lg p-5 bg-white/40">

                <p className="font-display text-xl text-ink">
                  Payment amount not set
                </p>

                <p className="text-ink/50 text-sm mt-2">
                  The administrator has approved
                  this booking, but the execution
                  fee has not been set yet. You will
                  be able to pay once the amount is
                  available.
                </p>

              </div>

            )}


          {/* ==================================================
              ALREADY PAID
          =================================================== */}

          {role === 'client' &&
            hasCompletedPayment && (

              <div className="bg-sage/10 border border-sage/30 text-sage rounded-lg p-5">

                <p className="font-semibold">
                  Payment completed
                </p>

                <p className="text-sm mt-1">
                  Your payment has been received.
                  The administrator will confirm
                  the booking.
                </p>

              </div>

            )}

        </section>

      </div>

    </div>
  );
}


/* ============================================================
   ROW
============================================================ */

function Row({ label, value }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-4">

      <dt className="text-ink/50">
        {label}
      </dt>

      <dd className="text-ink">
        {value}
      </dd>

    </div>
  );
}