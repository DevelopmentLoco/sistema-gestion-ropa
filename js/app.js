// Componentes y utilidades compartidas por las páginas Renova.

const $ = (selector, root = document) => root.querySelector(selector);

const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[character]);

function toast(message) {
  const element = document.createElement('div');
  element.className = 'toast';
  element.setAttribute('role', 'status');
  element.textContent = message;
  document.body.append(element);

  window.setTimeout(() => element.remove(), 2600);
}

function money(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function Navbar(base = '', { buscador = false } = {}) {
  const user = Auth.sesion();

  const access = user
    ? `<a class="user-chip" href="${Auth.destino(user.rol, base)}">${
        user.rol === 'cliente' ? 'Mi cuenta' : esc(user.rol)
      }</a>
      <button class="btn sm light" id="salir" type="button">Salir</button>`
    : `<a class="btn sm" href="${base}pages/login.html">Iniciar sesión</a>`;

  const cart = !user || user.rol === 'cliente'
    ? `<button class="cart-btn" id="abrirCarrito" type="button" aria-label="Abrir carrito">
        <span aria-hidden="true">🛒</span>
        <i id="cartCount">0</i>
      </button>`
    : '';

  return `
    <nav class="navbar" aria-label="Navegación principal">
      <a class="logo" href="${base}index.html" aria-label="Renova, inicio">
        <img src="${base}assets/images/logo-renova-prototipo.png" alt="Renova tienda de ropa">
      </a>

      <button
        class="menu-toggle"
        id="menuToggle"
        type="button"
        aria-label="Abrir menú"
        aria-expanded="false"
        aria-controls="navLinks"
      >
        <span></span><span></span><span></span>
      </button>

      ${buscador
        ? `<input type="search" id="buscar" placeholder="Buscar prendas..." aria-label="Buscar prendas">`
        : ''}

      <div class="nav-links" id="navLinks">
        <a href="${base}index.html">Inicio</a>
        <a href="${base}index.html#sobre-nosotros">Sobre nosotros</a>
        <a href="${base}index.html#productos">Categorías</a>
        ${access}
        ${cart}
      </div>
    </nav>
  `;
}

function initNav(base = '', options = {}) {
  $('#navbar').innerHTML = Navbar(base, options);

  $('#salir')?.addEventListener('click', () => Auth.salir(base));

  $('#abrirCarrito')?.addEventListener('click', () => {
    $('#drawer')?.classList.add('open');
    $('#drawer')?.setAttribute('aria-hidden', 'false');
  });

  $('#menuToggle')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const expanded = button.getAttribute('aria-expanded') === 'true';

    button.setAttribute('aria-expanded', String(!expanded));
    $('#navLinks')?.classList.toggle('is-open', !expanded);
  });
}

const PRODUCT_IMAGES = {
  'camiseta básica': '/assets/images/camiseta-basica.svg',
  'vestido floral': '/assets/images/vestido-floral.svg',
  'jeans slim': '/assets/images/jeans-slim.svg',
  'chaqueta denim': '/assets/images/chaqueta-denim.svg',
  'blusa elegante': '/assets/images/blusa-elegante.svg',
  'sudadera con capucha': '/assets/images/sudadera-capucha.svg',
  'falda midi': '/assets/images/falda-midi.svg',
  'camisa formal': '/assets/images/camisa-formal.svg'
};

function CardProducto(product) {
  const imageUrl = product.imagen ||
    PRODUCT_IMAGES[String(product.nombre || '').toLocaleLowerCase('es')] ||
    '/assets/images/camiseta-basica.svg';

  const sizes = (product.tallas || [])
    .map(size => `<option value="${esc(size)}">${esc(size)}</option>`)
    .join('');

  return `
    <article class="card">
      <div class="img">
        <img src="${esc(imageUrl)}" alt="${esc(product.nombre)}" loading="lazy">
      </div>

      <div class="body">
        <span class="cat">${esc(product.categoria)}</span>
        <h3>${esc(product.nombre)}</h3>

        <div class="price">
          <b>${money(product.precio)}</b>
          ${product.antes ? `<s>${money(product.antes)}</s>` : ''}
        </div>

        <span class="stock">${esc(product.color)} · Stock: ${product.stock}</span>

        <label class="sr-only" for="talla-${product.id}">Seleccionar talla</label>
        <select id="talla-${product.id}" aria-label="Talla de ${esc(product.nombre)}" data-size="${product.id}">
          ${sizes || '<option value="">Única</option>'}
        </select>

        <button
          class="btn brand"
          type="button"
          data-add="${product.id}"
          data-name="${esc(product.nombre)}"
          data-price="${product.precio}"
          ${product.stock < 1 ? 'disabled' : ''}
        >
          ${product.stock < 1 ? 'Agotado' : 'Añadir al carrito'}
        </button>
      </div>
    </article>
  `;
}

function TablaGestion(columns, rows, actions) {
  const headings = columns.map(column => `<th scope="col">${column.title}</th>`).join('');

  const body = rows.map(row => `
    <tr>
      ${columns.map(column => `<td>${column.render(row)}</td>`).join('')}
      ${actions ? `<td>${actions(row)}</td>` : ''}
    </tr>
  `).join('');

  return `
    <table>
      <thead>
        <tr>${headings}${actions ? '<th scope="col">Acciones</th>' : ''}</tr>
      </thead>
      <tbody>
        ${body || `<tr><td colspan="${columns.length + (actions ? 1 : 0)}">Sin datos para mostrar.</td></tr>`}
      </tbody>
    </table>
  `;
}
