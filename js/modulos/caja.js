const employee = Auth.exigir(['empleado', 'administrador']);
initNav('../');

let ticket = [];
let products = [];

async function loadCustomers() {
  try {
    const customers = await API.get('/clientes');

    $('#clienteVenta').innerHTML = `
      <option value="">Selecciona un cliente</option>
      ${customers.map(customer => `
        <option value="${customer.id}">
          ${esc(customer.nombre)} ${esc(customer.apellido)} · ${esc(customer.correo)}
        </option>
      `).join('')}
    `;
  } catch (error) {
    toast(error.message);
  }
}

async function loadProducts() {
  try {
    const search = encodeURIComponent($('#q').value.trim());
    products = await API.get(`/productos?search=${search}`);

    $('#catalogoCaja').innerHTML = TablaGestion(
      [
        { title: 'Prenda', render: product => esc(product.nombre) },
        { title: 'Precio', render: product => money(product.precio) },
        { title: 'Stock', render: product => product.stock }
      ],
      products,
      product => `
        <button class="btn sm brand" type="button" data-add="${product.id}" ${product.stock < 1 ? 'disabled' : ''}>
          Agregar
        </button>
      `
    );
  } catch (error) {
    toast(error.message);
  }
}

function renderTicket() {
  $('#lineas').innerHTML = TablaGestion(
    [
      { title: 'Prenda', render: item => esc(item.nombre) },
      { title: 'Cant.', render: item => item.quantity },
      { title: 'Subtotal', render: item => money(item.quantity * item.precio) }
    ],
    ticket,
    item => `<button class="btn sm bad" type="button" data-remove="${item.productId}">Quitar</button>`
  );

  $('#total').textContent = money(
    ticket.reduce((sum, item) => sum + item.quantity * item.precio, 0)
  );
}

$('#q').addEventListener('input', loadProducts);

$('#catalogoCaja').addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;

  const product = products.find(item => item.id === Number(button.dataset.add));
  const line = ticket.find(item => item.productId === product.id);

  if ((line?.quantity || 0) >= product.stock) {
    return toast('No hay más unidades disponibles.');
  }

  if (line) {
    line.quantity += 1;
  } else {
    ticket.push({
      productId: product.id,
      nombre: product.nombre,
      precio: product.precio,
      quantity: 1
    });
  }

  renderTicket();
});

$('#lineas').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;

  ticket = ticket.filter(item => item.productId !== Number(button.dataset.remove));
  renderTicket();
});

$('#cobrar').addEventListener('click', async () => {
  if (!ticket.length) {
    return toast('El ticket está vacío.');
  }

  const customerId = Number($('#clienteVenta').value);
  if (!customerId) {
    return toast('Selecciona el cliente para asociarlo a la factura.');
  }

  const paymentMethod = $('#metodoPagoCaja').value;

  try {
    const sale = await API.post('/ventas', {
      clienteId: customerId,
      metodoPago: paymentMethod,
      canal: 'caja',
      items: ticket.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    });

    ticket = [];
    renderTicket();
    toast(`Venta registrada. Factura #${sale.id}.`);
    await loadProducts();
  } catch (error) {
    toast(error.message);
  }
});

$('#imprimir').addEventListener('click', () => window.print());

Promise.all([loadCustomers(), loadProducts()]);
renderTicket();
