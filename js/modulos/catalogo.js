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
    $('#catalogo').innerHTML = products.map(CardProducto).join('') || '<p>No hay productos disponibles.</p>';
  } catch (error) { toast(error.message); }
}

function renderCart() {
  $('#listaCarrito').innerHTML = cart.map((item, index) =>
    `<div class="item-cart"><span>${esc(item.nombre)} (${esc(item.talla)}) × ${item.quantity}</span>
    <span>${money(item.precio * item.quantity)} <button class="btn sm bad" data-remove="${index}">×</button></span></div>`
  ).join('') || '<p>Carrito vacío</p>';
  $('#totalCarrito').textContent = money(cart.reduce((sum, item) => sum + item.precio * item.quantity, 0));
}

$('#filtros').innerHTML = ['Todos','Hombre','Mujer','Unisex'].map(value =>
  `<button class="chip ${value === category ? 'on' : ''}" data-category="${value}">${value}</button>`
).join('');

$('#filtros').addEventListener('click', event => {
  const value = event.target.dataset.category;
  if (!value) return;
  category = value;
  document.querySelectorAll('.chip').forEach(button => button.classList.toggle('on', button.dataset.category === value));
  renderCatalog();
});
$('#buscar').addEventListener('input', event => { search = event.target.value.trim(); renderCatalog(); });

$('#catalogo').addEventListener('click', event => {
  const id = Number(event.target.dataset.add);
  if (!id) return;
  const productCard = event.target.closest('.card');
  const size = productCard.querySelector(`[data-size="${id}"]`).value;
  const productName = event.target.dataset.name;
  const price = Number(event.target.dataset.price);
  const current = cart.find(item => item.productId === id && item.talla === size);
  if (current) current.quantity += 1;
  else cart.push({ productId: id, nombre: productName, talla: size, precio: price, quantity: 1 });
  renderCart();
  toast('Producto añadido al carrito.');
});

$('#listaCarrito').addEventListener('click', event => {
  const index = event.target.dataset.remove;
  if (index === undefined) return;
  cart.splice(Number(index), 1);
  renderCart();
});
$('#cerrar').addEventListener('click', () => $('#drawer').classList.remove('open'));
$('#pagar').addEventListener('click', async () => {
  if (!cart.length) return toast('El carrito está vacío.');
  if (!Auth.sesion() || Auth.sesion().rol !== 'cliente') {
    toast('Inicia sesión como cliente para comprar.');
    setTimeout(() => location.href = 'pages/login.html', 800);
    return;
  }
  const metodoPago = prompt('Método de pago: efectivo, tarjeta o transferencia', 'tarjeta');
  if (!metodoPago) return;
  try {
    await API.post('/ventas', {
      metodoPago: metodoPago.toLowerCase(),
      canal: 'online',
      items: cart.map(item => ({ productId: item.productId, quantity: item.quantity, talla: item.talla }))
    });
    cart.length = 0;
    renderCart();
    await renderCatalog();
    toast('Compra registrada. La factura quedó guardada.');
    $('#drawer').classList.remove('open');
  } catch (error) { toast(error.message); }
});

renderCart();
renderCatalog();
