import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import BookingModal from "../components/BookingModal";
import EventCard from "../components/EventCard";
import { inputClass } from "../styles";

const emptyFilters = {
  name: "",
  venue: "",
  category: "",
  min_price: "",
  max_price: "",
  from_date: "",
  to_date: "",
};
const categoryTabs = ["Concert", "Conference", "Theatre", "Sports"];
function Field({ label, children }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wide text-[#6b5a78]">
      {label}
      {children}
    </label>
  );
}

export default function Events() {
  const [filters, setFilters] = useState(emptyFilters);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null); // the event being booked
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // bump to reload the list
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const hasFilters = Object.values(filters).some((value) => value !== "");

  function update(field) {
    return (e) =>
      setFilters((current) => ({ ...current, [field]: e.target.value }));
  }

  // Search 300 ms after the user stops typing; ignore out-of-date responses.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      api("/api/events/search", { params: filters })
        .then((data) => {
          if (cancelled) return;
          setEvents(data);
          setError("");
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, reloadKey]);

  function handleBooked(event, tickets) {
    setBooking(null);
    setNotice(
      `Booked ${tickets} ${tickets === 1 ? "ticket" : "tickets"} for ${event.name}.`,
    );
    setReloadKey((key) => key + 1); // refresh the seats left
  }

  return (
    <div>
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#3368A0] via-[#4D88AE] to-[#66A3BF] px-8 py-7 shadow-xl shadow-purple-900/10 sm:px-12 sm:py-9">
        <div className="relative z-10">
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-purple-100">
            DISCOVER YOUR NEXT EXPERIENCE
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Find your next unforgettable event.
          </h1>

          <p className="mt-2 text-sm text-purple-100 sm:text-base">
            From live music to technology, discover experiences worth showing up
            for.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#C8DFDB]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
      </section>

      {notice && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span>
            {notice}{" "}
            <Link to="/bookings" className="font-semibold underline">
              View my bookings
            </Link>
          </span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setNotice("")}
            className="text-lg leading-none text-emerald-800"
          >
            ×
          </button>
        </div>
      )}

      {/* Category Navigation */}
      {/* Category Navigation */}
      <section className="mt-7 mb-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#46335e]">
            Explore Categories
          </h2>
          <span className="text-xs font-medium text-[#897e90]">
            Find your interest
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {["All Events", ...categoryTabs].map((label) => {
            const value = label === "All Events" ? "" : label.toLowerCase();
            const active = filters.category.trim().toLowerCase() === value;

            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setFilters((current) => ({ ...current, category: value }))
                }
                className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "border-[#3368A0] bg-[#3368A0] text-white shadow-md shadow-[#3368A0]/20"
                    : "border-[#e7dfea] bg-white/70 text-[#634d70] hover:border-[#66A3BF]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-white/70 bg-white/70 p-5 shadow-lg shadow-purple-900/5 backdrop-blur">
        {/* Main search */}
        <div>
          <label className="mb-2 block text-sm font-bold text-[#46335e]">
            Find your next event
          </label>

          <div className="flex items-center gap-3 rounded-2xl border border-[#e7dfea] bg-white px-4 py-3 shadow-sm focus-within:border-[#a77bd4]">
            <span className="text-xl text-[#8966b0]">⌕</span>
            <input
              value={filters.name}
              onChange={update("name")}
              placeholder="Search events by name..."
              className="w-full bg-transparent text-sm text-[#30243c] outline-none placeholder:text-[#a69bab]"
            />
            {filters.name && (
              <button
                type="button"
                onClick={() =>
                  setFilters((current) => ({ ...current, name: "" }))
                }
                className="text-sm font-semibold text-[#7655b5]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Advanced filters toggle */}
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowMoreFilters((current) => !current)}
            className="flex items-center gap-2 text-sm font-semibold text-[#7655b5] hover:text-[#54347f]"
          >
            <span>{showMoreFilters ? "−" : "+"}</span>
            {showMoreFilters ? "Hide filters" : "More filters"}
          </button>

          <button
            type="button"
            disabled={!hasFilters}
            onClick={() => setFilters(emptyFilters)}
            className="text-sm font-semibold text-[#897e90] transition hover:text-[#7655b5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear all
          </button>
        </div>

        {/* Advanced filters */}
        {showMoreFilters && (
          <div className="mt-5 grid gap-4 border-t border-[#eee5f2] pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Venue">
              <input
                value={filters.venue}
                onChange={update("venue")}
                placeholder="e.g. Arena"
                className={inputClass}
              />
            </Field>

            <Field label="Category">
              <input
                value={filters.category}
                onChange={update("category")}
                placeholder="e.g. concert"
                className={inputClass}
              />
            </Field>

            <Field label="Min price (₹)">
              <input
                type="number"
                min="0"
                value={filters.min_price}
                onChange={update("min_price")}
                className={inputClass}
              />
            </Field>

            <Field label="Max price (₹)">
              <input
                type="number"
                min="0"
                value={filters.max_price}
                onChange={update("max_price")}
                className={inputClass}
              />
            </Field>

            <Field label="From date">
              <input
                type="date"
                value={filters.from_date}
                onChange={update("from_date")}
                className={inputClass}
              />
            </Field>

            <Field label="To date">
              <input
                type="date"
                value={filters.to_date}
                onChange={update("to_date")}
                className={inputClass}
              />
            </Field>
          </div>
        )}
      </section>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <p className="mt-6 text-sm font-medium text-[#6b5a78]" aria-live="polite">
        {loading
          ? "Loading events..."
          : `${events.length} ${events.length === 1 ? "event" : "events"} found`}
      </p>

      {!loading && !error && events.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-[#d9cce6] bg-white/50 p-10 text-center text-[#6b5a78]">
          No events match your search. Try clearing some filters.
        </div>
      )}

      <div
        className={`mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}
      >
        {events.map((event) => (
          <EventCard key={event.id} event={event} onBook={setBooking} />
        ))}
      </div>

      {booking && (
        <BookingModal
          event={booking}
          onClose={() => setBooking(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}
