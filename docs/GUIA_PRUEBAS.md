# Guía de pruebas manuales

Base URL: `http://localhost:3000`

## Preparación

1. Configurar `.env`.
2. Ejecutar `npm install`.
3. Ejecutar `npm run db:init` y `npm run db:seed`.
4. Ejecutar `npm run dev`.
5. Importar la colección de Postman.

## Casos mínimos

| ID | Operación | Resultado esperado |
|---|---|---|
| CP-01 | GET `/api/health` | HTTP 200, API disponible |
| CP-02 | POST `/api/auth/login` con administrador inicial | HTTP 200 y token JWT |
| CP-03 | GET `/api/productos` | HTTP 200 y catálogo |
| CP-04 | POST `/api/usuarios` sin token | HTTP 401 |
| CP-05 | POST `/api/usuarios` con token administrador | HTTP 201 |
| CP-06 | PUT `/api/usuarios/:id` | HTTP 200 y datos actualizados |
| CP-07 | DELETE `/api/usuarios/:id` | HTTP 200 |
| CP-08 | POST `/api/productos` con administrador | HTTP 201 |
| CP-09 | PUT `/api/productos/:id` | HTTP 200 |
| CP-10 | DELETE `/api/productos/:id` | HTTP 200, baja lógica |
| CP-11 | POST `/api/ventas` con stock suficiente | HTTP 201, factura y stock reducido |
| CP-12 | POST `/api/ventas` con stock insuficiente | HTTP 409 y transacción revertida |
| CP-13 | POST `/api/auth/register` con correo duplicado | HTTP 409 |

