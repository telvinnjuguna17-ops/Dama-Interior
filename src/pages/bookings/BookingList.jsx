import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Loader from '../../components/Loader';
import DashboardLayout from '../../components/DashboardLayout';


/**
 * Client-facing bookings list.
 *
 * There's no flat "all bookings" endpoint on the backend (bookings are
 * scoped per mood board) — see the project handoff doc's pending tasks.
 * This page works around that by reusing /api/v2/dashboards/client/'s
 * upcoming_bookings_list, which is the only booking data actually exposed
 * to a client today. That means this page can only ever show what that
 * field returns — if it's capped to "upcoming" only, past/completed/
 * cancelled bookings won't appear here either. Labeled "Bookings" rather
 * than "All Bookings" for that reason; a true history view needs a real
 * backend endpoint.
 */
export default function BookingsList() {
  const [bookings, setBookings] =
    useState(null);

  const [error, setError] =
    useState('');


  useEffect(() => {
    apiFetch(
      '/api/v2/dashboards/client/'
    )
      .then((data) => {
        setBookings(
          Array.isArray(
            data?.upcoming_bookings_list
          )
            ? data.upcoming_bookings_list
            : []
        );
      })
      .catch((err) => {
        console.error(
          'Could not load bookings:',
          err
        );

        setError(
          err.message ||
            'Could not load your bookings.'
        );
      });
  }, []);


  if (error) {
    return (
      <DashboardLayout>
        <p className="text-red-700 text-center py-16">
          {error}
        </p>
      </DashboardLayout>
    );
  }


  if (!bookings) {
    return (
      <DashboardLayout>
        <Loader label="Loading your bookings…" />
      </DashboardLayout>
    );
  }


  return (
    <DashboardLayout>

      <div className="min-h-screen bg-parchment">

        <header className="bg-espresso pt-16 min-[861px]:pt-8 pb-6 border-b border-line-dark">

          <div className="container-site">

            <p className="label text-brass-bright !text-[0.62rem] !tracking-[0.16em] mb-1">
              Studio
            </p>

            <h1 className="font-display text-[clamp(1.4rem,2.6vw,1.9rem)] text-parchment">
              Your bookings.
            </h1>

          </div>

        </header>


        <div className="container-site py-12">

          <div className="flex flex-col gap-3 max-w-[640px]">

            {bookings.map((booking) => (

              <Link
                key={booking.id}
                to={`/bookings/${booking.id}`}
                className="border border-line rounded-lg p-4 bg-white/40 hover:border-walnut transition-colors"
              >

                <div className="flex justify-between items-center">

                  <span className="text-ink font-medium">
                    {
                      booking.mood_board_title
                    }
                  </span>


                  <span className="label text-walnut">
                    {String(
                      booking.status ||
                        ''
                    ).replace(
                      /_/g,
                      ' '
                    )}
                  </span>

                </div>


                {booking.scheduled_date && (
                  <p className="text-ink/50 text-sm mt-1">
                    {new Date(
                      booking.scheduled_date
                    ).toLocaleDateString(
                      'en-KE',
                      {
                        dateStyle:
                          'medium',
                      }
                    )}
                  </p>
                )}

              </Link>

            ))}


            {bookings.length === 0 && (

              <p className="text-ink/50 text-sm">
                No bookings yet. Approve a mood board to schedule one.
              </p>

            )}

          </div>

        </div>

      </div>

    </DashboardLayout>
  );
}