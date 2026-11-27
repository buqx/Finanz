# FinanZ

FinanZ es una aplicación web de finanzas personales para estudiantes y jóvenes. El proyecto separa una API REST en Spring Boot, un cliente SPA en React (con React Router y Axios) y una base de datos PostgreSQL, todo orquestado con Docker Compose.

Permite registrarse, iniciar y cerrar sesión, editar perfil y preferencias (moneda predeterminada `COP` sin decimales en visualización, con soporte opcional para `USD` y `EUR`, y vista compacta), registrar/editar/filtrar/eliminar ingresos y gastos, gestionar categorías base y personales, definir presupuestos mensuales globales o por categoría con alertas configurables, crear metas de ahorro con aportes y notas, consultar estadísticas por rango de fechas y acceder a un panel administrativo de métricas agregadas.

---

## Arquitectura y stack

```text
Navegador (http://localhost:5173)
  -> React 19 + React Router + Axios + Vite (servido por Nginx)
  -> /api/* (proxy interno de Nginx en red Docker)
  -> Spring Boot 3.4 / Java 21 (puerto interno 8080)
  -> Spring Data JPA / Hibernate
  -> PostgreSQL 16 (volumen persistente finanz-postgres)
```

- **Backend:** Java 21, Spring Boot 3.4.3, Spring Web, Spring Security (JWT stateless), Spring Data JPA, Jakarta Validation, BCrypt, JJWT `0.12.6` y `BigDecimal` (`DECIMAL(19,2)`).
- **Frontend:** React 19, `react-router-dom`, `axios`, Vite 8, Node 24 para build y Nginx `1.27-alpine` para servir producción.
- **Persistencia y orquestación:** PostgreSQL `16-alpine` y Docker Compose con healthchecks y volumen nombrado.

Más detalle técnico, justificación funcional y guía de sustentación en [DOCUMENTACION_GENERAL.md](DOCUMENTACION_GENERAL.md), [docs/arquitectura.md](docs/arquitectura.md) y [docs/modelo-er.md](docs/modelo-er.md).

---

## Requisitos previos

- **Docker Desktop** con Docker Compose v2 y el engine iniciado.
- Puertos disponibles en el host (o ajustados en `.env`):
  - `5173` (frontend Nginx)
  - `8080` (API Spring Boot)
  - `5432` (PostgreSQL)
- Conexión a Internet durante el primer `--build` para descargar imágenes base y dependencias Maven/npm.

> No necesitas instalar Java, Maven, Node ni PostgreSQL en tu máquina para ejecutar la aplicación con Docker.

---

## Cómo ejecutar el proyecto con Docker

### 1. Configurar variables de entorno
Desde la raíz del repositorio, crea tu archivo `.env` a partir de la plantilla:

```powershell
Copy-Item .env.example .env
```

*(En Linux/macOS/Git Bash: `cp .env.example .env`)*

Si tienes los puertos `8080` o `5432` ocupados en tu equipo, puedes cambiar `SERVER_PORT` o `POSTGRES_PORT` en `.env` (el proxy interno entre `frontend` y `backend` dentro de Docker seguirá funcionando sin cambios).

### 2. Construir y levantar los servicios
```powershell
docker compose up --build -d
```

Si prefieres ver los logs en primer plano:
```powershell
docker compose up --build
```

### 3. Verificar que todo esté saludable
```powershell
docker compose ps
```
Los tres servicios (`finanz-db-1`, `finanz-backend-1`, `finanz-frontend-1`) deben aparecer como `Up` / `healthy`.

### 4. Accesos en el navegador y API
- **Aplicación web:** http://localhost:5173
- **API vía proxy Nginx (mismo origen):** http://localhost:5173/api/health
- **API directa (según `SERVER_PORT` en `.env`, por defecto `8080`):** http://localhost:8080/api/health
- **PostgreSQL:** `localhost:5432` (o `POSTGRES_PORT` configurado en `.env`)

