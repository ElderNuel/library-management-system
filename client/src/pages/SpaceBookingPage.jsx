import { useEffect, useState } from 'react';
import { useReadingList } from '../context/ReadingListContext';

const STUDY_SPACES = [
  { id: '1', name: 'Room A (4 seats - Quiet Study)' },
  { id: '2', name: 'Room B (8 seats - Group Collaboration)' },
  { id: '3', name: 'Reading Alcove C (2 seats - Research)' },
];
const BOOKINGS_STORAGE_KEY = 'library_space_bookings';

function readInitialBookings() {
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(BOOKINGS_STORAGE_KEY) || '[]'
    );
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [bookings, setBookings] = useState(readInitialBookings);

  const { readingList } = useReadingList();

  useEffect(() => {
    try {
      window.localStorage.setItem(
        BOOKINGS_STORAGE_KEY,
        JSON.stringify(bookings)
      );
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [bookings]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    if (!formData.spaceId || !formData.date || !formData.startTime || !formData.endTime) {
      setErrorMessage('Please select a space, date, start time, and end time.');
      return;
    }

    if (formData.date < getToday()) {
      setErrorMessage('Booking date cannot be in the past.');
      return;
    }

    if (formData.endTime <= formData.startTime) {
      setErrorMessage('End time must be later than start time.');
      return;
    }

    const chosenSpace = STUDY_SPACES.find((s) => s.id === formData.spaceId);
    const newBooking = {
      id: `${Date.now()}-${formData.spaceId}`,
      spaceId: formData.spaceId,
      spaceName: chosenSpace?.name || `Space #${formData.spaceId}`,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      readingListCount: readingList.length,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setStatusMessage(
      `Booking request recorded for ${newBooking.spaceName} on ${newBooking.date} (${newBooking.startTime} - ${newBooking.endTime}).`
    );
    setFormData({ spaceId: '', date: '', startTime: '', endTime: '' });
  };

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Study Space Booking
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Reserve a library study space for a specific date and time window.
          {readingList.length > 0
            ? ` You currently have ${readingList.length} book(s) in your reading list.`
            : ''}
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {statusMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="spaceId"
              className="block text-sm font-medium text-slate-700"
            >
              Study Space
            </label>
            <select
              id="spaceId"
              name="spaceId"
              value={formData.spaceId}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
            >
              <option value="">Select a study space</option>
              {STUDY_SPACES.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              min={getToday()}
              value={formData.date}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="startTime"
                className="block text-sm font-medium text-slate-700"
              >
                Start Time
              </label>
              <input
                id="startTime"
                name="startTime"
                type="time"
                value={formData.startTime}
                onChange={handleChange}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="endTime"
                className="block text-sm font-medium text-slate-700"
              >
                End Time
              </label>
              <input
                id="endTime"
                name="endTime"
                type="time"
                value={formData.endTime}
                onChange={handleChange}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Request Booking
          </button>
        </form>
      </div>

      {bookings.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Session Booking Requests
          </h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {bookings.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {item.spaceName}
                  </span>
                  <span className="ml-2 text-slate-600">
                    {item.date} ({item.startTime} - {item.endTime})
                  </span>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  Pending
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}