import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Reading List</h1>
          <p className="mt-1 text-sm text-slate-600">
            Saved books persist automatically in your browser across refreshes.
          </p>
        </div>

        {readingList.length > 0 && (
          <button
            type="button"
            onClick={clearList}
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            Clear Reading List
          </button>
        )}
      </div>

      {readingList.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            Your reading list is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse the catalog and add books to keep track of what you want to read.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {readingList.map((book) => (
            <li
              key={book.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <Link
                  to={`/books/${book.id}`}
                  className="text-base font-semibold text-slate-900 hover:underline"
                >
                  {book.title || 'Untitled Book'}
                </Link>
                <p className="text-sm text-slate-600">
                  by {book.author || 'Unknown Author'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeBook(book.id)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}