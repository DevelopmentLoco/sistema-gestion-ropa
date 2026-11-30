import { useState } from 'react';

const ROLE_DESTINATIONS = {
  cliente: '/pages/modulo-cliente.html',
  empleado: '/pages/modulo-caja.html',
  administrador: '/pages/modulo-admin.html',
  proveedor: '/pages/modulo-proveedor.html'
};

export default function Navbar({ user, cartQuantity, onOpenCart, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const accountHref = user ? (ROLE_DESTINATIONS[user.rol] || '/') : '/pages/login.html';

  return (
    <nav className="navbar" aria-label="Navegación principal">
      <a className="logo" href="/" aria-label="Renova, inicio">
        <img src="/assets/images/logo-renova-prototipo.png" alt="Renova tienda de ropa" />
      </a>

      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={menuOpen}
        aria-controls="navLinks"
        onClick={() => setMenuOpen(value => !value)}
      >
        <span></span><span></span><span></span>
      </button>

      <div className={`nav-links ${menuOpen ? 'is-open' : ''}`} id="navLinks">
        <a href="/">Inicio</a>
        <a href="/#sobre-nosotros">Sobre nosotros</a>
        <a href="/#productos">Categorías</a>
        {user ? (
          <>
            <a className="user-chip" href={accountHref}>
              {user.rol === 'cliente' ? 'Mi cuenta' : user.rol}
            </a>
            <button className="btn sm light" type="button" onClick={onLogout}>Salir</button>
          </>
        ) : (
          <a className="btn sm" href="/pages/login.html">Iniciar sesión</a>
        )}
        {(!user || user.rol === 'cliente') && (
          <button
            className="cart-btn"
            id="abrirCarrito"
            type="button"
            aria-label={`Abrir carrito. ${cartQuantity} productos`}
            onClick={onOpenCart}
          >
            <span aria-hidden="true">🛒</span>
            <i id="cartCount">{cartQuantity}</i>
          </button>
        )}
      </div>
    </nav>
  );
}
