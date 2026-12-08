import { useEffect, useState } from 'react';

export default function SearchBar({
  onSearch,
  initialValue = '',
  delay = 400,
  placeholder = 'Search by title or author...',
}) {
  const [inputValue, setInputValue] = useState(initialValue);

  useEffect(() => {
    setInputValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      onSearch(inputValue.trim());
    }, delay);

    return () => {
      clearTimeout(timerId);
    };
  }, [inputValue, delay, onSearch]);

  const handleClear = () => {
    setInputValue('');
    onSearch('');
  };

  return (
    <div className="relative flex-1">
      <label htmlFor="catalog-search" className="sr-only">
        Search books by title or author
      </label>
      <input
        id="catalog-search"
        type="search"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 pr-10 text-sm text-slate-900 placeholder-slate-400 shadow-xs focus:border-slate-500 focus:outline-none"
      />
      {inputValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          Clear
        </button>
      )}
    </div>
  );
}