import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';

const NAVIGATION = {
  admin: [
    {
      group: 'Workspace',
      items: [
        {
          label: 'Overview',
          path: '/dashboards/admin',
        },
      ],
    },
    {
      group: 'Project Workflow',
      items: [
        {
          label: 'Clients',
          path: '/dashboards/admin?section=clients',
        },
        {
          label: 'Mood Boards',
          path: '/dashboards/admin?section=moodboards',
        },
        {
          label: 'Bookings',
          path: '/dashboards/admin?section=bookings',
        },
        {
          label: 'Payments',
          path: '/dashboards/admin?section=payments',
        },
        {
          label: 'Operations',
          path: '/dashboards/admin?section=operations',
        },
      ],
    },
    {
      group: 'Design Studio',
      items: [
        {
          label: 'Room Renders',
          path: '/dashboards/admin?section=renders',
        },
        {
          label: 'Portfolio',
          path: '/portfolio',
        },
      ],
    },
    {
      group: 'Management',
      items: [
        {
          label: 'Designers',
          path: '/dashboards/admin?section=designers',
        },
      ],
    },
  ],

  designer: [
    {
      group: 'Workspace',
      items: [
        {
          label: 'Dashboard',
          path: '/dashboards/designer',
        },
      ],
    },
    {
      group: 'My Work',
      items: [
        {
          label: 'Mood Boards',
          path: '/studio/moodboards',
        },
        {
          label: 'Bookings',
          path: '/bookings',
        },
        {
          label: 'Portfolio',
          path: '/portfolio',
        },
      ],
    },
  ],

  client: [
    {
      group: 'My Project',
      items: [
        {
          label: 'Dashboard',
          path: '/dashboards/client',
        },
        {
          label: 'Mood Boards',
          path: '/studio/moodboards',
        },
        {
          label: 'My Bookings',
          path: '/bookings',
        },
      ],
    },
    {
      group: 'Explore',
      items: [
        {
          label: 'Portfolio',
          path: '/portfolio',
        },
      ],
    },
  ],
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const role =
    localStorage.getItem('dama_role') || 'client';

  const username =
    localStorage.getItem('dama_username') || 'User';

  const navigation =
    NAVIGATION[role] || NAVIGATION.client;

  const isActive = (item) => {
    const [pathname, query] = item.path.split('?');

    if (location.pathname !== pathname) {
      return false;
    }

    if (!query) {
      return true;
    }

    const params = new URLSearchParams(query);

    return (
      params.get('section') ===
      new URLSearchParams(location.search).get('section')
    );
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      if (role === 'admin') {
        navigate('/dashboards/admin');
      } else if (role === 'designer') {
        navigate('/dashboards/designer');
      } else {
        navigate('/dashboards/client');
      }
    }

    setMobileOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('dama_access_token');
    localStorage.removeItem('dama_refresh_token');
    localStorage.removeItem('dama_username');
    localStorage.removeItem('dama_role');

    navigate('/login');
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="min-[861px]:hidden fixed top-5 left-5 z-40 w-10 h-10 rounded-full bg-espresso text-parchment shadow-lg flex items-center justify-center"
        aria-label="Open navigation"
      >
        ☰
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="min-[861px]:hidden fixed inset-0 z-40 bg-black/40"
        />
      )}

      <aside
        className={`
          fixed
          min-[861px]:sticky
          top-0
          left-0
          z-50
          w-64
          min-h-screen
          shrink-0
          bg-espresso
          text-parchment
          flex
          flex-col
          transition-transform
          duration-300
          ${
            mobileOpen
              ? 'translate-x-0'
              : '-translate-x-full min-[861px]:translate-x-0'
          }
        `}
      >
        {/* Brand */}
        <div className="px-6 py-6 border-b border-line-dark">
          <div className="flex items-start justify-between">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="font-display text-xl leading-none"
            >
              Dama

              <span className="block label text-brass-bright mt-2">
                INTERIORS
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="min-[861px]:hidden text-parchment/60 hover:text-parchment text-xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* User */}
        <div className="px-6 py-5 border-b border-line-dark">
          <p className="label text-parchment/40 !text-[0.58rem]">
            {role} workspace
          </p>

          <p className="font-display text-parchment mt-1 truncate">
            {username}
          </p>
        </div>

        {/* BACK BUTTON */}
        <div className="px-4 pt-4">
          <button
            type="button"
            onClick={handleBack}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border border-line-dark text-parchment/60 hover:text-parchment hover:bg-espresso-soft transition-colors text-sm"
          >
            <span className="text-base">←</span>
            <span>Back</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          {navigation.map((group) => (
            <div
              key={group.group}
              className="mb-7"
            >
              <p className="px-3 mb-2 label text-parchment/35 !text-[0.56rem]">
                {group.group}
              </p>

              <div className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const active = isActive(item);

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`
                        flex
                        items-center
                        justify-between
                        rounded-lg
                        px-3
                        py-2.5
                        text-sm
                        transition-colors
                        ${
                          active
                            ? 'bg-brass text-espresso font-semibold'
                            : 'text-parchment/65 hover:bg-espresso-soft hover:text-parchment'
                        }
                      `}
                    >
                      <span>{item.label}</span>

                      {active && (
                        <span className="w-1.5 h-1.5 rounded-full bg-espresso" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t border-line-dark p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-parchment/60 hover:bg-espresso-soft hover:text-parchment transition-colors"
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}