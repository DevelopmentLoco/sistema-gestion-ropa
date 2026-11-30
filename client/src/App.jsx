import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import ProductCard, { money } from './components/ProductCard.jsx';
import { api } from './services/api.js';

const CATEGORIES = ['Todos', 'Hombre', 'Mujer', 'Unisex'];

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('renova_user') || 'null');
  } catch {
    return null;
  }
}

function Toast({ message }) {
  if (!message) return null;
  return <div className="toast" role="status">{message}</div>;
}

export default function App() {
  const [user, setUser] = useState(readUser);
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('tarjeta');
  const checkoutRef = useRef(null);
  const toastTimer = useRef(null);

  const showToast = useCallback(text => {
    setMessage(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setMessage(''), 2600);
  }, []);

  const cartQuantity = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + item.precio * item.quantity, 0),
    [cart]
  );

  // Consulta el catálogo cada vez que cambia la categoría o el término de búsqueda.
  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (category !== 'Todos') params.set('categoria', category);

        const result = await api.get(`/productos?${params.toString()}`);
        if (!controller.signal.aborted) setProducts(Array.isArray(result) ? result : []);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [category, search]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function addToCart(product, size) {
    if (Number(product.stock) < 1) return;
    setCart(current => {
      const existing = current.find(item =>
        item.productId === product.id && item.talla === size
      );

      if (existing) {
        return current.map(item =>
          item === existing ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [...current, {
        productId: product.id,
        nombre: product.nombre,
        talla: size,
        precio: Number(product.precio),
        quantity: 1
      }];
    });
    showToast('Producto añadido al carrito.');
  }

  function removeFromCart(index) {
    setCart(current => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function logout() {
    localStorage.removeItem('renova_token');
    localStorage.removeItem('renova_user');
    setUser(null);
    showToast('Sesión cerrada correctamente.');
  }

  function continueCheckout() {
    if (!cart.length) {
      showToast('El carrito está vacío.');
      return;
    }

    if (!user || user.rol !== 'cliente') {
      showToast('Inicia sesión como cliente para continuar.');
      window.setTimeout(() => { window.location.href = '/pages/login.html'; }, 700);
      return;
    }

    setCartOpen(false);
    checkoutRef.current?.showModal();
  }

  async function submitCheckout(event) {
    event.preventDefault();
    if (!cart.length) {
      checkoutRef.current?.close();
      showToast('El carrito está vacío.');
      return;
    }

    try {
      const sale = await api.post('/ventas', {
        metodoPago: paymentMethod,
        canal: 'online',
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          talla: item.talla
        }))
      });

      setCart([]);
      checkoutRef.current?.close();
      showToast(`Compra registrada. Factura #${sale.id}.`);
      setCategory(current => current);
      // Actualiza el inventario visible después de completar la compra.
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'Todos') params.set('categoria', category);
      const updatedProducts = await api.get(`/productos?${params.toString()}`);
      setProducts(Array.isArray(updatedProducts) ? updatedProducts : []);
    } catch (requestError) {
      showToast(requestError.message);
    }
  }

  return (
    <>
      <header id="navbar">
        <Navbar
          user={user}
          cartQuantity={cartQuantity}
          onOpenCart={() => setCartOpen(true)}
          onLogout={logout}
        />
      </header>

      <main>
        <section className="hero hero-home">
          <div className="hero-copy">
            <span className="eyebrow">NUEVA TEMPORADA · COLECCIÓN RENOVA</span>
            <h1>Ropa que <em>renueva</em><br />tu manera de ser.</h1>
            <p>Prendas versátiles, cómodas y con estilo para acompañarte todos los días.</p>
            <a className="btn brand" href="#productos">Descubrir colección <span aria-hidden="true">→</span></a>
          </div>
          <div className="hero-art" role="img" aria-label="Ilustración de prendas de la colección Renova"></div>
        </section>

        <section className="container reassurance-strip" aria-label="Beneficios de comprar en Renova">
          <article><span aria-hidden="true">♧</span><div><strong>Privacidad segura</strong><small>Protección de tu cuenta</small></div></article>
          <article><span aria-hidden="true">▣</span><div><strong>Pagos registrados</strong><small>Información clara de compra</small></div></article>
          <article><span aria-hidden="true">✓</span><div><strong>Compra confiable</strong><small>Seguimiento de tu factura</small></div></article>
        </section>

        <section className="container intro-strip">
          <p>ESTILO PARA CADA DÍA</p><span></span><p>CALIDAD QUE SE SIENTE</p><span></span><p>COMPRA CON CONFIANZA</p>
        </section>

        <section id="productos" className="container section-space">
          <div className="section-heading">
            <div><span className="eyebrow">ENCUENTRA TU ESTILO</span><h2 className="titulo">Nuestra colección</h2></div>
            <p>Explora prendas seleccionadas para ti.</p>
          </div>

          <div className="filters" id="filtros" aria-label="Filtrar por categoría">
            {CATEGORIES.map(value => (
              <button
                key={value}
                className={`chip ${value === category ? 'on' : ''}`}
                type="button"
                aria-pressed={value === category}
                onClick={() => setCategory(value)}
              >{value}</button>
            ))}
          </div>

          <div className="search-wrap">
            <label className="sr-only" htmlFor="buscar">Buscar prendas</label>
            <input
              id="buscar"
              type="search"
              placeholder="Buscar prendas..."
              value={search}
              onChange={event => setSearch(event.target.value.trimStart())}
            />
          </div>

          <div className="grid-prod" id="catalogo" aria-live="polite">
            {loading ? <p className="empty-state">Cargando colección...</p> : null}
            {!loading && error ? <p className="empty-state">{error}</p> : null}
            {!loading && !error && products.length === 0
              ? <p className="empty-state">No hay productos disponibles en esta categoría.</p>
              : null}
            {!loading && !error && products.map(product => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
          </div>
        </section>

        <section className="promo-wide">
          <div>
            <span className="eyebrow">UNA OPORTUNIDAD PARA RENOVAR</span>
            <h2>Tu próximo favorito<br />te está esperando.</h2>
            <p>Descubre prendas para combinar, regalar y disfrutar.</p>
            <a className="btn light" href="#productos">Ver productos <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section id="sobre-nosotros" className="container section-space about-section">
          <div className="about-art">
            <div className="about-art-inner">
              <img src="/assets/images/logo-renova-prototipo.png" alt="Logotipo de Renova" />
              <small>MODA CON PROPÓSITO</small>
            </div>
          </div>
          <div className="about-copy">
            <span className="eyebrow">CONÓCENOS</span>
            <h2>Sobre Renova</h2>
            <p>Creemos que vestirse bien es una forma de expresar quién eres. Renova nace para ofrecer una experiencia de compra sencilla, cercana y confiable, con prendas que se adaptan a distintos estilos y momentos.</p>
            <p>Trabajamos para que encuentres lo que buscas, conozcas nuestros productos y disfrutes cada paso de tu compra.</p>
            <a className="text-link" href="#productos">Conoce la colección <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section id="por-que" className="container section-space trust-section">
          <div className="section-heading centered">
            <div><span className="eyebrow">COMPRA CON TRANQUILIDAD</span><h2 className="titulo">¿Por qué elegir Renova?</h2></div>
          </div>
          <div className="features">
            <article className="feature"><span className="feature-icon" aria-hidden="true">⌑</span><h3>Privacidad</h3><p>Tratamos tus datos con responsabilidad y protegemos el acceso a tu cuenta.</p></article>
            <article className="feature"><span className="feature-icon" aria-hidden="true">✓</span><h3>Compra registrada</h3><p>Consulta tus compras y conserva el detalle de cada factura.</p></article>
            <article className="feature"><span className="feature-icon" aria-hidden="true">↗</span><h3>Atención cercana</h3><p>Una experiencia sencilla para encontrar lo que necesitas.</p></article>
          </div>
        </section>
      </main>

      <aside className={`drawer ${cartOpen ? 'open' : ''}`} id="drawer" aria-label="Carrito de compras" aria-hidden={!cartOpen}>
        <div className="drawer-heading"><h2>Tu carrito</h2><span>RENOVA</span></div>
        <div className="items" id="listaCarrito">
          {cart.length ? cart.map((item, index) => (
            <div className="item-cart" key={`${item.productId}-${item.talla}`}>
              <span>{item.nombre} ({item.talla || 'Única'}) × {item.quantity}</span>
              <span>
                {money(item.precio * item.quantity)}
                <button className="btn sm bad" type="button" onClick={() => removeFromCart(index)} aria-label={`Quitar ${item.nombre}`}>×</button>
              </span>
            </div>
          )) : <p>Tu carrito está vacío.</p>}
        </div>
        <div className="total" id="totalCarrito">{money(cartTotal)}</div>
        <button className="btn brand full" id="pagar" type="button" onClick={continueCheckout}>Continuar compra</button>
        <button className="btn light full" id="cerrar" type="button" onClick={() => setCartOpen(false)}>Seguir explorando</button>
      </aside>

      <dialog className="checkout-dialog" id="checkoutDialog" ref={checkoutRef}>
        <form id="checkoutForm" onSubmit={submitCheckout}>
          <div className="dialog-heading">
            <div><span className="eyebrow">FINALIZAR COMPRA</span><h2>Confirma tu pedido</h2></div>
            <button className="icon-button" type="button" aria-label="Cerrar" onClick={() => checkoutRef.current?.close()}>×</button>
          </div>
          <p className="muted">Selecciona cómo deseas registrar el pago de tu compra.</p>
          <label htmlFor="metodoPago">Método de pago</label>
          <select id="metodoPago" required value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}>
            <option value="tarjeta">Tarjeta (registro académico)</option>
            <option value="transferencia">Transferencia</option>
            <option value="efectivo">Efectivo</option>
          </select>
          <p className="checkout-total">Total <strong id="checkoutTotal">{money(cartTotal)}</strong></p>
          <p className="form-note">Esta versión registra el método de pago seleccionado; no realiza cobros bancarios reales.</p>
          <button className="btn brand full" type="submit">Registrar compra</button>
        </form>
      </dialog>

      <footer className="footer">
        <a className="footer-logo" href="/">
          <img src="/assets/images/logo-renova-prototipo.png" alt="Renova tienda de ropa" />
        </a>
        <p>Viste tu esencia. Renueva tu estilo.</p>
        <div className="footer-links">
          <a href="/">Inicio</a><a href="/#sobre-nosotros">Sobre nosotros</a><a href="/#productos">Colección</a><a href="/pages/login.html">Mi cuenta</a>
        </div>
        <small>© 2026 Renova · Sistema de gestión de tienda de ropa</small>
      </footer>

      <Toast message={message} />
    </>
  );
}
