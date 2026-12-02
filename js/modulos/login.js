initNav('../');

const ROLE_OPTIONS = [
  { value: 'cliente', label: 'Cliente' },
  { value: 'empleado', label: 'Empleado' },
  { value: 'administrador', label: 'Administrador' },
  { value: 'proveedor', label: 'Proveedor' }
];

let roleIndex = 0;
let registerMode = false;

function selectedRole() {
  return ROLE_OPTIONS[roleIndex].value;
}

function updateRegistrationFields() {
  const internalRole = selectedRole() !== 'cliente';

  $('#camposInternos').hidden = !internalRole;
  $('#cedula').required = registerMode && internalRole;
  $('#codigoRegistro').required = registerMode && internalRole;
}

function renderAuthForm() {
  const roleLabel = ROLE_OPTIONS[roleIndex].label;

  $('#roleLabel').textContent = roleLabel;
  $('#titulo').textContent = registerMode
    ? `Crear cuenta de ${roleLabel.toLowerCase()}`
    : 'Bienvenido';

  $('#camposReg').hidden = !registerMode;
  $('#nombre').required = registerMode;
  $('#apellido').required = registerMode;
  $('#direccion').required = registerMode;

  updateRegistrationFields();

  $('#enviar').textContent = registerMode
    ? 'Registrarme'
    : 'Iniciar sesión';

  $('#clave').autocomplete = registerMode
    ? 'new-password'
    : 'current-password';

  $('#form').action = registerMode
    ? '/api/auth/register'
    : '/api/auth/login';

  $('#alterna').innerHTML = registerMode
    ? '¿Ya tienes cuenta? <a id="cambiar">Inicia sesión</a>'
    : '¿No tienes cuenta? <a id="cambiar">Regístrate</a>';

  $('#err').textContent = '';
}

$('#roleArrow').addEventListener('click', () => {
  roleIndex = (roleIndex + 1) % ROLE_OPTIONS.length;
  renderAuthForm();
});

$('#alterna').addEventListener('click', event => {
  if (event.target.id !== 'cambiar') return;

  registerMode = !registerMode;
  renderAuthForm();
});

$('#form').addEventListener('submit', async event => {
  event.preventDefault();

  const value = id => $(`#${id}`).value.trim();
  $('#err').textContent = '';

  try {
    if (registerMode) {
      await Auth.registrar({
        nombre: value('nombre'),
        apellido: value('apellido'),
        direccion: value('direccion'),
        correo: value('correo'),
        password: $('#clave').value,
        rol: selectedRole(),
        cedula: value('cedula'),
        codigoRegistro: value('codigoRegistro')
      });

      toast('Cuenta creada. Ahora puedes iniciar sesión.');
      $('#form').reset();
      registerMode = false;
      renderAuthForm();
      return;
    }

    const user = await Auth.login(value('correo'), $('#clave').value);

    if (user.rol !== selectedRole()) {
      Auth.clear();
      throw new Error(`Esta cuenta no corresponde al tipo seleccionado (${ROLE_OPTIONS[roleIndex].label.toLowerCase()}).`);
    }

    location.href = Auth.destino(user.rol, '../');
  } catch (error) {
    $('#err').textContent = error.message;
  }
});

renderAuthForm();
