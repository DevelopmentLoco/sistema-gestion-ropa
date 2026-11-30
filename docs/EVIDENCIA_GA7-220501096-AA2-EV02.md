# Evidencia GA7-220501096-AA2-EV02 — Módulos de software codificados y probados

## Objetivo

Implementar los módulos web de Renova mediante formularios HTML y solicitudes HTTP procesadas por un servidor Node.js.

## Formularios y páginas

- `pages/login.html`: inicio de sesión y registro de clientes.
- `pages/modulo-cliente.html`: historial de compras, consulta de facturas y solicitud de devolución.
- `pages/modulo-admin.html`: gestión de usuarios, consulta de ventas, indicadores y solicitudes de devolución.
- `pages/modulo-proveedor.html`: registro, actualización y entradas de inventario.
- `pages/modulo-caja.html`: selección de cliente, selección de prendas y registro de ventas.
- `index.html`: catálogo, filtros, carrito y formulario de confirmación.

## Métodos HTTP

- **GET:** consulta de catálogo, usuarios, clientes, ventas, facturas, compras propias y reportes.
- **POST:** registro de clientes, login, creación de usuarios/productos, entradas de inventario, ventas y solicitudes de devolución.
- **PUT:** actualización de usuarios/productos y resolución de devoluciones.
- **DELETE:** desactivación de usuarios y retiro lógico de productos.

Los formularios y scripts del navegador utilizan `fetch` para comunicarse con Express. Las respuestas se presentan dinámicamente en las páginas.

## Correspondencia con la guía de Java

El componente formativo explica formularios HTML que envían datos mediante GET/POST a Servlets y utiliza JSP para generar contenido dinámico. Renova no utiliza Servlets ni JSP porque el backend fue solicitado en JavaScript con Node.js. Express recibe las solicitudes HTTP, valida la información y devuelve JSON; el JavaScript del navegador actualiza la interfaz.

Esta decisión se documenta como equivalencia funcional y no como uso de tecnologías Java.

## Pruebas

- Pruebas unitarias: `npm test`.
- Pruebas de sintaxis: `node --check`.
- Pruebas de API: colección `postman/Renova-API.postman_collection.json`.
- Casos manuales: `docs/GUIA_PRUEBAS.md`.

Las pruebas de integración deben ejecutarse con MySQL activo y `.env` configurado.