### Comandos útiles de Docker
```powershell
# Ver logs en vivo
docker compose logs -f backend frontend db

# Detener contenedores conservando los datos de PostgreSQL
docker compose down

# Detener y eliminar volumen de base de datos (reinicio limpio desde cero)
docker compose down -v
docker compose up --build -d
```

---

## Rutas del Frontend

- `/login` y `/register`: acceso con credenciales o creación de cuenta nueva.
- `/`: resumen general (KPIs del mes, actividad reciente, presupuestos con alertas y metas).
- `/movimientos`: crear, editar, eliminar y filtrar movimientos por fechas, tipo y categoría.
- `/presupuestos`: definir presupuestos globales o por categoría de gasto, consultar por mes/año y ver alertas.
- `/metas`: crear, editar y eliminar metas, registrar aportes con nota y ver historial.
- `/estadisticas`: balance, ingresos, gastos, tasa de ahorro y distribución por categoría en rango de fechas.
- `/categorias`: crear, editar y eliminar categorías personales (y visualizar las categorías base).
- `/perfil`: editar nombre, correo, moneda (`COP`, `USD`, `EUR`) y activar/desactivar vista compacta.
- `/admin`: panel exclusivo para rol `ADMIN` con conteos agregados y CRUD de categorías base.

---

## Cuentas demo y administrador

Al arrancar, el backend siembra automáticamente 7 categorías base (*Alimentación, Transporte, Estudio, Ocio, Otros* en `GASTO`; *Salario, Otros ingresos* en `INGRESO`).

Con `DEMO_USER_ENABLED=true` (activo en `.env.example` y `docker-compose.yml`), crea el usuario estándar de demostración:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Usuario estándar (`USER`) | `demo@finanz.local` | `FinanzDemo2026!` |

Para habilitar una cuenta administradora local (necesaria solo si quieres probar `/admin` o `/api/admin/**`), agrega estas variables en tu `.env` antes de levantar los contenedores:

```dotenv
ADMIN_EMAIL=admin@finanz.local
ADMIN_PASSWORD=FinanzAdmin2026!
```

> Estas credenciales son ficticias para desarrollo y demostración local; no las uses en entornos públicos de producción.

---

## Pruebas y verificación

### Backend (JUnit 5 + Mockito + MockMvc + H2)
Durante `docker compose up --build`, el `backend/Dockerfile` ejecuta automáticamente `mvn -B package` incluyendo toda la suite de pruebas. Para correrlas localmente (requiere JDK 21 y Maven 3.9+):

```powershell
Set-Location backend
mvn test
```

### Frontend (Vitest + Testing Library + ESLint + Vite Build)
```powershell
Set-Location frontend
npm ci
npm test
npm run lint
npm run build
```

### Colección de pruebas API
Las peticiones HTTP de prueba están en [postman/api-tests.http](postman/api-tests.http) (ejecutables con la extensión REST Client de VS Code).

---

## Variables de entorno

Consulta [.env.example](.env.example). Variables disponibles:
- Base de datos: `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`, `DDL_AUTO`.
- Backend y seguridad: `SERVER_PORT`, `JWT_SECRET` (mínimo 32 caracteres), `JWT_EXPIRATION_MS`, `CORS_ALLOWED_ORIGIN`.
- Frontend: `FRONTEND_PORT`, `VITE_API_BASE_URL`.
- Seeder local: `DEMO_USER_ENABLED`, `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

---

## Documentación del proyecto

- [Documentación general, justificación y guía de sustentación](DOCUMENTACION_GENERAL.md)
- [Arquitectura técnica](docs/arquitectura.md)
- [Modelo entidad-relación](docs/modelo-er.md)
- [Backend y catálogo de endpoints](backend/README.md)
- [Frontend](frontend/README.md)
- [Colección de pruebas HTTP](postman/api-tests.http)
