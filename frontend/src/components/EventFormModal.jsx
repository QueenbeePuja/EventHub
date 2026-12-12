import { useState } from "react";
import { api } from "../api";
import { toLocalInput } from "../format";
import { buttonClass, inputClass } from "../styles";
import Modal from "./Modal";

function Field({ label, className = "", children }) {
  return (
    <label
      className={`block text-xs font-semibold uppercase tracking-wide text-[#6b5a78] ${className}`}
    >
      {label}
      {children}
    </label>
  );
}

const blankForm = {
  code: "",
  name: "",
  venue: "",
  category: "",
  starts_at: "",
  ticket_price: "",
  seats_available: "",
};

function toForm(event) {
  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    starts_at: toLocalInput(event.starts_at),
    ticket_price: String(event.ticket_price),
    seats_available: String(event.seats_available),
  };
}

// event = null creates a new event; an event object edits that event.
export default function EventFormModal({ event, onClose, onSaved }) {
  const isEdit = Boolean(event);
  const [form, setForm] = useState(isEdit ? toForm(event) : blankForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (field) => (e) =>
    setForm((current) => ({ ...current, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const body = {
        code: form.code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        // The input is in local time; send it to the API as UTC.
        starts_at: new Date(form.starts_at).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
      };
      await api(isEdit ? `/api/events/${event.id}` : "/api/events", {
        method: isEdit ? "PUT" : "POST",
        body,
      });
      onSaved(isEdit ? "updated" : "created", body.name);
    } catch (err) {
      // e.g. "Event code already exists"
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? "Edit event" : "Create event"}
      subtitle={
        isEdit
          ? `Editing ${event.name}`
          : "Fill in the details to publish a new event."
      }
      onClose={onClose}
      closeOnBackdrop={false}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Event code">
            <input
              required
              maxLength={50}
              value={form.code}
              onChange={set("code")}
              placeholder="e.g. CONC-010"
              className={inputClass}
            />
          </Field>
          <Field label="Category">
            <input
              required
              maxLength={50}
              value={form.category}
              onChange={set("category")}
              placeholder="e.g. concert"
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Event name">
          <input
            required
            maxLength={200}
            value={form.name}
            onChange={set("name")}
            className={inputClass}
          />
        </Field>

        <Field label="Venue">
          <input
            required
            maxLength={200}
            value={form.venue}
            onChange={set("venue")}
            className={inputClass}
          />
        </Field>

        <Field label="Date and time">
          <input
            type="datetime-local"
            required
            min={toLocalInput(new Date().toISOString())}
            value={form.starts_at}
            onChange={set("starts_at")}
            className={inputClass}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ticket price (₹)">
            <input
              type="number"
              required
              min="0"
              step="any"
              value={form.ticket_price}
              onChange={set("ticket_price")}
              className={inputClass}
            />
          </Field>
          <Field label="Seats available">
            <input
              type="number"
              required
              min="0"
              step="1"
              value={form.seats_available}
              onChange={set("seats_available")}
              className={inputClass}
            />
          </Field>
        </div>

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
            {submitting
              ? "Saving..."
              : isEdit
                ? "Save changes"
                : "Create event"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
