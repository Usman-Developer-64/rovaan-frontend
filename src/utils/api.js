const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

export const TOKEN_KEYS = {
  customer: 'rovaan_customer_token',
  admin: 'rovaan_admin_token',
};

export function getToken(role = 'customer') {
  try {
    return localStorage.getItem(TOKEN_KEYS[role]) || '';
  } catch {
    return '';
  }
}

export function setToken(role, token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEYS[role], token);
    else localStorage.removeItem(TOKEN_KEYS[role]);
  } catch {
    // ignore
  }
}

export async function apiRequest(path, { method = 'GET', body, role = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (role) {
    const token = getToken(role);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error('Unable to connect to the server. Please make sure the backend is running.');
    err.status = 0;
    throw err;
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const rawMsg = data?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg[0]
      : rawMsg || `Request failed (${res.status}).`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}
