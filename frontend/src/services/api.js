const API_BASE = "http://127.0.0.1:8000/api";

export const api = {
  get: async (endpoint) => {
    const res = await fetch(`${API_BASE}/${endpoint}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.message || res.statusText);
    }
    return res.json();
  },

  post: async (endpoint, data) => {
    const res = await fetch(`${API_BASE}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.message || res.statusText);
    }
    return res.json();
  },
};
