import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractBook(payload) {
  if (!payload) return null;
  if (payload.book && typeof payload.book === 'object') return payload.book;
  if (payload.data && typeof payload.data === 'object') return payload.data;
  return payload;
}

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      if (!id) {
        setError('Invalid book ID.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await axios.get(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        const record = extractBook(response.data);
        if (!record || (!record.id && !record.title)) {
          setError('Book not found.');
          setBook(null);
        } else {
          setBook(record);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return;
        if (err.response?.status === 404) {
          setError('This book could not be found in the library catalog.');
        } else {
          const message =
            err.response?.data?.message ||
            'Unable to load book details. Please try again.';
          setError(Array.isArray(message) ? message.join(', ') : message);
        }
        setBook(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 h-24 w-full animate-pulse rounded bg-slate-100" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <p role="alert" className="text-base font-semibold text-red-700">
          {error || 'Book not found.'}
        </p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          ← Back to Catalog
        </Link>
      </div>
    );
  }

  const genreName =
    typeof book.genre === 'string'
      ? book.genre
      : book.genre?.name || book.genreName || 'Uncategorized';

  const metadataRows = [
    { label: 'Genre', value: genreName },
    { label: 'Author', value: book.author || 'Unknown Author' },
    { label: 'ISBN', value: book.isbn || 'Not provided' },
    {
      label: 'Published Year',
      value: book.publishedYear ?? book.year ?? 'Not specified',
    },
    {
      label: 'Publisher',
      value: book.publisher || 'Not specified',
    },
    {
      label: 'Available Copies',
      value:
        typeof book.availableCopies === 'number'
          ? String(book.availableCopies)
          : book.status || 'Not specified',
    },
  ];

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6">
        <Link
          to="/"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Back to Catalog
        </Link>
      </div>

      <div className="border-b border-slate-200 pb-6">
        <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {genreName}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          {book.title || 'Untitled Book'}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Written by{' '}
          <span className="font-medium text-slate-800">
            {book.author || 'Unknown Author'}
          </span>
        </p>
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Overview / Synopsis
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {book.description ||
            book.summary ||
            'No description available for this book.'}
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {metadataRows.map((item) => (
          <div key={item.label} className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}