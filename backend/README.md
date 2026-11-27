# FinanZ Backend

API REST con Spring Boot 3, Java 21, Spring Data JPA, Spring Security y JWT.

## Requisitos

- Java 21+
- Maven 3.9+
- PostgreSQL 15+ (o MySQL 8+, configurando URL y driver)

## Ejecutar

Desde `backend/`:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/finanz"
$env:DB_USERNAME="finanz"
$env:DB_PASSWORD="finanz"
$env:JWT_SECRET="replace-with-a-random-secret-of-at-least-32-characters"
mvn spring-boot:run
```

La configuración acepta `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DRIVER`, `DDL_AUTO`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `CORS_ALLOWED_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_USER_ENABLED`, `DEMO_USER_EMAIL` y `DEMO_USER_PASSWORD`. Para MySQL, usar por ejemplo `jdbc:mysql://localhost:3306/finanz` y `com.mysql.cj.jdbc.Driver`.

`DDL_AUTO` usa `update` por conveniencia en desarrollo. En producción, usar migraciones gestionadas y `validate`; no exponer credenciales predeterminadas ni el secreto JWT de desarrollo.

## Endpoints

Las solicitudes protegidas envían `Authorization: Bearer <token>`. Los montos se serializan como valores decimales JSON.

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| POST | `/api/auth/logout` | Autenticado |
| GET, PUT | `/api/profile` | Propietario |
| GET, POST | `/api/transactions` | Propietario; filtra con `from`, `to`, `type`, `categoryId` |
| PUT, DELETE | `/api/transactions/{id}` | Propietario |
| GET, POST | `/api/categories` | Categorías base y propias; crear categoría propia |
| PUT, DELETE | `/api/categories/{id}` | Propietario, solo categorías propias |
| GET, POST | `/api/budgets` | Propietario; filtra con `year` y `month` |
| PUT, DELETE | `/api/budgets/{id}` | Propietario |
| GET | `/api/alerts?year=2026&month=1` | Propietario |
| GET, POST | `/api/goals` | Propietario |
| PUT, DELETE | `/api/goals/{id}` | Propietario |
| GET, POST | `/api/goals/{id}/contributions` | Propietario de la meta |
| GET | `/api/statistics?from=2026-01-01&to=2026-01-31` | Propietario |
| GET | `/api/admin/metrics` | Administrador; solo conteos agregados |
| GET, POST | `/api/admin/categories` | Administrador |
| PUT, DELETE | `/api/admin/categories/{id}` | Administrador |

Los errores siguen el formato `{ timestamp, status, error, message, path, validationErrors }`. Las respuestas de movimientos, presupuestos, metas y estadísticas siempre se limitan al usuario autenticado; los recursos ajenos se responden como `404`.

## Autenticación

- `POST /api/auth/register` registra una cuenta de usuario.
- `POST /api/auth/login` devuelve un JWT.
- Enviar `Authorization: Bearer <token>` para endpoints privados.
- `POST /api/auth/logout` responde `204`; al ser JWT stateless, el cliente debe descartar el token.
- Si se definen ambas variables `ADMIN_EMAIL` y `ADMIN_PASSWORD`, se crea una cuenta administradora inicial con contraseña hasheada.
- `GET /api/health` devuelve `{"status":"UP"}` y no requiere autenticación.
- El usuario demo solo se siembra cuando `DEMO_USER_ENABLED=true`; la cuenta se crea como `USER`, se almacena con contraseña hasheada y no se sobrescribe si ya existe. Las credenciales Compose son ficticias y solo para desarrollo local.

## API

La API se publica bajo `/api`; endpoints y ejemplos están descritos por sus DTOs y respuestas JSON consistentes. El usuario autenticado se resuelve siempre desde el token, nunca desde un ID enviado por el cliente.
