import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  if (!book) return null;

  const genreLabel =
    typeof book.genre === 'string'
      ? book.genre
      : book.genre?.name || book.genreName || 'Uncategorized';

  const availabilityText =
    typeof book.availableCopies === 'number'
      ? book.availableCopies > 0
        ? `${book.availableCopies} available`
        : 'Checked out'
      : book.status || (book.isAvailable === false ? 'Checked out' : 'Available');

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {genreLabel}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {availabilityText}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-semibold text-slate-900 line-clamp-2">
          {book.title || 'Untitled Book'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          by {book.author || 'Unknown Author'}
        </p>

        {book.description && (
          <p className="mt-3 text-sm text-slate-600 line-clamp-3">
            {book.description}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-400">
          {book.publishedYear || book.year || ''}
        </span>
        <Link
          to={`/books/${book.id}`}
          className="text-sm font-semibold text-slate-900 underline-offset-4 hover:underline"
        >
          View Details →
        </Link>
      </div>
    </article>
  );
}