# RENOVA — Sistema de gestión para tienda de ropa

**Enlace de github**: `https://github.com/DevelopmentLoco/sistema-gestion-ropa`


Proyecto académico de tienda de ropa **Renova**, desarrollado con React (Vite), JavaScript, Node.js, Express y MySQL. React gestiona la interfaz pública de la tienda mediante componentes y hooks; los módulos administrativos heredados conservan su funcionamiento y consumen la misma API REST.

## 1. Funcionalidades implementadas

### Sitio público y catálogo
- Página de inicio con navegación, identidad gráfica Renova y sección «Sobre nosotros».
- Catálogo de prendas con imágenes locales, filtros por categoría y búsqueda.
- Carrito de compras y formulario de confirmación.
- Registro de clientes e inicio de sesión.

### Módulo de cliente
- Consulta de datos de la cuenta.
- Historial de compras.
- Consulta e impresión de comprobantes internos.
- Solicitud de devolución de una factura pagada.

### Módulo de administrador
- Creación, consulta, actualización y desactivación de usuarios.
- Asignación de roles: cliente, empleado, proveedor y administrador.
- Indicadores de ventas, ingresos e inventario.
- Consulta de ventas recientes.
- Revisión y resolución de solicitudes de devolución.
- Al aprobar una devolución, el sistema actualiza el inventario dentro de una transacción.

### Módulo de proveedor
- Registro de prendas con categoría, tallas, color, material, precio, stock e imagen.
- Consulta de sus productos.
- Actualización de datos de productos.
- Registro de entradas de mercancía.
- Retiro lógico de productos del catálogo.

### Módulo de caja / vendedor
- Búsqueda y consulta de productos disponibles.
- Selección del cliente asociado a la factura.
- Construcción del ticket de venta.
- Registro de método de pago.
- Descuento de inventario y generación de factura interna.
- Impresión del ticket.

## 2. Tecnologías y requisitos

- Node.js 20 o superior.
- npm.
- MySQL 8.0 o superior.
- Git.
- Navegador web moderno.
- Postman para probar la API.
- React 18 y Vite (se instalan mediante npm).

Dependencias principales: React, React DOM, Vite, Express, mysql2, bcryptjs, jsonwebtoken, dotenv, Helmet, CORS y express-rate-limit.

## 3. Instalación y ejecución

Clona o descarga el repositorio y entra a la carpeta del proyecto:

```bash
cd RENOVA-NodeJS-COMPLETO
npm install
cp .env.example .env
```

Edita `.env` y configura:
- Usuario, contraseña, host y nombre de la base de datos.
- Una clave aleatoria larga para `JWT_SECRET`.
- Una contraseña inicial de administrador de al menos 12 caracteres.

El usuario de MySQL debe tener permisos para crear la base de datos y sus tablas. Si deseas crear un usuario específico desde una sesión administrativa de MySQL, puedes ejecutar (cambia la contraseña):

```sql
CREATE USER 'renova_user'@'localhost' IDENTIFIED BY 'TU_CLAVE_SEGURA';
GRANT CREATE ON *.* TO 'renova_user'@'localhost';
GRANT ALL PRIVILEGES ON renova_db.* TO 'renova_user'@'localhost';
FLUSH PRIVILEGES;
```

Después inicializa la base de datos y crea los datos iniciales:

```bash
npm run db:init
npm run db:seed
```

Para desarrollar, abre los servidores en paralelo con:

```bash
npm run dev
```

- Frontend React/Vite: `http://localhost:5173`.
- API Express: `http://localhost:3000`.

Para generar la versión de entrega:

```bash
npm run build
npm start
```

Abre `http://localhost:3000`. Express sirve la compilación de React desde `dist/` y conserva las páginas heredadas de los módulos por rol. No abras el HTML directamente con `file://`.

### Cuenta inicial de administrador

