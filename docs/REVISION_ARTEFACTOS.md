# Revisión de artefactos del proyecto Renova

Se revisaron los documentos, diagramas y prototipos del proyecto.

## Documentos y diagramas

- **Documento con especificación de requerimientos:** alcance, actores, RF/RNF e historias de usuario. Se tomaron como trazabilidad los requisitos de usuarios, inventario, ventas, facturación y clientes.
  
- **Modelo Conceptual y Lógico:** Se observa el diagrama E-R con Usuario, Proveedores, Productos, Factura_Venta y Detalle_Venta. La tabla Detalle_Venta conecta factura y producto; el texto posterior explica su uso para normalizar los detalles repetitivos de una factura.

- **Modelo de dominio:** Describe Usuario, Producto, Venta y Factura, y documenta los casos de uso de autenticación, productos, inventario, stock, ventas y pagos.
  
- **Diagram Componente.png:** Muestra GUI, capa de lógica de negocio, DAOs y MySQL. Los componentes cubren autenticación, usuarios, clientes, proveedores, productos, inventario, ventas, facturación y reportes.
  
- **Despliegue.png y Diagrama_Despliegue_Proyecto.pdf:** Muestran tres nodos: cliente web, servidor de aplicaciones y servidor MySQL. La comunicación cliente-servidor se representa por HTTP/HTTPS y el servidor de aplicaciones accede a la base de datos.

- **Mapa de navegacion Renova.png:** Organiza Inicio, Sobre Nosotros, Categorías, Inicio de sesión y Carrito de compras.
  
- **Wireframes Tienda de Ropa:** Incluyen pantallas de inicio de escritorio y móvil, registro, inicio de sesión y gestión de usuarios. Se conservaron como referencia visual.

## Frontend entregado

El frontend original contiene `index.html`, `pages/login.html`, `pages/modulo-admin.html`, `pages/modulo-proveedor.html`, `pages/modulo-caja.html`, estilos separados y scripts para catálogo, autenticación, carrito y módulos por rol. Antes de la integración, la lógica guardaba usuarios, productos, carrito y ventas en `localStorage`.

La nueva implementación conserva la identidad visual y las páginas existentes, pero mueve autenticación, catálogo, administración, inventario y ventas a la API REST.

## Diferencias y límites

Los diagramas y documentos originales mencionan JDBC, y algunos componentes formativos de Java mencionan Servlets y JSP. Por decisión mia del aprendiz, esta codificación los reemplaza por Node.js, Express y mysql2. No se afirma que Node.js implemente JDBC, Servlets o JSP; se implementan los objetivos equivalentes de conexión SQL, solicitudes HTTP y procesamiento de formularios.

El componente formativo de API REST muestra Node.js, Express y MongoDB. Para Renova se seleccionó MySQL porque coincide con el modelo entidad-relación normalizado y el diagrama de despliegue entregados.
