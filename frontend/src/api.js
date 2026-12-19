// The only file that talks to the backend. Every function returns parsed JSON
// or throws an Error whose `.details` holds the server's list of validation messages.
const BASE = `${import.meta.env.VITE_API_URL || ""}/api/tasks`;

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.details = data.errors || [];
    throw error;
  }
  return data;
}

export const api = {
  list: () => request("/"),
  today: () => request("/today").then((d) => d.today),
  create: (task) => request("/", { method: "POST", body: task }),
  update: (id, task) => request(`/${id}`, { method: "PUT", body: task }),
  toggle: (id) => request(`/${id}/toggle-complete`, { method: "PATCH" }),
  remove: (id) => request(`/${id}`, { method: "DELETE" }),
};
