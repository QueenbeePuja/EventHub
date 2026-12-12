import { useEffect, useState } from "react";
import { api } from "../api";
import { formatDateTime, formatPrice } from "../format";
import { buttonClass } from "../styles";

export default function BookingModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const total = event.ticket_price * tickets;

  // Close with the Escape key.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function confirmBooking() {
    setError("");
    setSubmitting(true);
    try {
      await api(`/api/events/${event.id}/book`, {
        method: "POST",
        body: { tickets },
      });
      onBooked(event, tickets);
    } catch (err) {
      // e.g. "Not enough seats available" if someone booked at the same time
      setError(err.message);
      setSubmitting(false);
    }
  }

  const stepButton =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-[#e7dfea] bg-white text-xl font-bold text-[#4c2365] transition hover:bg-[#f5effa] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#30243c]/50 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-white/70 bg-[#fffdfb] p-6 shadow-2xl"
      >
        <h2
          id="book-title"
          className="text-2xl font-bold tracking-tight text-[#30243c]"
        >
          {event.name}
        </h2>
        <p className="mt-1 text-sm text-[#6b5a78]">
          {event.venue} · {formatDateTime(event.starts_at)}
        </p>

        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#4c2365]">
              Number of tickets
            </p>
            <p className="text-xs text-[#897e90]">
              {event.seats_available} available ·{" "}
              {formatPrice(event.ticket_price)} each
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer tickets"
              className={stepButton}
              disabled={tickets <= 1 || submitting}
              onClick={() => setTickets((n) => n - 1)}
            >
              −
            </button>
            <span
              className="w-8 text-center text-xl font-bold text-[#30243c]"
              aria-live="polite"
            >
              {tickets}
            </span>
            <button
              type="button"
              aria-label="More tickets"
              className={stepButton}
              disabled={tickets >= event.seats_available || submitting}
              onClick={() => setTickets((n) => n + 1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-[#f5effa] px-4 py-3">
          <span className="text-sm font-semibold text-[#4c2365]">Total</span>
          <span className="text-xl font-bold text-[#30243c]">
            {formatPrice(total)}
          </span>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-[#e7dfea] bg-white py-3 font-semibold text-[#4c2365] transition hover:bg-[#f5effa] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmBooking}
            disabled={submitting}
            className={buttonClass}
          >
            {submitting ? "Booking..." : "Confirm booking"}
          </button>
        </div>
      </div>
    </div>
  );
}
