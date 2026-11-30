# Decisiones técnicas y trazabilidad

## Fuentes del proyecto

Se revisaron los requerimientos, modelo conceptual y lógico, modelo de dominio, arquitectura, diagrama de componentes, diagrama de despliegue, mapa de navegación, casos de uso y wireframes de escritorio/móvil.

## Trazabilidad de requerimientos

| Requerimiento | Implementación |
|---|---|
| RF-GU-001 | `src/routes/users.routes.js`: crear, consultar, actualizar y desactivar usuarios |
| RF-GU-002 | `src/routes/auth.routes.js`: login, validación de contraseña y JWT |
| RF-INV-001 | `src/routes/products.routes.js`: crear productos |
| RF-INV-002 | `GET /api/productos`: búsqueda, categoría y disponibilidad |
| RF-INV-003 | `src/models/sale.model.js`: descuento de stock al vender; devolución aprobada repone stock |
| RF-VE-001 | `POST /api/ventas`: registro transaccional |
| RF-VE-002 | `facturas_venta` y `detalle_venta`: comprobante interno y detalle |
| RF-VE-003 | Método de pago guardado en la factura |
| RF-CL-001 | `POST /api/auth/register`: registro de clientes |
| HU-001 | Roles, indicadores administrativos y alertas de stock bajo |
| HU-002 | Catálogo, detalle de factura e historial del cliente |
| HU-003 | Módulo de caja con selección de cliente, venta y factura |
| HU-004 | Módulo proveedor con productos y entradas de inventario |

## Modelo de datos

Se conserva la relación entre `facturas_venta` y `productos` mediante `detalle_venta`, como explica el documento de normalización. Los usuarios tienen un rol y el perfil de proveedor se complementa en la tabla `proveedores`.

Las tallas se conservan como lista de texto, siguiendo el modelo entregado. El stock se administra por producto y no por variante de talla.

## Arquitectura

Se conserva la arquitectura de tres capas:
1. Presentación: HTML, CSS y JavaScript.
2. Lógica de negocio: Node.js y Express.
3. Acceso a datos: modelos con `mysql2` y MySQL.

## Equivalencia tecnológica de las evidencias

La guía de Java solicita JDBC, Servlets y JSP. Esta solución usa `mysql2`, rutas Express, formularios HTML y `fetch`. Son tecnologías diferentes que cubren objetivos funcionales equivalentes; no se afirma que implementen las tecnologías Java solicitadas literalmente.

## Alcance no implementado

- No se conecta una pasarela de pago real.
- No se emite factura electrónica DIAN.
- Las devoluciones se procesan por factura completa y no realizan reembolsos bancarios.
- No se desarrolló integración externa de respaldo automático ni prueba de carga/alta disponibilidad.
