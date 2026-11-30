// Cliente HTTP centralizado para consumir la API REST de Renova.

const API = {
  base: '/api',

  token() {
    return localStorage.getItem('renova_token');
  },

  async request(path, options = {}) {
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    };

    if (this.token()) {
      headers.Authorization = `Bearer ${this.token()}`;
    }

    const response = await fetch(`${this.base}${path}`, {
      ...options,
      headers
    });

    const payload = response.status === 204
      ? {}
      : await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && this.token() && typeof Auth !== 'undefined') {
        Auth.clear();
      }

      throw new Error(payload.message || `Error HTTP ${response.status}`);
    }

    return payload.data;
  },

  get(path) {
    return this.request(path);
  },

  post(path, body) {
    return this.request(path, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(path, body) {
    return this.request(path, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(path) {
    return this.request(path, { method: 'DELETE' });
  }
};
