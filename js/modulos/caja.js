const employee = Auth.exigir(['empleado','administrador']);
initNav('../');
let ticket = [];
let products = [];

async function loadProducts() {
  try {
    products = await API.get(`/productos?search=${encodeURIComponent($('#q').value.trim())}`);
    $('#catalogoCaja').innerHTML = TablaGestion([
      { title: 'Prenda', render: product => esc(product.nombre) },
      { title: 'Precio', render: product => money(product.precio) },
      { title: 'Stock', render: product => product.stock }
    ], products, product => `<button class="btn sm" data-add="${product.id}" ${product.stock < 1 ? 'disabled' : ''}>Agregar</button>`);
  } catch (error) { toast(error.message); }
}

function renderTicket() {
  $('#lineas').innerHTML = TablaGestion([
    { title: 'Prenda', render: item => esc(item.nombre) },
    { title: 'Cant.', render: item => item.quantity },
    { title: 'Subtotal', render: item => money(item.quantity * item.precio) }
  ], ticket, item => `<button class="btn sm bad" data-remove="${item.productId}">×</button>`);
  $('#total').textContent = money(ticket.reduce((sum, item) => sum + item.quantity * item.precio, 0));
}

$('#q').addEventListener('input', loadProducts);
$('#catalogoCaja').addEventListener('click', event => {
  const id = Number(event.target.dataset.add);
  if (!id) return;
  const product = products.find(item => item.id === id);
  const line = ticket.find(item => item.productId === id);
  if ((line?.quantity || 0) >= product.stock) return toast('No hay más unidades disponibles.');
  if (line) line.quantity += 1;
  else ticket.push({ productId: id, nombre: product.nombre, precio: product.precio, quantity: 1 });
  renderTicket();
});
$('#lineas').addEventListener('click', event => {
  const id = Number(event.target.dataset.remove);
  if (!id) return;
  ticket = ticket.filter(item => item.productId !== id);
  renderTicket();
});
$('#cobrar').addEventListener('click', async () => {
  if (!ticket.length) return toast('El ticket está vacío.');
  const metodoPago = prompt('Método de pago: efectivo, tarjeta o transferencia', 'efectivo');
  if (!metodoPago) return;
  try {
    await API.post('/ventas', {
      metodoPago: metodoPago.toLowerCase(),
      canal: 'caja',
      items: ticket.map(item => ({ productId: item.productId, quantity: item.quantity }))
    });
    ticket = [];
    renderTicket();
    toast('Venta registrada y stock actualizado.');
    loadProducts();
  } catch (error) { toast(error.message); }
});
$('#imprimir').addEventListener('click', () => window.print());

loadProducts();
renderTicket();
