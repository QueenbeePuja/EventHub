import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { formatDateTime, formatPrice } from "../format";

function StatusBadge({ status }) {
  const styles = {
    confirmed: "bg-[#F5CBCB] text-[#713B53]",
    cancelled: "bg-[#FFE2E2] text-[#713B53]",
    pending: "bg-[#A58DB8] text-white",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-white/60 text-[#493956]"
      }`}
    >
      {status}
    </span>
  );
}
const bookingCardColors = {
  confirmed: "bg-[#FFE2E2]",
  cancelled: "bg-[#F5CBCB]",
  pending: "bg-[#C5B3D3]",
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    api("/api/bookings/me")
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function cancel(booking) {
    const ok = window.confirm(
      `Cancel your booking for ${booking.event.name}? Your ${booking.tickets} ticket(s) will be released.`,
    );
    if (!ok) return;

    setError("");
    setCancellingId(booking.id);
    try {
      const updated = await api(`/api/bookings/${booking.id}/cancel`, {
        method: "POST",
      });
      setBookings((list) =>
        list.map((b) => (b.id === updated.id ? updated : b)),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div>
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#3368A0] via-[#4D88AE] to-[#66A3BF] px-8 py-7 shadow-xl shadow-[#3368A0]/10 sm:px-12 sm:py-9">
        <div className="relative z-10">
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-white">
            YOUR EVENT JOURNEY
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Your Bookings
          </h1>

          <p className="mt-2 text-sm text-white/90 sm:text-base">
            All your experiences, together in one place.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#C8DFDB]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
      </section>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loading && (
        <p className="mt-6 text-sm font-medium text-[#6b5a78]">
          Loading your bookings...
        </p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-[#d9cce6] bg-white/50 p-10 text-center text-[#6b5a78]">
          You haven't booked anything yet.{" "}
          <Link to="/" className="font-semibold text-[#7655b5] underline">
            Browse events
          </Link>
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {bookings.map((booking) => {
          const started = new Date(booking.event.starts_at) <= new Date();
          const cancellable = booking.status === "confirmed" && !started;
          const cardColor = bookingCardColors[booking.status] || "bg-[#F2EFE7]";
          return (
            <li
              key={booking.id}
              className={`flex flex-col gap-4 rounded-2xl border border-white/70 ${cardColor} p-6 shadow-lg shadow-[#493956]/5 transition-shadow hover:shadow-xl sm:flex-row sm:items-center sm:justify-between`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-bold">{booking.event.name}</h2>
                  <StatusBadge status={booking.status} />
                </div>
                <p className="mt-1 text-sm text-[#5f536b]">
                  {booking.event.venue} ·{" "}
                  {formatDateTime(booking.event.starts_at)}
                </p>
                <p className="mt-2 text-sm text-[#5f536b]">
                  {booking.tickets}{" "}
                  {booking.tickets === 1 ? "ticket" : "tickets"} ·{" "}
                  <span className="font-semibold text-[#30243c]">
                    {formatPrice(booking.total_price)}
                  </span>
                  <span className="text-[#897e90]">
                    {" "}
                    · booked {formatDateTime(booking.booked_at)}
                  </span>
                </p>
              </div>

              {cancellable ? (
                <button
                  type="button"
                  onClick={() => cancel(booking)}
                  disabled={cancellingId === booking.id}
                  className="rounded-xl border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {cancellingId === booking.id
                    ? "Cancelling..."
                    : "Cancel booking"}
                </button>
              ) : (
                booking.status === "confirmed" && (
                  <span className="text-sm text-[#897e90]">
                    Event has started
                  </span>
                )
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
