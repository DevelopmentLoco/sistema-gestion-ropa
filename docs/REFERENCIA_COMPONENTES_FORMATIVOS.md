# Relación con los componentes formativos adjuntos

## 228118_CF21_DU — Construcción API

El documento presenta Visual Studio Code como entorno de desarrollo y Node.js/npm para configurar el proyecto. Explica la construcción de una API REST con Node.js, Express y MongoDB, las buenas prácticas y las pruebas de solicitudes y respuestas con Postman (apartados 1 a 3, páginas 4–13).

Renova utiliza Node.js, Express, API REST, Postman y buenas prácticas de codificación. Se seleccionó MySQL en lugar de MongoDB porque los artefactos del proyecto describen un modelo relacional con usuarios, proveedores, productos, facturas y detalles de venta.

## 228118_CF20_DU — Desarrollo de aplicaciones web con Java

El componente formativo explica JDBC para conectar aplicaciones Java con bases relacionales (páginas 7–13), Servlets y JSP (páginas 14–31), formularios HTML y métodos HTTP (páginas 23–24), sesiones HTTP y MVC.

Por decisión tecnológica del aprendiz, Renova se implementa con JavaScript:
- `mysql2` proporciona conectividad con MySQL desde Node.js; no es JDBC.
- Express procesa las solicitudes HTTP; sus rutas no son Servlets.
- Las páginas HTML y el JavaScript del navegador presentan información dinámica; no son páginas JSP.
- JWT mantiene la autenticación entre solicitudes.

## PHP.pdf — Servicios web con PHP

El documento desarrolla métodos y funciones, clases y objetos, integración de aplicaciones, REST, JSON, creación de servicios y conexiones SQL. En el apartado REST (página 23) describe los métodos GET, POST, PUT y DELETE; en las páginas 24–27 presenta JSON como formato de intercambio de información.

Renova utiliza rutas Express y JSON para implementar consultas, creación, actualización y eliminación lógica de recursos.

## Convenciones aplicadas

- Variables y funciones en `camelCase`.
- Clases y modelos con nombres descriptivos.
- Archivos de rutas y módulos con nombres en `kebab-case` cuando corresponde.
- Separación por capas y responsabilidades.
- Consultas parametrizadas.
- Validación de entradas y manejo centralizado de errores.
- Credenciales y claves fuera del repositorio mediante `.env`.
