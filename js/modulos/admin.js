const currentUser = Auth.exigir('administrador');
initNav('../');
let editingId = null;

async function renderUsers() {
  try {
    const users = await API.get('/usuarios');
    $('#tabla').innerHTML = TablaGestion([
      { title: 'ID', render: user => user.id },
      { title: 'Nombre', render: user => esc(user.nombre) },
      { title: 'Apellido', render: user => esc(user.apellido) },
      { title: 'Correo', render: user => esc(user.correo) },
      { title: 'Rol', render: user => `<span class="badge">${esc(user.rol)}</span>` },
      { title: 'Estado', render: user => esc(user.estado) }
    ], users, user => `<button class="btn sm ok" data-edit="${user.id}">Editar</button>
      <button class="btn sm bad" data-delete="${user.id}">Eliminar</button>`);
  } catch (error) { toast(error.message); }
}

$('#eRol').innerHTML = Auth.ROLES.map(role => `<option value="${role}">${role}</option>`).join('');
$('#tabla').addEventListener('click', async event => {
  const id = Number(event.target.dataset.edit || event.target.dataset.delete);
  if (!id) return;
  if (event.target.dataset.edit) {
    try {
      const users = await API.get('/usuarios');
      const user = users.find(item => item.id === id);
      editingId = id;
      $('#eNom').value = user.nombre;
      $('#eApe').value = user.apellido;
      $('#eRol').value = user.rol;
      $('#eEst').value = user.estado;
      $('#dlg').showModal();
    } catch (error) { toast(error.message); }
  } else if (event.target.dataset.delete) {
    if (id === currentUser.id) return toast('No puedes eliminar tu propia cuenta.');
    if (!confirm('¿Eliminar este usuario?')) return;
    try { await API.delete(`/usuarios/${id}`); toast('Usuario eliminado.'); renderUsers(); }
    catch (error) { toast(error.message); }
  }
});

$('#fEdit').addEventListener('submit', async event => {
  if (event.submitter?.value !== 'ok') return;
  event.preventDefault();
  try {
    await API.put(`/usuarios/${editingId}`, {
      nombre: $('#eNom').value.trim(),
      apellido: $('#eApe').value.trim(),
      rol: $('#eRol').value,
      estado: $('#eEst').value
    });
    $('#dlg').close();
    toast('Usuario actualizado.');
    renderUsers();
  } catch (error) { toast(error.message); }
});

$('#fNuevoUsuario').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await API.post('/usuarios', {
      nombre: $('#nNom').value.trim(),
      apellido: $('#nApe').value.trim(),
      correo: $('#nCorreo').value.trim(),
      password: $('#nClave').value,
      rol: $('#nRol').value
    });
    event.target.reset();
    toast('Usuario creado.');
    renderUsers();
  } catch (error) { toast(error.message); }
});

renderUsers();
