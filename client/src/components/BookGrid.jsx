import { useEffect, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractBooks(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.books)) return payload.books;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

// STRETCH: Client-side sort fallback so sorting by title or author works even if
// GET /books does not yet implement sort query parameters on the backend.
function sortBooks(list, sortBy) {
  if (!sortBy) return list;
  const copy = [...list];
  const compare = (a, b, field, dir = 1) => {
    const valA = String(a?.[field] ?? '').toLowerCase();
    const valB = String(b?.[field] ?? '').toLowerCase();
    return valA.localeCompare(valB) * dir;
  };

  switch (sortBy) {
    case 'title_asc':
      return copy.sort((a, b) => compare(a, b, 'title', 1));
    case 'title_desc':
      return copy.sort((a, b) => compare(a, b, 'title', -1));
    case 'author_asc':
      return copy.sort((a, b) => compare(a, b, 'author', 1));
    case 'author_desc':
      return copy.sort((a, b) => compare(a, b, 'author', -1));
    default:
      return copy;
  }
}

// STRETCH: Skeleton loading cards instead of plain 'Loading...' text
function BookSkeletonGrid() {
  return (
    <div
      aria-label="Loading books"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="h-4 w-24 rounded-full bg-slate-200" />
          <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-1/2 rounded bg-slate-200" />
          <div className="mt-4 h-16 w-full rounded bg-slate-100" />
          <div className="mt-5 h-4 w-28 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({
  genreId = '',
  search = '',
  sortBy = '',
  onResetFilters,
}) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      try {
        setLoading(true);
        setError('');

        const params = {};
        if (genreId) params.genreId = genreId;
        if (search) params.search = search;

        // STRETCH: Optional sort params if your backend supports them:
        // if (sortBy) params.sortBy = sortBy;

        const response = await axios.get(`${API_URL}/books`, {
          params,
          signal: controller.signal,
        });

        setBooks(extractBooks(response.data));
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return;
        const message =
          err.response?.data?.message ||
          'Unable to load books from the catalog. Please try again.';
        setError(Array.isArray(message) ? message.join(', ') : message);
        setBooks([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search, sortBy, retryToken]);

  if (loading) {
    return <BookSkeletonGrid />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
      >
        <h2 className="text-base font-semibold text-red-900">
          Failed to Load Catalog
        </h2>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => setRetryToken((prev) => prev + 1)}
          className="mt-4 rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          Retry
        </button>
      </div>
    );
  }

  const displayedBooks = sortBooks(books, sortBy);

  if (displayedBooks.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          No books match your current criteria
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Try clearing your search term or selecting a different genre.
        </p>
        {(search || genreId) && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {displayedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}