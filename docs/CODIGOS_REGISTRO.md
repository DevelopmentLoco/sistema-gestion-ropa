# Códigos de autorización para el registro de cuentas Renova

Este documento contiene los códigos que se deben suministrar para habilitar el registro público de cuentas internas.

| Tipo de cuenta | Código de registro |
|---|---|
| Empleado | `RENOVA-EMPLEADO-2026` |
| Proveedor | `RENOVA-PROVEEDOR-2026` |
| Administrador | `RENOVA-ADMIN-2026` |

## Reglas de registro

- **Cliente:** puede registrarse sin código y no necesita ingresar cédula.
- **Empleado:** necesita cédula y el código de empleado.
- **Proveedor:** necesita cédula y el código de proveedor.
- **Administrador:** necesita cédula y el código de administrador.
- **Usuarios creados por un administrador desde el panel:** no necesitan código de autorización. El administrador puede crear las cuentas directamente desde la gestión de usuarios.

## Inicio de sesión

Todos los roles inician sesión con correo electrónico y contraseña. La opción de tipo de cuenta seleccionada en la pantalla de acceso debe coincidir con el rol real de la cuenta.

## Nota de administración

Estos códigos son los valores configurados actualmente en `src/config/registration-codes.js`. Como también se documentan aquí para facilitar las pruebas y la entrega del proyecto, deben tratarse como códigos de demostración y no como secretos adecuados para un entorno de producción.
