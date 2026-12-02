const employee = Auth.exigir(['empleado', 'administrador']);
initNav('../');

let ticket = [];
let products = [];
let lastInvoice = null;

async function loadCustomers() {
  try {
    const customers = await API.get('/clientes');

    $('#clienteVenta').innerHTML = `
      <option value="">Cliente de mostrador (sin cuenta)</option>
      ${customers.map(customer => `
        <option
          value="${customer.id}"
          data-email="${esc(customer.correo)}"
          data-name="${esc(`${customer.nombre} ${customer.apellido}`)}"
        >
          ${esc(customer.nombre)} ${esc(customer.apellido)} · ${esc(customer.correo)}
        </option>
      `).join('')}
    `;
  } catch (error) {
    toast(error.message);
  }
}

async function loadEmployeeSummary() {
  try {
    const summary = await API.get('/ventas/reportes/empleado');
    const values = [
      summary.ventasHoy,
      money(summary.totalHoy),
      summary.ventasMes,
      money(summary.totalMes)
    ];

    $('#employeeSales').innerHTML = `
      <article class="stat-card">
        <span>Ventas de hoy</span>
        <strong>${values[0]}</strong>
      </article>
      <article class="stat-card">
        <span>Total vendido hoy</span>
        <strong>${values[1]}</strong>
      </article>
      <article class="stat-card">
        <span>Ventas del mes</span>
        <strong>${values[2]}</strong>
      </article>
      <article class="stat-card">
        <span>Total vendido este mes</span>
        <strong>${values[3]}</strong>
      </article>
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

function renderInvoice(sale, items, customer) {
  const date = new Date().toLocaleString('es-CO');
  const email = $('#correoFactura').value.trim() || customer.email || '';

  lastInvoice = {
    id: sale.id,
    total: sale.total,
    metodoPago: sale.metodoPago,
    date,
    customerName: customer.name,
    email,
    items
  };

  $('#factura').hidden = false;
  $('#factura').innerHTML = `
    <div class="invoice-heading">
      <div>
        <span class="eyebrow">RENOVA · FACTURA DE VENTA</span>
        <h2>Factura #${sale.id}</h2>
      </div>
      <strong>${money(sale.total)}</strong>
    </div>
    <p><b>Fecha:</b> ${esc(date)}</p>
    <p><b>Cliente:</b> ${esc(customer.name)}</p>
    <p><b>Correo:</b> ${esc(email || 'No suministrado')}</p>
    <p><b>Método de pago:</b> ${esc(sale.metodoPago)}</p>
    ${TablaGestion(
      [
        { title: 'Prenda', render: item => esc(item.nombre) },
        { title: 'Cantidad', render: item => item.quantity },
        { title: 'Precio', render: item => money(item.precio) },
        { title: 'Subtotal', render: item => money(item.quantity * item.precio) }
      ],
      items
    )}
    <div class="invoice-total">
      <strong>Total: ${money(sale.total)}</strong>
    </div>
  `;

  $('#invoiceActions').hidden = false;
  $('#factura').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('#q').addEventListener('input', loadProducts);

$('#clienteVenta').addEventListener('change', event => {
  const option = event.target.selectedOptions[0];
  $('#correoFactura').value = option.dataset.email || '';
});

$('#catalogoCaja').addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;

  const product = products.find(item => item.id === Number(button.dataset.add));
  if (!product) return;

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
  const paymentMethod = $('#metodoPagoCaja').value;
  const selectedOption = $('#clienteVenta').selectedOptions[0];
  const customer = {
    name: selectedOption.dataset.name || 'Cliente de mostrador',
    email: selectedOption.dataset.email || ''
  };
  const soldItems = ticket.map(item => ({ ...item }));

  try {
    const saleData = {
      metodoPago: paymentMethod,
      canal: 'caja',
      items: ticket.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    if (customerId) {
      saleData.clienteId = customerId;
    }

    const sale = await API.post('/ventas', saleData);

    renderInvoice(sale, soldItems, customer);
    ticket = [];
    renderTicket();
    toast(`Venta registrada. Factura #${sale.id}.`);

    await Promise.all([
      loadProducts(),
      loadEmployeeSummary()
    ]);
  } catch (error) {
    toast(error.message);
  }
});

$('#imprimir').addEventListener('click', () => {
  if (!lastInvoice) return;
  window.print();
});

$('#enviarFactura').addEventListener('click', () => {
  if (!lastInvoice) return;

  const email = $('#correoFactura').value.trim() || lastInvoice.email;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return toast('Ingresa un correo electrónico válido para preparar la factura.');
  }

  const lines = lastInvoice.items.map(item =>
    `${item.nombre} x${item.quantity}: ${money(item.quantity * item.precio)}`
  );
  const body = [
    'Gracias por comprar en Renova.',
    `Factura #${lastInvoice.id}`,
    `Fecha: ${lastInvoice.date}`,
    `Cliente: ${lastInvoice.customerName}`,
    '',
    ...lines,
    '',
    `Total: ${money(lastInvoice.total)}`,
    `Método de pago: ${lastInvoice.metodoPago}`
  ].join('\n');

  const subject = encodeURIComponent(`Factura Renova #${lastInvoice.id}`);
  window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${encodeURIComponent(body)}`;
});

Promise.all([
  loadCustomers(),
  loadProducts(),
  loadEmployeeSummary()
]);

renderTicket();
