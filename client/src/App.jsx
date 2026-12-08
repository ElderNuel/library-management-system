import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold tracking-tight text-slate-900">
            Library Catalog
          </Link>
          <nav aria-label="Primary Navigation">
            <Link
              to="/"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Browse Books
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                <h2 className="text-lg font-semibold">Page not found</h2>
                <p className="mt-2 text-sm text-slate-600">
                  The requested page does not exist.
                </p>
                <Link
                  to="/"
                  className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Back to Catalog
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}