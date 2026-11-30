// Autenticación y navegación por roles.

const Auth = {
  ROLES: ['cliente', 'empleado', 'administrador', 'proveedor'],

  sesion() {
    try {
      return JSON.parse(localStorage.getItem('renova_user') || 'null');
    } catch {
      return null;
    }
  },

  async login(correo, password) {
    const result = await API.post('/auth/login', { correo, password });

    localStorage.setItem('renova_token', result.token);
    localStorage.setItem('renova_user', JSON.stringify(result.user));

    return result.user;
  },

  async registrar(data) {
    return API.post('/auth/register', data);
  },

  clear() {
    localStorage.removeItem('renova_token');
    localStorage.removeItem('renova_user');
  },

  salir(base = '') {
    this.clear();
    location.href = `${base}index.html`;
  },

  exigir(roles, base = '../') {
    const user = this.sesion();
    const acceptedRoles = Array.isArray(roles) ? roles : [roles];

    if (!user || !acceptedRoles.includes(user.rol)) {
      location.href = `${base}pages/login.html`;
      return null;
    }

    return user;
  },

  destino(role, base = '') {
    const destinations = {
      cliente: `${base}pages/modulo-cliente.html`,
      empleado: `${base}pages/modulo-caja.html`,
      administrador: `${base}pages/modulo-admin.html`,
      proveedor: `${base}pages/modulo-proveedor.html`
    };

    return destinations[role] || `${base}index.html`;
  }
};
