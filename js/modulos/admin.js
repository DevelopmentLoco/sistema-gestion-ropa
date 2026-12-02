const currentUser = Auth.exigir('administrador');
initNav('../');

let editingId = null;

async function renderSummary() {
  try {
    const summary = await API.get('/ventas/reportes/resumen');

    $('#summary').innerHTML = `
      <article class="stat-card">
        <span>Ventas registradas</span>
        <strong>${summary.totalVentas}</strong>
      </article>
      <article class="stat-card">
        <span>Ingresos registrados</span>
        <strong>${money(summary.ingresos)}</strong>
      </article>
      <article class="stat-card">
        <span>Referencias activas</span>
        <strong>${summary.referencias}</strong>
      </article>
      <article class="stat-card ${Number(summary.stockBajo) > 0 ? 'warning' : ''}">
        <span>Referencias con stock bajo</span>
        <strong>${summary.stockBajo || 0}</strong>
        <small>${summary.unidades} unidades en inventario</small>
      </article>
    `;
  } catch (error) {
    toast(error.message);
  }
}

async function renderUsers() {
  try {
    const users = await API.get('/usuarios');

    $('#tabla').innerHTML = TablaGestion(
      [
        { title: 'ID', render: user => user.id },
        { title: 'Nombre', render: user => esc(user.nombre) },
        { title: 'Apellido', render: user => esc(user.apellido) },
        { title: 'Correo', render: user => esc(user.correo) },
        { title: 'Rol', render: user => `<span class="badge">${esc(user.rol)}</span>` },
        { title: 'Estado', render: user => `<span class="badge">${esc(user.estado)}</span>` }
      ],
      users,
      user => `
        <div class="user-actions">
          <button class="icon-action edit" type="button" data-edit="${user.id}" aria-label="Editar usuario ${esc(user.nombre)}" title="Editar usuario">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
          </button>
          <button class="icon-action delete" type="button" data-delete="${user.id}" aria-label="Eliminar usuario ${esc(user.nombre)}" title="Eliminar usuario">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></svg>
          </button>
        </div>
      `
    );
  } catch (error) {
    toast(error.message);
  }
}

async function renderSales() {
  try {
    const sales = await API.get('/ventas');

    $('#salesTable').innerHTML = TablaGestion(
      [
        { title: 'Factura', render: sale => `#${sale.id}` },
        { title: 'Cliente', render: sale => `${esc(sale.cliente)} ${esc(sale.apellidoCliente)}` },
        { title: 'Fecha', render: sale => new Date(sale.fecha).toLocaleString('es-CO') },
        { title: 'Total', render: sale => money(sale.total) },
        { title: 'Pago', render: sale => esc(sale.metodoPago) },
        { title: 'Estado', render: sale => esc(sale.estado) }
      ],
      sales
    );
  } catch (error) {
    toast(error.message);
  }
}

async function renderReturns() {
  try {
    const requests = await API.get('/ventas/devoluciones');

    $('#returnsTable').innerHTML = TablaGestion(
      [
        { title: 'Solicitud', render: item => `#${item.id}` },
        { title: 'Factura', render: item => `#${item.facturaId}` },
        { title: 'Cliente', render: item => `${esc(item.nombre)} ${esc(item.apellido)}` },
        { title: 'Motivo', render: item => esc(item.motivo) },
        { title: 'Estado', render: item => esc(item.estado) },
        { title: 'Fecha', render: item => new Date(item.fecha).toLocaleString('es-CO') }
      ],
      requests,
      item => item.estado === 'Pendiente'
        ? `
          <button class="btn sm ok" type="button" data-approve="${item.id}">Aprobar</button>
          <button class="btn sm bad" type="button" data-reject="${item.id}">Rechazar</button>
        `
        : '<span class="muted">Gestionada</span>'
    );
  } catch (error) {
    toast(error.message);
  }
}

$('#eRol').innerHTML = Auth.ROLES
  .map(role => `<option value="${role}">${role}</option>`)
  .join('');

function updateNationalIdRequirement() {
  const required = $('#nRol').value !== 'cliente';
  $('#nCedulaWrap').hidden = !required;
  $('#nCedula').required = required;
}

$('#nRol').addEventListener('change', updateNationalIdRequirement);
updateNationalIdRequirement();

$('#tabla').addEventListener('click', async event => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');

  if (editButton) {
    const id = Number(editButton.dataset.edit);

    try {
      const users = await API.get('/usuarios');
      const user = users.find(item => item.id === id);

      if (!user) return toast('Usuario no encontrado.');

      editingId = id;
      $('#eNom').value = user.nombre;
      $('#eApe').value = user.apellido;
      $('#eCorreo').value = user.correo;
      $('#eRol').value = user.rol;
      $('#eEst').value = user.estado;
      $('#dlg').showModal();
    } catch (error) {
      toast(error.message);
    }
  }

  if (deleteButton) {
    const id = Number(deleteButton.dataset.delete);

    if (id === currentUser.id) {
      return toast('No puedes eliminar tu propia cuenta.');
    }

    if (!window.confirm('¿Estás seguro de que deseas eliminar permanentemente este usuario? También se eliminarán sus registros asociados y esta acción no se puede deshacer.')) return;

    try {
      await API.delete(`/usuarios/${id}`);
      toast('Usuario eliminado permanentemente.');
      await renderUsers();
    } catch (error) {
      toast(error.message);
    }
  }
});

$('#fEdit').addEventListener('submit', async event => {
  if (event.submitter?.value !== 'ok') return;

  event.preventDefault();

  try {
    await API.put(`/usuarios/${editingId}`, {
      nombre: $('#eNom').value.trim(),
      apellido: $('#eApe').value.trim(),
      correo: $('#eCorreo').value.trim(),
      rol: $('#eRol').value,
      estado: $('#eEst').value
    });

    $('#dlg').close();
    toast('Usuario actualizado.');
    await renderUsers();
  } catch (error) {
    toast(error.message);
  }
});

$('#fNuevoUsuario').addEventListener('submit', async event => {
  event.preventDefault();

  try {
    await API.post('/usuarios', {
      nombre: $('#nNom').value.trim(),
      apellido: $('#nApe').value.trim(),
      correo: $('#nCorreo').value.trim(),
      password: $('#nClave').value,
      cedula: $('#nCedula').value.trim() || null,
      rol: $('#nRol').value
    });

    event.target.reset();
    toast('Usuario creado correctamente.');
    await renderUsers();
  } catch (error) {
    toast(error.message);
  }
});

$('#returnsTable').addEventListener('click', async event => {
  const approveButton = event.target.closest('[data-approve]');
  const rejectButton = event.target.closest('[data-reject]');
  const button = approveButton || rejectButton;

  if (!button) return;

  const status = approveButton ? 'Aprobada' : 'Rechazada';

  if (!window.confirm(`¿${status.toLowerCase()} esta solicitud?`)) return;

  try {
    await API.put(`/ventas/devoluciones/${button.dataset[approveButton ? 'approve' : 'reject']}`, {
      estado: status
    });

    toast(status === 'Aprobada'
      ? 'Devolución aprobada y stock restablecido.'
      : 'Solicitud rechazada.');

    await Promise.all([renderReturns(), renderSummary(), renderSales()]);
  } catch (error) {
    toast(error.message);
  }
});

Promise.all([renderSummary(), renderUsers(), renderSales(), renderReturns()]);
