import { formatDateTime, formatPrice } from "../format";
import { buttonClass } from "../styles";
import { getCategoryColors } from "../categoryColors";

function SeatsBadge({ seats }) {
  if (seats === 0) {
    return (
      <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-red-700">
        Sold out
      </span>
    );
  }

  if (seats <= 10) {
    return (
      <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-amber-800">
        Only {seats} left
      </span>
    );
  }

  return (
    <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-emerald-800">
      {seats} seats left
    </span>
  );
}

export default function EventCard({ event, onBook }) {
  const soldOut = event.seats_available === 0;
  // The list only shows upcoming events, but a page left open can go stale.
  const started = new Date(event.starts_at) <= new Date();

  const colors = getCategoryColors(event.category);

  return (
    <article
      className={`flex flex-col rounded-2xl border border-white/70 ${colors.card} p-5 shadow-lg shadow-purple-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${colors.accent}`}
        >
          {event.category}
        </span>

        <span className={`text-lg font-bold ${colors.text}`}>
          {formatPrice(event.ticket_price)}
        </span>
      </div>

      <h3 className={`mt-4 text-xl font-bold leading-snug ${colors.text}`}>
        {event.name}
      </h3>

      <dl className={`mt-4 space-y-3 text-sm ${colors.text}`}>
        <div className="flex gap-3">
          <dt className="w-12 shrink-0 font-semibold opacity-60">When</dt>
          <dd>{formatDateTime(event.starts_at)}</dd>
        </div>

        <div className="flex gap-3">
          <dt className="w-12 shrink-0 font-semibold opacity-60">Where</dt>
          <dd>{event.venue}</dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center justify-between gap-3">
        <SeatsBadge seats={event.seats_available} />

        <span className={`text-xs opacity-60 ${colors.text}`}>
          Code {event.code}
        </span>
      </div>

      <button
        type="button"
        disabled={soldOut || started}
        onClick={() => onBook(event)}
        className={`${buttonClass} mt-4`}
      >
        {soldOut ? "Sold out" : started ? "Event started" : "Book tickets"}
      </button>
    </article>
  );
}
