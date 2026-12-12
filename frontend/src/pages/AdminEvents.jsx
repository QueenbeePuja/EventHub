import { useEffect, useState } from "react";
import { api } from "../api";
import EventFormModal from "../components/EventFormModal";
import Modal from "../components/Modal";
import { formatDateTime, formatPrice } from "../format";
import { buttonClass, inputClass } from "../styles";
import { getCategoryColors } from "../categoryColors";

function AddSeatsModal({ event, onClose, onDone }) {
  const [seats, setSeats] = useState("10");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api(`/api/events/${event.id}/add-seats`, {
        method: "POST",
        body: { seats: Number(seats) },
      });
      onDone(`Added ${seats} seats to ${event.name}.`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title="Add seats"
      subtitle={`${event.name} currently has ${event.seats_available} seats available.`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#6b5a78]">
          Seats to add
          <input
            type="number"
            required
            min="1"
            step="1"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-[#e7dfea] bg-white py-3 font-semibold text-[#4c2365] transition hover:bg-[#f5effa] disabled:opacity-50"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className={buttonClass}>
            {submitting ? "Adding..." : "Add seats"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null); // { type: "form" | "seats", event }
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api("/api/events")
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
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  function handleSaved(action, name) {
    setModal(null);
    setNotice(`Event "${name}" ${action}.`);
    reload();
  }

  function handleSeatsAdded(message) {
    setModal(null);
    setNotice(message);
    reload();
  }

  async function remove(event) {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await api(`/api/events/${event.id}`, { method: "DELETE" });
      setNotice(`Event "${event.name}" deleted.`);
      reload();
    } catch (err) {
      // e.g. "Cannot delete an event that has bookings"
      setError(err.message);
    }
  }

  const outline =
    "rounded-xl border bg-white px-4 py-2 text-sm font-semibold transition";

  return (
    <div>
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#3368A0] via-[#4D88AE] to-[#66A3BF] px-8 py-7 shadow-xl shadow-[#3368A0]/10 sm:px-12 sm:py-9">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-white">
              ADMIN AREA
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Manage events
            </h1>
            <p className="mt-2 text-sm text-white/90 sm:text-base">
              Create events, update details and add seats.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModal({ type: "form", event: null })}
            className="rounded-xl bg-white px-6 py-3 font-semibold text-[#3368A0] shadow-lg shadow-[#285783]/20 transition hover:-translate-y-0.5 hover:bg-[#f3f8fc]"
          >
            + Create event
          </button>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#C8DFDB]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
      </section>

      {notice && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span>{notice}</span>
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

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <p className="mt-6 text-sm font-medium text-[#6b5a78]" aria-live="polite">
        {loading
          ? "Loading events..."
          : `${events.length} upcoming ${events.length === 1 ? "event" : "events"}`}
      </p>

      {!loading && !error && events.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-[#d9cce6] bg-white/50 p-10 text-center text-[#6b5a78]">
          No upcoming events yet. Click "Create event" to add one.
        </div>
      )}

      <ul className="mt-4 space-y-4">
        {events.map((event) => {
          const colors = getCategoryColors(event.category);

          return (
            <li
              key={event.id}
              className={`flex flex-col gap-4 rounded-2xl border border-white/70 ${colors.card} p-5 shadow-lg shadow-purple-900/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl lg:flex-row lg:items-center lg:justify-between`}
            >
              <div className={colors.text}>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-bold">{event.name}</h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${colors.accent}`}
                  >
                    {event.category}
                  </span>
                </div>
                <p className="mt-1 text-sm opacity-80">
                  {event.code} · {event.venue} ·{" "}
                  {formatDateTime(event.starts_at)}
                </p>
                <p className="mt-2 text-sm">
                  <span className="font-semibold">
                    {formatPrice(event.ticket_price)}
                  </span>{" "}
                  per ticket ·{" "}
                  <span
                    className={
                      event.seats_available === 0
                        ? "font-semibold text-red-800"
                        : ""
                    }
                  >
                    {event.seats_available === 0
                      ? "Sold out"
                      : `${event.seats_available} seats left`}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setModal({ type: "form", event })}
                  className={`${outline} border-white/70 text-[#285783] hover:bg-[#f3f8fc]`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ type: "seats", event })}
                  className={`${outline} border-white/70 text-[#285783] hover:bg-[#f3f8fc]`}
                >
                  Add seats
                </button>
                <button
                  type="button"
                  onClick={() => remove(event)}
                  className={`${outline} border-red-200 text-red-700 hover:bg-red-50`}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {modal?.type === "form" && (
        <EventFormModal
          event={modal.event}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
      {modal?.type === "seats" && (
        <AddSeatsModal
          event={modal.event}
          onClose={() => setModal(null)}
          onDone={handleSeatsAdded}
        />
      )}
    </div>
  );
}
