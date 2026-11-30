initNav('../');

let registerMode = false;

function renderAuthForm() {
  $('#titulo').textContent = registerMode
    ? 'Crear cuenta de cliente'
    : 'Bienvenido';

  $('#camposReg').hidden = !registerMode;
  $('#nombre').required = registerMode;
  $('#apellido').required = registerMode;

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
        password: $('#clave').value
      });

      toast('Cuenta creada. Ahora puedes iniciar sesión.');
      registerMode = false;
      renderAuthForm();
      return;
    }

    const user = await Auth.login(value('correo'), $('#clave').value);
    location.href = Auth.destino(user.rol, '../');
  } catch (error) {
    $('#err').textContent = error.message;
  }
});

renderAuthForm();