La cuenta se crea con las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` de `.env`. No hay una contraseña fija incluida en el proyecto: `npm run db:seed` exige que configures una clave segura. El script no reemplaza una cuenta que ya exista.

## 4. Arquitectura

Se conserva la arquitectura de tres capas de los artefactos del proyecto:

1. **Presentación:** aplicación React con JSX, componentes funcionales y hooks; los módulos por rol existentes conservan sus páginas HTML/CSS/JavaScript.
2. **Lógica de negocio:** API REST con Node.js y Express, rutas, validaciones, autenticación y reglas de inventario/ventas.
3. **Acceso a datos:** modelos y consultas SQL parametrizadas con `mysql2` sobre MySQL.

Vite proporciona el servidor de desarrollo y genera la compilación optimizada en `dist/`.

El navegador no se conecta directamente a MySQL. Todas las operaciones persistentes pasan por la API.

## 5. Estructura del proyecto

```text
RENOVA-NodeJS-COMPLETO/
├── assets/
│   └── images/                 # Logo e ilustraciones locales de prendas
├── client/                     # Aplicación React (Vite)
│   ├── index.html
│   └── src/
│       ├── components/           # Navbar y tarjeta de producto
│       ├── services/             # Cliente HTTP de la API
│       ├── App.jsx
│       └── main.jsx
├── dist/                        # Compilación generada por npm run build
├── vite.config.js
├── css/                        # Estilos globales, componentes y módulos
├── database/
│   └── schema.sql              # Tablas, relaciones, índices y restricciones
├── docs/                       # Evidencias, guías y artefactos originales
├── js/
│   ├── modulos/                 # Catálogo, cliente, administrador, caja y proveedor
│   ├── api.js                   # Cliente HTTP
│   ├── app.js                   # Componentes compartidos
│   └── auth.js                  # Sesión y navegación por roles
├── pages/                       # Login y módulos por rol
├── postman/                     # Colección de pruebas API
├── scripts/                     # Inicialización y datos de demostración
├── src/
│   ├── config/                  # Pool de conexión MySQL
│   ├── middleware/              # Autenticación, roles y errores
│   ├── models/                  # Acceso a datos
│   ├── routes/                  # Endpoints REST
│   ├── app.js
│   └── server.js
├── tests/                       # Pruebas unitarias
├── .env.example
├── .gitignore
└── package.json
```

## 6. Roles y permisos

| Rol | Acceso principal |
|---|---|
| Cliente | Catálogo, carrito, compras, facturas y solicitudes de devolución |
| Empleado | Punto de venta, consulta de catálogo y ventas |
| Proveedor | Registro y administración de sus prendas y entradas de inventario |
| Administrador | Usuarios, indicadores, ventas, productos y devoluciones |

El registro público crea solamente cuentas de cliente. Los demás roles se crean desde el módulo administrativo.

## 7. API REST

Las respuestas utilizan JSON con la estructura `{ success, message?, data? }`. Las rutas protegidas reciben `Authorization: Bearer <token>`.

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/api/health` | Público | Estado de la API |
| POST | `/api/auth/register` | Público | Registrar cliente |
| POST | `/api/auth/login` | Público | Iniciar sesión |
| GET | `/api/auth/me` | Token | Consultar usuario autenticado |
| GET | `/api/productos` | Público | Consultar catálogo y filtrar |
| GET | `/api/productos/:id` | Público | Consultar producto |
| POST | `/api/productos` | Administrador/proveedor | Crear producto |
| PUT | `/api/productos/:id` | Administrador/proveedor propietario | Actualizar producto |
| DELETE | `/api/productos/:id` | Administrador/proveedor propietario | Retirar producto |
| POST | `/api/productos/:id/entradas` | Administrador/proveedor propietario | Registrar entrada de inventario |
| GET | `/api/usuarios` | Administrador | Consultar usuarios |
| POST | `/api/usuarios` | Administrador | Crear usuario |
| PUT | `/api/usuarios/:id` | Administrador | Actualizar usuario |
| DELETE | `/api/usuarios/:id` | Administrador | Desactivar usuario |
| GET | `/api/clientes` | Administrador/empleado | Buscar clientes para caja |
| POST | `/api/ventas` | Cliente/empleado/administrador | Registrar venta |
| GET | `/api/ventas` | Empleado/administrador | Consultar ventas |
| GET | `/api/ventas/:id` | Dueño de factura/empleado/administrador | Consultar detalle de factura |
| GET | `/api/ventas/mis-compras` | Cliente | Consultar historial propio |
| POST | `/api/ventas/:id/devoluciones` | Cliente dueño de factura | Solicitar devolución |
| GET | `/api/ventas/devoluciones` | Administrador | Consultar solicitudes |
| PUT | `/api/ventas/devoluciones/:id` | Administrador | Aprobar o rechazar solicitud |
| GET | `/api/ventas/reportes/resumen` | Administrador | Indicadores generales |

