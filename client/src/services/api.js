// Cliente HTTP del frontend React. Todas las operaciones persistentes usan la API REST.
const API_BASE = '/api';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('renova_token');
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const payload = response.status === 204
    ? {}
    : await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem('renova_token');
      localStorage.removeItem('renova_user');
    }
    throw new Error(payload.message || `Error HTTP ${response.status}`);
  }

  return payload.data;
}

export const api = {
  get: path => apiRequest(path),
  post: (path, data) => apiRequest(path, {
    method: 'POST',
    body: JSON.stringify(data)
  })
};
