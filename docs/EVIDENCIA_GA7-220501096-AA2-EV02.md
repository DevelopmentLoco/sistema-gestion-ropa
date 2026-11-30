# Evidencia GA7-220501096-AA2-EV02 — Módulos de software codificados y probados

## Objetivo

Implementar el módulo web de Renova mediante formularios HTML y solicitudes HTTP procesadas por un servidor.

## Implementación

- Los formularios de registro e inicio de sesión están en `pages/login.html`.
- El formulario de administración crea y actualiza usuarios.
- El formulario de proveedor registra productos e inventario.
- El punto de venta construye un ticket y envía la venta al servidor.
- El catálogo permite consultar productos y realizar compras.
- El frontend utiliza `fetch` desde `js/api.js` para enviar y recibir JSON.

## Métodos HTTP

- GET: consulta de catálogo, producto, usuarios, ventas y estado del servicio.
- POST: registro de clientes, autenticación, creación de usuarios, creación de productos y registro de ventas.
- PUT: actualización de usuarios y productos.
- DELETE: eliminación de usuarios y baja lógica de productos.

## Correspondencia con la guía Java

El componente formativo describe formularios HTML que envían datos por GET/POST a Servlets, y el uso de JSP para contenido dinámico. En esta solución no se usan Servlets ni JSP porque el backend se implementa con Node.js. Express recibe las solicitudes HTTP, valida los datos y devuelve respuestas JSON que JavaScript presenta en las páginas HTML. La autenticación se mantiene entre peticiones mediante un token JWT almacenado en el navegador.

## Pruebas

La colección `postman/Renova-API.postman_collection.json` contiene solicitudes para salud, login, catálogo, CRUD de usuarios, CRUD de productos y ventas. La guía `docs/GUIA_PRUEBAS.md` explica los resultados esperados.

Las pruebas unitarias incluidas se ejecutan con `npm test`. Las pruebas de integración deben repetirse con MySQL activo y las credenciales configuradas en `.env`.
