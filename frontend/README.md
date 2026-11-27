# FinanZ Frontend

React 19, React Router, Axios y Vite 8. Para desarrollo local, ejecutar `npm ci` y `npm run dev`. La variable `VITE_API_BASE_URL` define la base de API; el valor `/api` permite usar el proxy local de Nginx en la imagen de producción.

Para verificar la interfaz: `npm test` ejecuta Vitest y Testing Library en jsdom; `npm run lint` ejecuta ESLint y `npm run build` compila los assets de producción.

La imagen multi-stage usa Node 24 para compilar y Nginx para servir los assets. Nginx conserva rutas SPA con `try_files` y reenvía `/api/*` al servicio Compose `backend:8080`; el navegador no necesita resolver nombres de contenedor ni activar CORS.
