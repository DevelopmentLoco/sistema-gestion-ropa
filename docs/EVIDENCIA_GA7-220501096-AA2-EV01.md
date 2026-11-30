# Evidencia GA7-220501096-AA2-EV01 — Codificación de módulos del software

## Objetivo

Codificar módulos del sistema Renova con conexión a una base de datos relacional, aplicando organización por capas, operaciones CRUD y control de versiones.

## Tecnologías implementadas

- JavaScript con Node.js.
- Express para la API REST.
- MySQL como gestor relacional.
- `mysql2` como controlador de conectividad entre Node.js y MySQL.
- HTML, CSS y JavaScript para la presentación.
- Git para el historial de cambios.

La guía original plantea Java/JDBC. Por decisión tecnológica del aprendiz se utiliza Node.js y `mysql2`; por tanto, la conexión SQL es funcionalmente equivalente, pero no se presenta como JDBC.

## Módulos codificados

1. Usuarios: registro, consulta, actualización y eliminación.
2. Autenticación: inicio de sesión, hash de contraseña y JWT.
3. Productos e inventario: registro, consulta, actualización y baja lógica.
4. Ventas: registro de factura, detalle y descuento transaccional de stock.

## Base de datos

El archivo `database/schema.sql` crea `renova_db` con las tablas `usuarios`, `proveedores`, `productos`, `facturas_venta` y `detalle_venta`, llaves primarias y foráneas, índices y restricciones. La tabla `detalle_venta` representa la relación entre facturas y productos, siguiendo el modelo lógico entregado.

## Operaciones CRUD

- Usuarios: `GET /api/usuarios`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id`.
- Productos: `GET /api/productos`, `POST /api/productos`, `PUT /api/productos/:id`, `DELETE /api/productos/:id`.

Las rutas administrativas requieren autenticación y rol autorizado. La eliminación de productos es lógica para conservar el historial de ventas.

## Ejecución

Consultar `README.md`. Configurar `.env`, ejecutar `npm install`, `npm run db:init`, `npm run db:seed` y `npm run dev`.

## Versionamiento

El proyecto contiene commits Git locales. El enlace de GitHub se completa después de crear el repositorio remoto y hacer `git push`; ver `ENLACE_REPOSITORIO.txt`.

## Estado de pruebas

La revisión estática de sintaxis de JavaScript y las pruebas unitarias incluidas se ejecutaron correctamente. Las pruebas de integración con MySQL deben ejecutarse en el equipo del aprendiz con el servidor MySQL configurado; la colección de Postman está en `postman/`.
