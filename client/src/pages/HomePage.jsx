import { useCallback, useState } from 'react';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  // STRETCH: Sort state by title or author
  const [sortBy, setSortBy] = useState('');

  const handleSearch = useCallback((nextSearch) => {
    setSearch(nextSearch);
  }, []);

  const handleGenreChange = useCallback((nextGenreId) => {
    setGenreId(nextGenreId);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setGenreId('');
    setSortBy('');
  }, []);

  return (
    <section aria-labelledby="catalog-heading" className="space-y-6">
      <div>
        <h1 id="catalog-heading" className="text-2xl font-bold text-slate-900">
          Library Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search by title or author and filter books by genre.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar onSearch={handleSearch} initialValue={search} />
        <GenreFilter
          selectedGenreId={genreId}
          onGenreChange={handleGenreChange}
        />

        {/* STRETCH: Sort control by title or author */}
        <div className="w-full sm:w-52">
          <label htmlFor="sort-books" className="sr-only">
            Sort books
          </label>
          <select
            id="sort-books"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort books"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs focus:border-slate-500 focus:outline-none"
          >
            <option value="">Sort: Default</option>
            <option value="title_asc">Title (A - Z)</option>
            <option value="title_desc">Title (Z - A)</option>
            <option value="author_asc">Author (A - Z)</option>
            <option value="author_desc">Author (Z - A)</option>
          </select>
        </div>
      </div>

      <BookGrid
        genreId={genreId}
        search={search}
        sortBy={sortBy}
        onResetFilters={handleResetFilters}
      />
    </section>
  );
}