import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'readingList';
const LEGACY_STORAGE_KEY = 'library_reading_list_v1';

const ReadingListContext = createContext(null);

function readInitialList() {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || book.id === undefined || book.id === null) return state;
      const exists = state.some((item) => String(item.id) === String(book.id));
      if (exists) return state;
      return [...state, book];
    }
    case 'REMOVE_BOOK': {
      const targetId = action.payload?.id ?? action.payload;
      return state.filter((item) => String(item.id) !== String(targetId));
    }
    case 'CLEAR_LIST': {
      return [];
    }
    // STRETCH: Merge guest localStorage books into account list on login without duplicates
    case 'MERGE_BOOKS': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const seen = new Set(state.map((item) => String(item.id)));
      const merged = [...state];
      for (const book of incoming) {
        if (book && book.id !== undefined && book.id !== null) {
          const key = String(book.id);
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(book);
          }
        }
      }
      return merged;
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    readInitialList
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
      window.localStorage.setItem(
        LEGACY_STORAGE_KEY,
        JSON.stringify(readingList)
      );
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [readingList]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (id) => dispatch({ type: 'REMOVE_BOOK', payload: id });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });
  const mergeBooks = (books) => dispatch({ type: 'MERGE_BOOKS', payload: books });
  const isInReadingList = (id) =>
    readingList.some((item) => String(item.id) === String(id));

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeBooks,
        isInReadingList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return ctx;
}