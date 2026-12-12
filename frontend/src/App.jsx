import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then((response) => response.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("unreachable"));
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Event Ticket Booking</h1>
        <p className="mt-4 text-slate-300">
          Backend status:{" "}
          <span
            className={status === "ok" ? "text-emerald-400" : "text-red-400"}
          >
            {status}
          </span>
        </p>
      </div>
    </div>
  );
}
