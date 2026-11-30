# Evidencia GA7-220501096-AA2-EV01 — Codificación de módulos del software

## Objetivo

Codificar los módulos principales de Renova, conectarlos a una base de datos relacional y aplicar operaciones CRUD y control de versiones.

## Tecnologías

- JavaScript y Node.js 20 o superior.
- Express para la API REST.
- MySQL como sistema gestor de base de datos.
- `mysql2` como controlador de conexión desde Node.js.
- HTML, CSS y JavaScript para la interfaz.
- Git para el versionamiento.

La guía de referencia de la evidencia menciona Java y JDBC. Esta entrega utiliza Node.js y `mysql2` por decisión tecnológica del aprendiz; por ello, no se presenta la conexión como JDBC.

## Módulos codificados

1. **Usuarios y autenticación:** registro de clientes, login, hash de contraseñas, JWT y gestión de roles.
2. **Productos e inventario:** registro, consulta, actualización, retiro lógico y entradas de mercancía.
3. **Ventas y facturación:** registro de ventas, detalle de factura y descuento transaccional de stock.
4. **Clientes:** consulta de compras y facturas propias.
5. **Devoluciones:** registro de solicitudes y aprobación/rechazo con actualización de inventario.
6. **Reportes:** indicadores de ventas, ingresos, referencias y alertas de stock bajo.

## Operaciones CRUD

- Usuarios: `GET /api/usuarios`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id`.
- Productos: `GET /api/productos`, `POST /api/productos`, `PUT /api/productos/:id`, `DELETE /api/productos/:id`.
- Ventas y devoluciones: `POST /api/ventas`, `GET /api/ventas`, `GET /api/ventas/:id`, `POST /api/ventas/:id/devoluciones`, `PUT /api/ventas/devoluciones/:id`.

La eliminación de usuarios y productos es lógica para conservar el historial relacionado.

## Base de datos

`database/schema.sql` define `usuarios`, `proveedores`, `productos`, `facturas_venta`, `detalle_venta`, `movimientos_inventario` y `solicitudes_devolucion`, con claves primarias, foráneas, índices y restricciones.

Las consultas usan parámetros. Las ventas y devoluciones se ejecutan dentro de transacciones para proteger la consistencia del stock y las facturas.

## Ejecución

Consultar `README.md`. En resumen: configurar `.env`, ejecutar `npm install`, `npm run db:init`, `npm run db:seed` y `npm run dev`.

## Versionamiento

El repositorio local contiene commits organizados por etapas de implementación. El enlace remoto debe completarse en `ENLACE_REPOSITORIO.txt` después de crear el repositorio en GitHub y ejecutar `git push`.

## Verificación

Las pruebas unitarias y de sintaxis se documentan en `docs/ESTADO_VERIFICACION.md`. La prueba de integración con MySQL debe realizarse en el equipo de entrega con las credenciales configuradas.
