# Reservas multi-restaurante con Next.js 16 y Strapi 5

Aplicación de reservas hecha como ejercicio del plan de estudios de Next.js 16. Cada restaurante (tenant) tiene su propio subdominio, sus usuarios y sus reservas.

- `restaurante-a.localhost:3000` → página, login y reservas del Restaurante A
- `restaurante-b.localhost:3000` → lo mismo para el Restaurante B
- `localhost:3000` → la home de la plataforma (pública)

Este repositorio es solo el **frontend**. Necesita un **Strapi 5** con la configuración que se describe abajo.

## Ramas

| Rama | Contenido |
|---|---|
| `demo/multi-tenant` | todo: login, reservas por usuario y restaurantes por subdominio |
| `demo/login-y-reservas-por-usuario` | login y cada usuario con sus reservas, sin restaurantes |
| `main` | igual que `demo/multi-tenant`: la versión más actual |

Para la demo completa basta con `main` (o `git switch demo/multi-tenant`).

## Requisitos

- Node.js 20 o superior y [pnpm](https://pnpm.io)
- Un Strapi 5 en marcha (por defecto en `http://localhost:1337`)
- Chrome u otro navegador que resuelva `*.localhost` sin configurar nada

## Puesta en marcha

### 1. Instalar dependencias

```bash
pnpm install
```

### 2. Variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto (está en el `.gitignore`, nunca se sube):

```
NEXT_PUBLIC_STRAPI_API_URL=http://localhost:1337
STRAPI_API_TOKEN=<token de API creado en Strapi>
```

`STRAPI_API_TOKEN` es secreto: solo lo usa el servidor de Next (`lib/strapi.ts`) y nunca llega al navegador.

### 3. Configurar Strapi

**Colecciones** (Content-Type Builder). En *Reservation* y *Tenant*, desactiva *Draft & publish*.

| Colección | Campos |
|---|---|
| `Tenant` | `name` (Text, obligatorio), `slug` (UID a partir de `name`, obligatorio) |
| `Reservation` | `name` (Text, obligatorio), `persons` (Number entero, obligatorio, mínimo 1), `date` (Datetime, obligatorio) |

**Relaciones:**

- *Reservation* → `user`: un *User* tiene muchas *Reservations*
- *Reservation* → `tenant`: un *Tenant* tiene muchas *Reservations*
- *User* (users-permissions) → `tenant`: un *Tenant* tiene muchos *Users*

**Datos de prueba** (Content Manager):

- Tenants: `Restaurante A` / `restaurante-a` y `Restaurante B` / `restaurante-b`
- Usuarios (tipo *User*, no administradores): por ejemplo `ana` en el Restaurante A y `hernan` en el Restaurante B, con *confirmed* = true y rol *Authenticated*
- Reservas: cada una con su dueño y el **mismo restaurante que su dueño**

**Permisos:**

- Rol **Public**: sin ningún permiso sobre *Reservation* (las reservas solo se leen desde la app)
- **Token de API** (Settings → API Tokens, tipo *Custom*):
  - *Reservation*: `find`, `findOne`, `create`, `update`, `delete`
  - *Tenant*: `find`, `findOne`
  - *User* (users-permissions): `find`, `findOne`

### 4. Arrancar

```bash
pnpm dev
```

Y abre `http://restaurante-a.localhost:3000`.

## Cómo probarlo

1. Entra en `restaurante-a.localhost:3000/signin` con `ana`: ves solo sus reservas del Restaurante A, y puedes crear, editar y borrar.
2. Intenta entrar con `hernan` en el Restaurante A: el login lo rechaza (es del B).
3. Entra con `hernan` en `restaurante-b.localhost:3000/signin`: ves solo sus reservas.
4. Sin sesión, `restaurante-a.localhost:3000/reservations` te manda al login.

Cada subdominio tiene sus propias cookies: hay que iniciar sesión en cada restaurante por separado.

## Cómo está organizado

```
proxy.ts                     detecta el restaurante por el subdominio, exige sesión en lo privado
                             y reescribe la petición a app/s/<restaurante>/...
lib/tenant.ts                saca el restaurante del host (lo comparten el proxy y la DAL)
lib/session.ts               la cookie de sesión (httpOnly)
lib/strapi.ts                capa de acceso a datos (DAL): el único sitio que habla con Strapi
app/page.tsx                 home de la plataforma
app/s/[subdomain]/           todo lo de un restaurante: su home, su login y sus reservas
```

La seguridad vive en la DAL: cada operación con reservas comprueba que hay un usuario válido, que pertenece al restaurante del subdominio y que la reserva es suya. El proxy solo hace una comprobación rápida (si hay cookie).

## Limitaciones conocidas

Están marcadas en el código con comentarios `shortcut:`.

- **Solo subdominios de `localhost`.** Para desplegar hay que enseñar a `lib/tenant.ts` el dominio real.
- **Zona horaria.** Las fechas se convierten con la zona horaria del servidor; correcto en local, a revisar al desplegar.
- **Sesión de 10 minutos.** El token de acceso de Strapi dura 10 minutos y la cookie también. No hay *refresh token*: pasado ese tiempo hay que volver a iniciar sesión.
- **Sin registro de usuarios.** Los usuarios se crean desde el panel de Strapi.
