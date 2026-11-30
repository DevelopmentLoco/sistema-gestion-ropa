# Integración del frontend con React

## Alcance

La integración incorpora React 18 y Vite a la página pública de Renova. El backend Node.js/Express, la base de datos MySQL, los endpoints y los módulos heredados de cliente, administrador, proveedor, caja e inicio de sesión se conservan.

## Componentes implementados

- `client/src/main.jsx`: punto de entrada y montaje de React.
- `client/src/App.jsx`: estado de catálogo, filtros, búsqueda, carrito y confirmación de compra.
- `client/src/components/Navbar.jsx`: navegación, acceso de usuario y apertura del carrito.
- `client/src/components/ProductCard.jsx`: representación de cada producto y selección de talla.
- `client/src/services/api.js`: comunicación HTTP con la API REST.
- `vite.config.js`: servidor de desarrollo, proxy de API y compilación.

## Conceptos React utilizados

- Componentes funcionales y JSX.
- Props para compartir datos y funciones entre componentes.
- `useState` para el estado de la interfaz.
- `useEffect` para consultar el catálogo cuando cambian los filtros.
- `useMemo` para calcular cantidades y total del carrito.
- `useRef` para controlar el diálogo de compra.
- Renderizado de listas con `map` y claves estables.

## Ejecución

1. Instalar dependencias: `npm install`.
2. Configurar `.env` a partir de `.env.example`.
3. Inicializar MySQL y los datos: `npm run db:init` y `npm run db:seed`.
4. Iniciar desarrollo: `npm run dev`.
5. Abrir el frontend en `http://localhost:5173`; la API se ejecuta en `http://localhost:3000`.
6. Para la entrega de producción, ejecutar `npm run build` y después `npm start`. Abrir `http://localhost:3000`.

La variable `CLIENT_URL` de `.env` debe permitir `http://localhost:5173` durante el desarrollo si el navegador consume directamente la API desde Vite.

## Conservación de funcionalidades

Los módulos por rol siguen utilizando los scripts existentes en `js/` y las páginas en `pages/`. React reemplaza únicamente la presentación pública del catálogo principal; no se reescribieron las reglas de negocio ni las rutas de la API.
