import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function GenreFilter({ selectedGenreId, onGenreChange }) {
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        setGenresError('');
        // Align endpoint/shape if your NestJS genres route is e.g. /api/genres or returns { genres: [...] }
        const response = await axios.get(`${API_URL}/genres`, {
          signal: controller.signal,
        });
        const payload = response.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.genres)
            ? payload.genres
            : Array.isArray(payload?.data)
              ? payload.data
              : [];
        setGenres(list);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return;
        setGenresError('Genres unavailable');
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  return (
    <div className="w-full sm:w-56">
      <label htmlFor="genre-filter" className="sr-only">
        Filter by genre
      </label>
      <select
        id="genre-filter"
        value={selectedGenreId}
        onChange={(e) => onGenreChange(e.target.value)}
        aria-label="Filter by genre"
        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs focus:border-slate-500 focus:outline-none"
      >
        <option value="">All Genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={String(genre.id)}>
            {genre.name}
          </option>
        ))}
      </select>
      {genresError && (
        <p className="mt-1 text-xs text-amber-700">{genresError}</p>
      )}
    </div>
  );
}