# FinanZ

FinanZ es una aplicación web de finanzas personales para estudiantes y jóvenes. El proyecto separa una API REST Spring Boot, un cliente React y una base de datos PostgreSQL. El alcance actual del frontend incluye la pantalla de acceso, sesión demo y comprobación de conectividad; los flujos financieros están expuestos por la API para su integración.

## Arquitectura y stack

```text
Navegador
	-> React 19 + Vite (assets servidos por Nginx, puerto 5173)
	-> /api/* proxy interno de Nginx
	-> Spring Boot 3 / Java 21 (puerto 8080 dentro de Docker)
	-> Spring Data JPA / Hibernate
	-> PostgreSQL 16 (volumen persistente)
```

Compose conecta los servicios en una red bridge privada. El navegador usa `/api` en el mismo origen; el hostname interno `backend` solo lo resuelve Nginx dentro de Docker. El backend usa JWT stateless, BCrypt para contraseñas y `BigDecimal` para valores monetarios. Más detalle: [docs/arquitectura.md](docs/arquitectura.md) y [docs/modelo-er.md](docs/modelo-er.md).

Tecnologías principales:

- Backend: Java 21, Spring Boot 3.4, Spring Web, Spring Security, Spring Data JPA, Jakarta Validation y JJWT.
- Frontend: React 19, Vite 8, Node 24 para build y Nginx Alpine para servir producción.
- Persistencia: PostgreSQL 16, Hibernate y `DECIMAL(19,2)` para montos.
- Orquestación: Docker Compose con healthchecks y volumen nombrado.

## Requisitos

- Docker Desktop con Docker Compose v2 y el engine iniciado.
- Puertos de host disponibles: `5173` (frontend), `8080` (API) y `5432` (PostgreSQL), o valores alternativos definidos en `.env`.
- Acceso a Internet durante el primer build para descargar imágenes y dependencias Maven/npm.

No se requiere instalar Java, Maven, Node ni PostgreSQL en el host para ejecutar el stack con Docker.

## Inicio rápido

Desde la raíz del repositorio, copia el archivo de ejemplo y arranca los servicios:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

En bash, la copia equivalente es `cp .env.example .env`. Ajusta primero las variables de puertos si hay colisiones. Para correr sin crear `.env`, Compose tiene valores de desarrollo; el archivo se recomienda para personalizar explícitamente el entorno local.

Accesos predeterminados con la configuración de ejemplo:

- Web: http://localhost:5173
- API: http://localhost:8080/api
- Salud: http://localhost:8080/api/health
- PostgreSQL: `localhost:5432` (solo herramienta local; contenedores usan `db:5432`)

Los puertos publicados se pueden cambiar con `FRONTEND_PORT`, `SERVER_PORT` y `POSTGRES_PORT`. El proxy frontend seguirá usando la dirección interna del servicio backend sin importar el puerto del host.

Para iniciar en segundo plano, usa `docker compose up --build -d`. Logs: `docker compose logs -f backend frontend db`. Para detener conservando datos: `docker compose down`. `docker compose down -v` elimina también el volumen de PostgreSQL y sus datos; úsalo solo para un reinicio destructivo intencional.

## Cuentas demo

El seeder crea categorías base de gasto e ingreso idempotentemente. Con los valores de `.env.example`, también crea este usuario estándar:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Usuario demo | `demo@finanz.local` | `FinanzDemo2026!` |

Las credenciales son ficticias, solo para desarrollo local. La contraseña se guarda con BCrypt. No expongas el usuario demo a Internet ni reutilices estas claves.

No se crea un administrador por defecto. Para habilitar uno localmente, configura `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env` y reinicia el backend; el seeder creará una cuenta `ADMIN` si ese correo todavía no existe. Ejemplo estrictamente local:

```dotenv
ADMIN_EMAIL=admin@finanz.local
ADMIN_PASSWORD=FinanzAdmin2026!
```

El seeder no cambia contraseñas ni roles de cuentas ya existentes. No uses las credenciales de ejemplo en producción. Para deshabilitar la cuenta estándar demo en una instalación nueva, usa `DEMO_USER_ENABLED=false`.

## Pruebas

Pruebas unitarias e integración del backend:

```powershell
Set-Location backend
mvn test
```

Requiere JDK 21 y Maven 3.9+. El test de integración usa H2 en memoria, por lo que no necesita PostgreSQL. La imagen Docker ejecuta `mvn package`, incluyendo las pruebas, antes de empaquetar el JAR. Lint y build del cliente:

```powershell
Set-Location frontend
npm ci
npm test
npm run lint
npm run build
```

La suite Vitest del frontend cubre el indicador de salud, login exitoso/rechazado, persistencia de sesión, logout y API no disponible. Surefire carga Mockito como agente estático para evitar el auto-attach dinámico en Java reciente.

La colección de requests para probar la API está en [postman/api-tests.http](postman/api-tests.http); se ejecuta con la extensión REST Client de VS Code.

## Variables de entorno

Consulta [.env.example](.env.example). Las principales son `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`, `SERVER_PORT`, `FRONTEND_PORT`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `DDL_AUTO`, `VITE_API_BASE_URL`, `DEMO_USER_ENABLED`, `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

Los valores del ejemplo son de desarrollo, no secretos productivos. Antes de desplegar en un entorno real, cambia credenciales, genera un secreto JWT aleatorio de al menos 32 bytes, limita CORS y configura migraciones de esquema con `DDL_AUTO=validate`.

## Documentación

- [Arquitectura](docs/arquitectura.md)
- [Modelo entidad-relación](docs/modelo-er.md)
- [Backend y endpoints](backend/README.md)
- [Frontend](frontend/README.md)
- [Requests de API](postman/api-tests.http)
