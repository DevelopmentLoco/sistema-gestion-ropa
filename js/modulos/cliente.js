const customer = Auth.exigir('cliente');
initNav('../');

let purchases = [];

async function loadProfile() {
  try {
    const profile = await API.get('/auth/me');
    $('#customerName').textContent = `${profile.nombre} ${profile.apellido}`;
    $('#customerEmail').textContent = profile.correo;
  } catch (error) {
    toast(error.message);
  }
}

async function loadPurchases() {
  try {
    purchases = await API.get('/ventas/mis-compras');

    $('#purchaseTable').innerHTML = TablaGestion(
      [
        { title: 'Factura', render: invoice => `#${invoice.id}` },
        {
          title: 'Fecha',
          render: invoice => new Date(invoice.fecha).toLocaleString('es-CO')
        },
        { title: 'Total', render: invoice => money(invoice.total) },
        { title: 'Pago', render: invoice => esc(invoice.metodoPago) },
        {
          title: 'Estado',
          render: invoice => `<span class="badge">${esc(invoice.estado)}</span>`
        }
      ],
      purchases,
      invoice => `<button class="btn sm light" type="button" data-invoice="${invoice.id}">Ver factura</button>`
    );

    const availableInvoices = purchases.filter(invoice => invoice.estado === 'Pagada');
    $('#returnInvoice').innerHTML = `
      <option value="">Selecciona una factura pagada</option>
      ${availableInvoices.map(invoice => `
        <option value="${invoice.id}">Factura #${invoice.id} · ${money(invoice.total)}</option>
      `).join('')}
    `;
  } catch (error) {
    toast(error.message);
  }
}

async function showInvoice(invoiceId) {
  try {
    const invoice = await API.get(`/ventas/${invoiceId}`);

    $('#invoiceDetail').innerHTML = `
      <div class="invoice-heading">
        <div><span class="eyebrow">RENOVA · COMPROBANTE INTERNO</span><h3>Factura #${invoice.id}</h3></div>
        <button class="btn light sm no-print" type="button" id="printInvoice">Imprimir</button>
      </div>
      <p><strong>Cliente:</strong> ${esc(invoice.cliente)} ${esc(invoice.apellidoCliente)}</p>
      <p><strong>Fecha:</strong> ${new Date(invoice.fecha).toLocaleString('es-CO')}</p>
      <p><strong>Método de pago:</strong> ${esc(invoice.metodoPago)}</p>
      <div class="tabla-wrap">
        ${TablaGestion(
          [
            { title: 'Producto', render: item => esc(item.nombre) },
            { title: 'Talla', render: item => esc(item.talla || 'Única') },
            { title: 'Cantidad', render: item => item.quantity },
            { title: 'Subtotal', render: item => money(item.subtotal) }
          ],
          invoice.items
        )}
      </div>
      <p class="invoice-total"><strong>Total:</strong> ${money(invoice.total)}</p>
      <p class="form-note">Comprobante interno de la aplicación. No corresponde a factura electrónica DIAN.</p>
    `;

    $('#printInvoice').addEventListener('click', () => window.print());
  } catch (error) {
    toast(error.message);
  }
}

$('#purchaseTable').addEventListener('click', event => {
  const invoiceId = Number(event.target.dataset.invoice);
  if (invoiceId) showInvoice(invoiceId);
});

$('#returnForm').addEventListener('submit', async event => {
  event.preventDefault();

  const invoiceId = Number($('#returnInvoice').value);
  const reason = $('#returnReason').value.trim();

  if (!invoiceId || !reason) {
    return toast('Selecciona una factura y escribe el motivo.');
  }

  try {
    await API.post(`/ventas/${invoiceId}/devoluciones`, { motivo: reason });
    event.target.reset();
    toast('Solicitud enviada para revisión.');
    await loadPurchases();
  } catch (error) {
    toast(error.message);
  }
});

$('#refreshPurchases').addEventListener('click', loadPurchases);

loadProfile();
loadPurchases();
