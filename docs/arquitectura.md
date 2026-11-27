# Arquitectura de FinanZ

## Vista de despliegue

```mermaid
flowchart LR
    Browser[ Navegador ] -->|HTTP :5173| Nginx[Nginx: assets React y proxy /api]
    Nginx -->|/api/* en red interna| API[Spring Boot:8080]
    API -->|JDBC| DB[(PostgreSQL:5432)]
```

`docker-compose.yml` levanta `db`, `backend` y `frontend` en una red bridge privada. La base persiste en el volumen `finanz-postgres`. Compose espera el healthcheck de PostgreSQL antes de iniciar backend y el healthcheck HTTP del backend antes de iniciar frontend. Los puertos configurables son solo publicaciones al host; dentro de Docker, API y base conservan `backend:8080` y `db:5432`.

El frontend usa URL relativa `/api`. Nginx conserva el prefijo y lo proxy-pasa a `http://backend:8080`; para rutas del cliente aplica `try_files $uri $uri/ /index.html`, habilitando fallback SPA. No se debe configurar el navegador con el hostname `backend`, que solo existe en la red Docker.

## Backend por capas

El código Java vive bajo `backend/src/main/java/com/finanz/`:

- `controller`: endpoints HTTP, códigos de estado, parámetros y `@Valid`; no contiene reglas de persistencia.
- `service`: reglas de negocio, resolución de identidad autenticada, aislamiento por propietario y cálculos monetarios.
- `repository`: interfaces Spring Data JPA; consultas de recursos privados filtran por ID de propietario.
- `entity`: modelo JPA (`User`, `Category`, `Transaction`, `Budget`, `SavingGoal`, `GoalContribution`) y enums.
- `dto`: contratos de request/response; evita exponer entidades JPA en la API.
- `config`: configuración de seguridad, CORS, JWT y seeder de categorías/cuentas iniciales.
- `exception`: errores de dominio y `@RestControllerAdvice` con el formato común `{ timestamp, status, error, message, path, validationErrors }`.

La aplicación usa Spring Boot 3.4, Java 21, Spring MVC, Spring Security, Jakarta Validation, Spring Data JPA/Hibernate, JJWT y PostgreSQL. `spring.jpa.hibernate.ddl-auto` se controla mediante `DDL_AUTO` (por defecto `update` para desarrollo). En producción se recomienda migración versionada y `validate`.

## Frontend

`frontend/src/main.jsx` monta React y `App.jsx` define las rutas mediante `react-router-dom` (`/login`, `/register`, `/`, `/movimientos`, `/presupuestos`, `/metas`, `/estadisticas`, `/categorias`, `/perfil` y `/admin` para cuentas con rol `ADMIN`). El consumo de la API REST se centraliza en `frontend/src/api/client.js` con una instancia de `axios` e interceptores para adjuntar el JWT y normalizar errores. El cliente incluye sesión demo, registro, edición y filtrado de movimientos, presupuestos globales y por categoría con alertas, metas de ahorro con historial y notas de aporte, estadísticas por rango de fechas, edición de perfil (moneda predeterminada `COP` sin decimales y vista compacta) y panel administrativo. Vite compila los assets en una etapa Node; la imagen final Nginx sirve esos assets.

## Autenticación y autorización

1. `POST /api/auth/register` valida datos, guarda hash BCrypt y entrega JWT; el registro siempre crea rol `USER`.
2. `POST /api/auth/login` verifica contraseña BCrypt y emite JWT firmado. El subject contiene el ID estable del usuario y el claim `role` contiene `USER` o `ADMIN`.
3. `JwtAuthenticationFilter` valida el token y pone principal/rol en el `SecurityContext`. Las rutas de dominio requieren autenticación; `/api/auth/**` y `/api/health` son públicas; `/api/admin/**` exige `ROLE_ADMIN`.
4. `CurrentUserService` deriva el usuario desde el principal JWT. Los clientes no pueden escoger un `userId` para leer o mutar movimientos, presupuestos, metas o aportes.
5. Recursos de propietario se consultan con ID más ID de usuario. Para un recurso ajeno o inexistente, la API responde `404`, evitando revelar existencia. Un usuario sin rol suficiente recibe `403`.
6. Logout es stateless (`204`): el cliente elimina su token; no hay lista de revocación en servidor. La interfaz demo conserva el token en `localStorage`.

El administrador administra categorías base y obtiene conteos agregados (`users`, `transactions`, `budgets`, `savingGoals`, `defaultCategories`). El endpoint administrativo no devuelve importes ni detalle financiero individual. No se crea admin por defecto; se habilita mediante `ADMIN_EMAIL` y `ADMIN_PASSWORD` en el seeder.

## Reglas y decisiones técnicas

- Montos se representan con `BigDecimal`, se persisten como `DECIMAL(19,2)` y deben ser mayores que cero. No usar `float` ni `double` para dinero.
- El enum de movimiento acepta únicamente `INGRESO` y `GASTO`; el balance es `ingresos - gastos`.
- Consumo del presupuesto se calcula por usuario, periodo y categoría opcional. Se activa alerta cuando el porcentaje consumido alcanza el umbral configurado; el gasto superior al límite se representa como porcentaje mayor a 100.
- El avance de meta es aportes acumulados / objetivo * 100, redondeado a dos decimales y limitado a `100.00`. El saldo restante nunca baja de cero.
- Las categorías base se inicializan idempotentemente. El usuario demo es opt-in configurable y está activado en Compose para desarrollo; contraseñas se hashean con BCrypt.
- CORS se configura por `CORS_ALLOWED_ORIGIN`. En producción, usar origen explícito, secreto JWT aleatorio de al menos 32 bytes, credenciales seguras y migraciones de esquema.

## Validación

Backend: `cd backend` y `mvn test` (Java 21 y Maven 3.9+). Frontend: `cd frontend`, `npm ci`, `npm run lint`, `npm run build`. El test de integración usa H2 en memoria; no requiere servicios Docker.
