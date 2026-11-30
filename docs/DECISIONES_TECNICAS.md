# Decisiones técnicas y trazabilidad

## Fuentes del proyecto revisadas

- Documento con especificación de requerimientos final: RF-GU-001/002, RF-INV-001/002/003, RF-VE-001/002/003, RF-CL-001; RNF de usabilidad, seguridad, rendimiento, concurrencia y respaldo.
- Modelo Conceptual y Lógico: entidades Usuario, Proveedores, Productos, Factura_Venta y Detalle_Venta; el documento explica la normalización de los productos de una factura mediante Detalle_Venta.
- Modelo de dominio: roles de usuario, producto, venta y factura; casos de uso para autenticación, registro de productos, consulta de inventario, actualización de stock, ventas y pagos.
- Arquitectura de software: separación Presentación, Lógica de Negocio y Acceso a Datos.
- Diagrama de despliegue: cliente web → API Node.js/Express → MySQL.
- Frontend original: Renova, catálogo, carrito, login y paneles de administrador, proveedor y caja.

## Mapeo de requerimientos a módulos

| Requerimiento | Implementación |
|---|---|
| RF-GU-001 | `src/routes/users.routes.js`: POST, GET, PUT y DELETE |
| RF-GU-002 | `src/routes/auth.routes.js`: POST login y GET sesión actual |
| RF-INV-001 | `src/routes/products.routes.js`: POST producto |
| RF-INV-002 | GET catálogo con filtros por búsqueda/categoría |
| RF-INV-003 | `src/models/sale.model.js`: descuento transaccional de stock al vender |
| RF-VE-001 | POST `/api/ventas` |
| RF-VE-002 | Registro de factura y detalle de venta |
| RF-VE-003 | Validación y persistencia de método de pago |
| RF-CL-001 | POST `/api/auth/register` para clientes |

## Ajustes de modelado

- Se conserva `Detalle_Venta` como tabla intermedia para representar la relación N:M entre facturas y productos.
- `usuarios` concentra los datos comunes y el rol. `proveedores` amplía el perfil del proveedor mediante una relación 1:1.
- `productos.talla` conserva varias tallas como lista separada por comas, para respetar el modelo original entregado. Para un sistema comercial de producción se recomienda normalizar tallas en una tabla de variantes y stock por variante.
- Las ventas se ejecutan dentro de una transacción SQL; las filas de producto se bloquean con `FOR UPDATE` para evitar vender unidades inexistentes en operaciones simultáneas.
- La baja de producto es lógica (`activo = 0`) para preservar el historial de facturas.

## Equivalencia tecnológica solicitada

La evidencia de Java menciona JDBC, Servlets, JSP y métodos GET/POST. La solución usa:
- `mysql2` como controlador Node.js para conectividad MySQL (no se denomina JDBC).
- Rutas Express como controladores HTTP (no son Servlets).
- Formularios HTML y JavaScript para enviar solicitudes GET/POST (no se utiliza JSP).
- Separación de rutas/modelos/vistas siguiendo la responsabilidad de MVC y la arquitectura en capas.

## Limitaciones conocidas de esta versión académica

- La compra registra el método de pago seleccionado, pero no se integra con una pasarela bancaria real ni valida cobros externos.
- Se registra una factura interna; no equivale a factura electrónica DIAN.
- El flujo de devolución está identificado en los artefactos, pero no se implementó como endpoint porque las evidencias se enfocan en codificación CRUD y registro de ventas.
- El proveedor se asocia con `usuarios` a través de `proveedores`; para que pueda crear productos, se requiere que exista el registro complementario en esa tabla. La semilla de ejemplo no crea proveedores automáticamente.
