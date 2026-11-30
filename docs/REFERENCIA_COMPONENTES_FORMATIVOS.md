# Relación con los componentes formativos adjuntos

## 228118_CF21_DU — Construcción API

El documento presenta Visual Studio Code como IDE y Node.js con npm para configurar el entorno. Su introducción describe una API REST con Node.js, Express y MongoDB y recomienda realizar pruebas de solicitudes/respuestas con Postman (páginas 3–13). La implementación Renova conserva Node.js, Express, API REST, buenas prácticas y Postman, pero utiliza MySQL por coherencia con el modelo relacional y el diagrama de despliegue propios del proyecto.

## 228118_CF20_DU — Desarrollo de aplicaciones web con Java

El componente explica JDBC para conectividad con bases relacionales (páginas 7–13), Servlets y JSP (páginas 14–31), formularios HTML que envían datos por GET/POST y son procesados por el servidor (páginas 23–24), sesiones HTTP (páginas 25–27) y MVC. La evidencia está redactada para Java. A desición mia del aprendiz, el desarrollo se realiza en JavaScript: `mysql2` establece la conexión MySQL, Express procesa peticiones HTTP y la autenticación usa JWT. Estas herramientas no son JDBC, Servlets ni JSP, pero cumplen las funciones técnicas equivalentes que requiere el módulo web.

## PHP.pdf — Servicios web con PHP

El material explica REST como arquitectura cliente-servidor con recursos identificados por URL; describe GET para consultar, POST para crear, PUT para actualizar y DELETE para eliminar (página 23). También presenta JSON como formato ligero de intercambio de datos (páginas 24–27) y DDL/DML/DCL en el apartado de SQL (páginas 33–34). La API Renova aplica estos conceptos mediante rutas Express, JSON y sentencias SQL.

## Convenciones de codificación aplicadas

- Variables y funciones en `camelCase`.
- Clases/objetos de dominio y modelos con nombres descriptivos.
- Archivos y rutas en `kebab-case` cuando corresponde.
- Separación de responsabilidades por carpetas.
- Validación de entradas, respuestas JSON consistentes y control centralizado de errores.
- Consultas parametrizadas y variables de entorno para credenciales.
