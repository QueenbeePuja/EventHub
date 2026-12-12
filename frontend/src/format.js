export function formatPrice(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

// The API sends UTC; this shows it in the viewer's own timezone.
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
// Turns an API timestamp (UTC) into the "YYYY-MM-DDTHH:mm" text that
// <input type="datetime-local"> needs, in the viewer's own timezone.
export function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
