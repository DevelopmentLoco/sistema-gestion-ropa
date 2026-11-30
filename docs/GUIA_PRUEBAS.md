# Guía de pruebas manuales — Renova

Base URL: `http://localhost:3000`

## Preparación

1. Configura Node.js y MySQL.
2. Copia `.env.example` como `.env` y completa las credenciales.
3. Ejecuta `npm install`.
4. Ejecuta `npm run db:init`.
5. Ejecuta `npm run db:seed`.
6. Ejecuta `npm run dev`.
7. Importa `postman/Renova-API.postman_collection.json` en Postman.

## Casos de prueba

| ID | Operación | Resultado esperado |
|---|---|---|
| CP-01 | GET `/api/health` | HTTP 200, API disponible |
| CP-02 | POST `/api/auth/login` con administrador | HTTP 200 y token JWT |
| CP-03 | GET `/api/productos` | HTTP 200 y catálogo |
| CP-04 | POST `/api/usuarios` sin token | HTTP 401 |
| CP-05 | POST `/api/usuarios` con token administrador | HTTP 201 |
| CP-06 | PUT `/api/usuarios/:id` | HTTP 200 y usuario actualizado |
| CP-07 | DELETE `/api/usuarios/:id` | HTTP 200 y usuario desactivado |
| CP-08 | POST `/api/productos` como proveedor/admin | HTTP 201 |
| CP-09 | PUT `/api/productos/:id` como propietario/admin | HTTP 200 |
| CP-10 | POST `/api/productos/:id/entradas` | HTTP 200 y stock incrementado |
| CP-11 | DELETE `/api/productos/:id` | HTTP 200 y producto retirado |
| CP-12 | POST `/api/ventas` con stock suficiente | HTTP 201, factura y stock reducido |
| CP-13 | POST `/api/ventas` con stock insuficiente | HTTP 409 y transacción revertida |
| CP-14 | GET `/api/ventas/mis-compras` como cliente | HTTP 200 con compras propias |
| CP-15 | GET `/api/ventas/:id` con cliente diferente | HTTP 403 |
| CP-16 | POST `/api/ventas/:id/devoluciones` | HTTP 201 y solicitud pendiente |
| CP-17 | PUT `/api/ventas/devoluciones/:id` aprobada | HTTP 200 y stock restablecido |
| CP-18 | GET `/api/ventas/reportes/resumen` como administrador | HTTP 200 con indicadores |

## Revisión funcional desde el navegador

- Abrir el catálogo y probar los filtros y la búsqueda.
- Añadir una prenda al carrito, iniciar sesión como cliente y registrar una compra.
- Entrar a «Mi cuenta», abrir la factura y registrar una solicitud de devolución.
- Entrar como administrador, revisar indicadores y aprobar/rechazar la solicitud.
- Entrar como proveedor, crear una prenda, editar sus datos y registrar una entrada de inventario.
- Entrar como empleado, seleccionar un cliente y registrar una venta desde caja.

## Pruebas automatizadas

```bash
npm test
find src js scripts tests -name "*.js" -print0 | xargs -0 -n1 node --check
```

Las pruebas automatizadas actuales cubren utilidades y validaciones. Los casos que dependen de MySQL deben probarse con la base de datos configurada.
