# Renova — Sistema de gestión para tienda de ropa

Implementación del proyecto académico Renova con **HTML, CSS, JavaScript, Node.js, Express y MySQL**. Mantiene el frontend entregado y reemplaza el almacenamiento local de usuarios, productos y ventas por una API REST y una base de datos centralizada.

## 1. Requisitos

- Node.js 20 o superior y npm.
- MySQL 8.0 o superior.
- Git.
- Navegador web.

## 2. Instalación

La carpeta `assets/images/` incluye ilustraciones locales de prendas y el banner principal. El catálogo usa estas imágenes como alternativa cuando un producto antiguo de la base de datos no tiene una imagen asignada. No requiere descargar imágenes de terceros.


```bash
npm install
cp .env.example .env
```

Edita `.env` y configura los datos de conexión MySQL, `JWT_SECRET` y la contraseña inicial del administrador.

Crea la base de datos y sus tablas:

```bash
npm run db:init
npm run db:seed
```

Inicia el servidor:

```bash
npm run dev
```

Abre `http://localhost:3000`.

> El frontend y la API se sirven desde el mismo servidor Express. No abras `index.html` directamente con `file://`.

## 3. Cuenta inicial de administrador

La semilla usa las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` de `.env`. Valores predeterminados para desarrollo local:

- Correo: `admin@renova.local`
- Contraseña: `AdminRenova2026!`

Cámbialos antes de cualquier despliegue. El script no sobrescribe una cuenta existente.

## 4. Arquitectura

El sistema mantiene la arquitectura de tres capas documentada:

1. **Presentación:** páginas HTML, estilos CSS y JavaScript del navegador.
2. **Lógica de negocio:** API REST con Node.js y Express, controladores/rutas, validaciones y autorización.
3. **Acceso a datos:** modelos con consultas parametrizadas mediante `mysql2` y motor MySQL.

El navegador no se conecta directamente a MySQL: toda operación pasa por la API.

## 5. Roles

- `administrador`: administra usuarios, productos y consulta ventas.
- `empleado`: registra ventas desde el punto de venta y consulta productos.
- `cliente`: consulta catálogo y registra compras.
- `proveedor`: registra y administra sus productos.

El registro público crea únicamente cuentas de cliente. Los demás roles se crean desde la administración.

## 6. API REST

Todas las respuestas usan JSON con la estructura `{ success, message?, data? }`.

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/api/health` | Público | Estado del servicio |
| POST | `/api/auth/register` | Público | Registro de cliente |
| POST | `/api/auth/login` | Público | Inicio de sesión |
| GET | `/api/auth/me` | Token | Usuario autenticado |
| GET | `/api/productos` | Público | Consultar catálogo |
| GET | `/api/productos/:id` | Público | Consultar producto |
| POST | `/api/productos` | Admin/proveedor | Crear producto |
| PUT | `/api/productos/:id` | Admin/proveedor propietario | Actualizar producto |
| DELETE | `/api/productos/:id` | Admin/proveedor propietario | Retirar producto |
| GET | `/api/usuarios` | Administrador | Consultar usuarios |
| POST | `/api/usuarios` | Administrador | Crear usuario |
| PUT | `/api/usuarios/:id` | Administrador | Actualizar usuario |
| DELETE | `/api/usuarios/:id` | Administrador | Eliminar usuario |
| POST | `/api/ventas` | Cliente/empleado/admin | Registrar venta |
| GET | `/api/ventas` | Empleado/admin | Consultar ventas |

Las rutas protegidas reciben `Authorization: Bearer <token>`. Para registrar una venta, enviar `items: [{ "productId": 1, "quantity": 2 }]` y `metodoPago` con `efectivo`, `tarjeta` o `transferencia`. El stock y la factura se guardan dentro de una transacción SQL.

## 7. Pruebas

- Importa `postman/Renova-API.postman_collection.json` en Postman.
- Ejecuta primero Login administrador. La colección guarda el token en una variable.
- Prueba consulta de catálogo, CRUD de usuarios/productos y registro de ventas.
- Ejecuta `npm test` para las pruebas unitarias disponibles.

## 8. Seguridad y buenas prácticas

- Contraseñas almacenadas con hash bcrypt.
- Tokens JWT con expiración.
- Autorización por roles.
- Consultas SQL parametrizadas.
- Transacción de base de datos para venta y descuento de stock.
- Validación de entradas, Helmet y límite de intentos de inicio de sesión.
- Variables sensibles en `.env`, excluido de Git.

## 9. Relación con las evidencias SENA

- **GA7-220501096-AA2-EV01:** conexión a base de datos, estructura por capas, operaciones CRUD y control de versiones.
- **GA7-220501096-AA2-EV02:** formularios HTML conectados a endpoints web, solicitudes GET/POST y respuestas dinámicas.

La guía original menciona JDBC, Servlets y JSP porque está redactada para Java. Esta implementación conserva los objetivos funcionales y los realiza con JavaScript/Node.js/Express, según la decisión tecnológica del aprendiz. Express no es un Servlet y las páginas HTML no son JSP; se documenta la equivalencia funcional sin afirmar que se utilizaron esas tecnologías Java.

## 10. Estructura principal

```text
Renova-NodeJS/
├── css/                    # estilos originales del frontend
├── js/                     # interfaz y consumo de API
├── pages/                  # login y paneles por rol
├── src/
│   ├── config/              # conexión MySQL
│   ├── middleware/          # autenticación, roles y errores
│   ├── models/              # acceso a datos
│   ├── routes/              # endpoints REST
│   ├── app.js
│   └── server.js
├── database/schema.sql
├── postman/
├── scripts/
├── tests/
├── .env.example
└── package.json
```

## 11. Documentación de entrega

- `docs/REVISION_ARTEFACTOS.md`: revisión de diagramas, documentos y prototipos.
- `docs/REFERENCIA_COMPONENTES_FORMATIVOS.md`: relación con los tres componentes formativos.
- `docs/EVIDENCIA_GA7-220501096-AA2-EV01.md`: descripción de la evidencia EV01.
- `docs/EVIDENCIA_GA7-220501096-AA2-EV02.md`: descripción de la evidencia EV02.
- `docs/GUIA_PRUEBAS.md` y `docs/ESTADO_VERIFICACION.md`: pasos y estado real de las pruebas.
- `docs/GUIA_GIT_GITHUB.md`: publicación del repositorio en GitHub.
