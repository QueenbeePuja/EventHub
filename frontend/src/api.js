const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** Turn the backend's error body into one readable sentence. */
function errorMessage(body, status) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    // 422 validation errors arrive as a list, one entry per bad field.
    return detail
      .map((item) => {
        const field = item.loc?.[item.loc.length - 1];
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join(". ");
  }
  return `Request failed (${status})`;
}

/**
 * Call the backend. Returns the parsed JSON (or null for 204).
 * Throws ApiError with a readable message on any failure.
 */
export async function api(path, { method = "GET", body, params } = {}) {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value != null) url.searchParams.set(key, value);
    });
  }

  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // An expired or invalid token on a normal request means: log in again.
    if (
      response.status === 401 &&
      token &&
      !path.startsWith("/api/auth/login")
    ) {
      clearToken();
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw new ApiError(errorMessage(data, response.status), response.status);
  }
  return data;
}
