initNav('', { buscador: true });

const cart = [];
let category = 'Todos';
let search = '';

async function renderCatalog() {
  try {
    const query = new URLSearchParams();

    if (search) query.set('search', search);
    if (category !== 'Todos') query.set('categoria', category);

    const products = await API.get(`/productos?${query.toString()}`);

    $('#catalogo').innerHTML = products.map(CardProducto).join('') ||
      '<p class="empty-state">No hay productos disponibles en esta categoría.</p>';
  } catch (error) {
    toast(error.message);
  }
}

function renderCart() {
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);

  $('#listaCarrito').innerHTML = cart.map((item, index) => `
    <div class="item-cart">
      <span>${esc(item.nombre)} (${esc(item.talla)}) × ${item.quantity}</span>
      <span>
        ${money(item.precio * item.quantity)}
        <button class="btn sm bad" type="button" data-remove="${index}" aria-label="Quitar producto">×</button>
      </span>
    </div>
  `).join('') || '<p>Tu carrito está vacío.</p>';

  $('#totalCarrito').textContent = money(
    cart.reduce((total, item) => total + item.precio * item.quantity, 0)
  );

  if ($('#cartCount')) {
    $('#cartCount').textContent = quantity;
  }

  $('#checkoutTotal').textContent = $('#totalCarrito').textContent;
}

$('#filtros').innerHTML = ['Todos', 'Hombre', 'Mujer', 'Unisex']
  .map(value => `
    <button
      class="chip ${value === category ? 'on' : ''}"
      type="button"
      data-category="${value}"
      aria-pressed="${value === category}"
    >${value}</button>
  `).join('');

$('#filtros').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;

  category = button.dataset.category;

  document.querySelectorAll('.chip').forEach(chip => {
    const active = chip.dataset.category === category;
    chip.classList.toggle('on', active);
    chip.setAttribute('aria-pressed', String(active));
  });

  renderCatalog();
});

$('#buscar').addEventListener('input', event => {
  search = event.target.value.trim();
  renderCatalog();
});

$('#catalogo').addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;

  const productId = Number(button.dataset.add);
  const productCard = button.closest('.card');
  const size = productCard.querySelector(`[data-size="${productId}"]`).value;
  const name = button.dataset.name;
  const price = Number(button.dataset.price);
  const existing = cart.find(item =>
    item.productId === productId && item.talla === size
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      productId,
      nombre: name,
      talla: size,
      precio: price,
      quantity: 1
    });
  }

  renderCart();
  toast('Producto añadido al carrito.');
});

$('#listaCarrito').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;

  cart.splice(Number(button.dataset.remove), 1);
  renderCart();
});

$('#cerrar').addEventListener('click', () => {
  $('#drawer').classList.remove('open');
  $('#drawer').setAttribute('aria-hidden', 'true');
});

$('#pagar').addEventListener('click', () => {
  if (!cart.length) {
    toast('El carrito está vacío.');
    return;
  }

  const user = Auth.sesion();

  if (!user || user.rol !== 'cliente') {
    toast('Inicia sesión como cliente para continuar.');
    window.setTimeout(() => {
      location.href = 'pages/login.html';
    }, 700);
    return;
  }

  renderCart();
  $('#checkoutDialog').showModal();
});

$('#closeCheckout').addEventListener('click', () => {
  $('#checkoutDialog').close();
});

$('#checkoutForm').addEventListener('submit', async event => {
  event.preventDefault();

  if (!cart.length) {
    $('#checkoutDialog').close();
    return toast('El carrito está vacío.');
  }

  const paymentMethod = $('#metodoPago').value;

  try {
    const sale = await API.post('/ventas', {
      metodoPago: paymentMethod,
      canal: 'online',
      items: cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        talla: item.talla
      }))
    });

    cart.length = 0;
    renderCart();
    await renderCatalog();

    $('#checkoutDialog').close();
    $('#drawer').classList.remove('open');
    $('#drawer').setAttribute('aria-hidden', 'true');

    toast(`Compra registrada. Factura #${sale.id}.`);
  } catch (error) {
    toast(error.message);
  }
});

renderCart();
renderCatalog();
