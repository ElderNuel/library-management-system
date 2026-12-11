import { Link, NavLink } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { readingList } = useReadingList();
  const { isAuthenticated, user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-slate-900 underline underline-offset-4' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          Library Catalog
        </Link>

        <nav aria-label="Primary Navigation" className="flex flex-wrap items-center gap-5">
          <NavLink to="/" end className={linkClass}>
            Catalog
          </NavLink>

          <NavLink to="/reading-list" className={linkClass}>
            Reading List ({readingList.length})
          </NavLink>

          <NavLink to="/bookings" className={linkClass}>
            Space Booking
          </NavLink>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600">
                {user?.name || user?.email || 'Member'}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}