// Base URL of the Django REST API. Change it with a VITE_API_URL environment variable
// (for example when the backend is deployed online).
export const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the Django backend running?');
  }
  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = Object.entries(body)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
        .join(' | ');
    } catch {
      /* response had no JSON body */
    }
    throw new Error(detail || `Request failed (${res.status})`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  list: (name) => request(`/${name}/`),
  create: (name, body) => request(`/${name}/`, { method: 'POST', body: JSON.stringify(body) }),
  patch: (name, id, body) => request(`/${name}/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
};
