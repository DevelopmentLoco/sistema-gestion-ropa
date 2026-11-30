// Componentes y utilidades compartidas por las páginas Renova.
const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function toast(message) {
  const element = document.createElement('div');
  element.className = 'toast';
  element.textContent = message;
  document.body.append(element);
  setTimeout(() => element.remove(), 2500);
}

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function Navbar(base = '', { buscador = false } = {}) {
  const user = Auth.sesion();
  const access = user
    ? `<a class="user-chip" href="${Auth.destino(user.rol, base)}">${esc(user.rol)}: ${esc(user.nombre)}</a><button class="btn sm light" id="salir">Salir</button>`
    : `<a class="btn sm" href="${base}pages/login.html">Iniciar Sesión</a>`;
  const cart = !user || user.rol === 'cliente' ? '<button class="cart-btn" id="abrirCarrito" aria-label="Carrito">🛒</button>' : '';
  return `<nav class="navbar"><a class="logo" href="${base}index.html">🛡️ Renova</a>
    ${buscador ? '<input type="search" id="buscar" placeholder="Buscar productos...">' : ''}
    <div class="nav-links"><a href="${base}index.html">Inicio</a><a href="${base}index.html#sobre-nosotros">Sobre Nosotros</a><a href="${base}index.html#productos">Colección</a>${access}${cart}</div></nav>`;
}

function initNav(base = '', options = {}) {
  $('#navbar').innerHTML = Navbar(base, options);
  $('#salir')?.addEventListener('click', () => Auth.salir(base));
  $('#abrirCarrito')?.addEventListener('click', () => $('#drawer')?.classList.add('open'));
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

function CardProducto(product, index = 0) {
  const imageUrl = product.imagen || PRODUCT_IMAGES[String(product.nombre || '').toLocaleLowerCase('es')] || '/assets/images/camiseta-basica.svg';
  const image = `<img src="${esc(imageUrl)}" alt="${esc(product.nombre)}" loading="lazy">`;
  const sizes = (product.tallas || []).map(size => `<option value="${esc(size)}">${esc(size)}</option>`).join('');
  return `<article class="card"><div class="img">${image}</div><div class="body">
    <span class="cat">${esc(product.categoria)}</span><h3>${esc(product.nombre)}</h3>
    <div class="price"><b>${money(product.precio)}</b>${product.antes ? `<s>${money(product.antes)}</s>` : ''}</div>
    <span class="stock">${esc(product.color)} · Stock: ${product.stock}</span>
    <select aria-label="Talla" data-size="${product.id}">${sizes || '<option value="">Única</option>'}</select>
    <button class="btn" data-add="${product.id}" data-name="${esc(product.nombre)}" data-price="${product.precio}" ${product.stock < 1 ? 'disabled' : ''}>${product.stock < 1 ? 'Agotado' : 'Añadir al carrito'}</button>
  </div></article>`;
}

function TablaGestion(columns, rows, actions) {
  return `<table><thead><tr>${columns.map(column => `<th>${column.title}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead>
    <tbody>${rows.map(row => `<tr>${columns.map(column => `<td>${column.render(row)}</td>`).join('')}${actions ? `<td>${actions(row)}</td>` : ''}</tr>`).join('') ||
    `<tr><td colspan="${columns.length + (actions ? 1 : 0)}">Sin datos</td></tr>`}</tbody></table>`;
}