### Ejemplo de registro de venta

```json
{
  "metodoPago": "efectivo",
  "canal": "caja",
  "clienteId": 4,
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "talla": "M"
    }
  ]
}
```

Para compras desde la cuenta del cliente, `clienteId` no es necesario: la API utiliza el usuario autenticado. En caja, el vendedor debe seleccionar el cliente.

## 8. Base de datos

El esquema `database/schema.sql` crea la base de datos `renova_db` y las tablas:

- `usuarios`
- `proveedores`
- `productos`
- `facturas_venta`
- `detalle_venta`
- `movimientos_inventario`
- `solicitudes_devolucion`

`detalle_venta` representa la relación entre facturas y productos. Las ventas bloquean las filas de productos y registran factura, detalle y descuento de stock dentro de una transacción SQL. Las devoluciones aprobadas también actualizan el stock transaccionalmente.

## 9. Pruebas

Pruebas unitarias:

```bash
npm test
```

Verificación de sintaxis:

```bash
find src js scripts tests -name "*.js" -print0 | xargs -0 -n1 node --check
```

Pruebas manuales de API: importa `postman/Renova-API.postman_collection.json` en Postman y sigue `docs/GUIA_PRUEBAS.md`.

Las pruebas de integración requieren que MySQL esté activo, el esquema inicializado y `.env` configurado.

## 10. Seguridad y buenas prácticas

- Contraseñas almacenadas mediante hash bcrypt.
- JWT con expiración y autorización por roles.
- Consultas SQL parametrizadas.
- Validación de datos recibidos.
- Helmet, CORS y límite de solicitudes de inicio de sesión.
- Variables sensibles en `.env`, excluido de Git.
- Desactivación lógica de usuarios y productos para preservar el historial.
- Transacciones para registrar ventas, entradas de stock y devoluciones.


La guía de Java describe JDBC, Servlets y JSP. Por decisión tecnológica del aprendiz, Renova se implementa con JavaScript y Node.js: `mysql2` es el controlador de conexión SQL, Express procesa solicitudes HTTP y las páginas HTML se comunican con la API mediante `fetch`. No se afirma que Express sea un Servlet ni que HTML sea JSP.

## 11. Alcance y limitaciones declaradas

- Los métodos de pago se registran, pero no existe conexión con una pasarela bancaria real.
- Las facturas son comprobantes internos del sistema; no son facturas electrónicas validadas por la DIAN.
- La devolución se solicita sobre una factura completa; no se implementa devolución parcial por producto.
- La aprobación restablece inventario, pero no ejecuta reembolsos monetarios.
- Las tallas se guardan como lista de texto por producto; el stock no se separa por talla.
- El sistema no incluye todavía un servicio externo de copias de seguridad automáticas ni una prueba de carga que certifique 10 usuarios concurrentes o 99,5 % de disponibilidad.


## 12. Integración de React

La página pública de Renova se implementó con React 18 y Vite. Los componentes principales son `Navbar` y `ProductCard`; `App.jsx` administra el catálogo, búsqueda, filtros, carrito y confirmación de compra mediante `useState`, `useEffect`, `useMemo` y `useRef`. El servicio `client/src/services/api.js` centraliza el consumo de la API REST.

Los módulos de cliente, administrador, proveedor, caja y login se mantienen para evitar alterar las funcionalidades previas del proyecto. Todos continúan conectados a la misma API Express y base de datos MySQL.
