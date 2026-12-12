import { useEffect, useState } from "react";
import { api } from "../api";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/events")
      .then(setEvents)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Upcoming events</h1>
      {error && <p className="mt-4 text-red-300">{error}</p>}
      <ul className="mt-4 space-y-2">
        {events.map((event) => (
          <li key={event.id} className="rounded-lg bg-white/5 p-3">
            {event.name} at {event.venue}
          </li>
        ))}
      </ul>
    </div>
  );
}
