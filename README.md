# MiniBlog API

API REST para gestionar **authors** y **posts** de un blog. Un author puede tener muchos posts. Construida con Node.js, Express y PostgreSQL, documentada con OpenAPI (Swagger UI) y desplegada en Railway.

- **API en producción:** https://proyectom2ivonnevargas-production.up.railway.app
- **Documentación (Swagger UI):** https://proyectom2ivonnevargas-production.up.railway.app/api-docs/

## Tecnologías
- Node.js + Express
- PostgreSQL (`pg`, consultas SQL parametrizadas)
- Vitest + Supertest (tests)
- OpenAPI 3.1 + `swagger-ui-express`
- Railway (deploy)

## Requisitos
- Node.js (probado con v26.13.0)
- PostgreSQL y `psql`
- Git

## Ejecutar en local

**1. Clonar e instalar dependencias**
```bash
git clone https://github.com/ivonne-vargas/ProyectoM2_IvonneVargas.git
cd ProyectoM2_IvonneVargas
npm install
```

**2. Crear la base de datos y ejecutar los scripts SQL**
```bash
psql -U postgres -c "CREATE DATABASE miniblog_db;"
psql -U postgres -d miniblog_db -f src/db/setup.sql
psql -U postgres -d miniblog_db -f src/db/seed.sql
```
`setup.sql` crea las tablas `authors` y `posts`; `seed.sql` carga datos de ejemplo.

**3. Configurar las variables de entorno**

Copia `.env.example` a `.env` y completa tus datos:
```
PORT=3000
DATABASE_URL=postgresql://postgres:TU_CONTRASEÑA@localhost:5432/miniblog_db
```
El archivo `.env` no se sube a Git.

**4. Iniciar el servidor**
```bash
npm run dev    # con reinicio automático (node --watch)
npm start      # modo normal
```
La API queda en http://localhost:3000. Prueba con `GET /health`.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia el servidor y lo reinicia al guardar cambios |
| `npm test` | Ejecuta los tests una vez |

## Endpoints

| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| GET | `/health` | Estado de la API | 200 |
| GET | `/authors` | Listar authors | 200 |
| GET | `/authors/:id` | Detalle de un author | 200, 400, 404 |
| POST | `/authors` | Crear author (email único) | 201, 400 |
| PUT | `/authors/:id` | Actualizar author | 200, 400, 404 |
| DELETE | `/authors/:id` | Eliminar author y sus posts | 204, 400, 404 |
| GET | `/posts` | Listar posts | 200 |
| GET | `/posts/:id` | Detalle de un post | 200, 400, 404 |
| GET | `/posts/author/:authorId` | Author con sus posts | 200, 400, 404 |
| POST | `/posts` | Crear post | 201, 400 |
| PUT | `/posts/:id` | Actualizar post | 200, 400, 404 |
| DELETE | `/posts/:id` | Eliminar post | 204, 400, 404 |

Cualquier error inesperado responde 500.

**Validaciones:** `name` y `email` no vacíos en authors (email único); `title`, `content` y `author_id` no vacíos en posts (el author debe existir).

## Tests
```bash
npm test
```
Son 23 tests (Vitest + Supertest) organizados en 5 `describe`: crear authors, consultar authors, actualizar y eliminar authors, crear y consultar posts, y actualizar y eliminar posts. Cubren casos exitosos y errores 400 y 404.

Los tests usan la base de datos configurada en `.env`, así que PostgreSQL debe estar corriendo. Cada suite crea sus propios datos y los elimina al terminar.

## Documentación OpenAPI
La especificación está en `docs/openapi.yaml` y se sirve con Swagger UI:
1. Ejecuta `npm run dev`.
2. Abre http://localhost:3000/api-docs.
3. Usa **Try it out** para probar cada endpoint.

En producción: https://proyectom2ivonnevargas-production.up.railway.app/api-docs

## Deploy en Railway

**1. Base de datos:** en un proyecto nuevo de Railway, agrega un servicio **PostgreSQL**.

**2. Cargar las tablas:** con la `DATABASE_PUBLIC_URL` del servicio PostgreSQL, ejecuta desde tu computadora:
```bash
psql "<DATABASE_PUBLIC_URL>" -f src/db/setup.sql
psql "<DATABASE_PUBLIC_URL>" -f src/db/seed.sql
```

**3. Aplicación:** **New → GitHub Repo** y selecciona este repositorio. Railway ejecuta `npm install` y `npm start`.

**4. Variables de entorno** (servicio de la app):

| Variable | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |

El nombre del servicio en la referencia debe coincidir exactamente (distingue mayúsculas) con el del servicio PostgreSQL. `PORT` lo asigna Railway automáticamente.

**5. Dominio público:** **Settings → Networking → Generate Domain**.

**URLs**
- **URL pública de la API:** `https://proyectom2ivonnevargas-production.up.railway.app`
- **URL interna de la base de datos** (solo accesible dentro de Railway):
    `postgresql://postgres:<PASSWORD>@postgres.railway.internal:5432/railway`

Cada `git push` a `main` redespliega automáticamente.

## Estructura del proyecto
```
├── docs/openapi.yaml
├── src/
│   ├── controllers/   authors.controllers.js, posts.controllers.js
│   ├── db/            config.js, setup.sql, seed.sql
│   ├── middlewares/   errorHandler.js
│   ├── routes/        index.routes.js, authors.routes.js, posts.routes.js
│   ├── services/      authors.service.js, posts.service.js
│   ├── app.js
│   └── server.js
├── tests/             authors.test.js, posts.test.js
├── .env.example
├── vitest.config.js
└── package.json
```
Flujo de una request: `routes` → `controllers` (validan y responden) → `services` (consultas SQL) → PostgreSQL. Los errores llegan al middleware `errorHandler`.

## Registro del uso de IA

**Herramienta:** Claude (Anthropic), usada como asistente de estudio. Le compartí el material del módulo y le pedí que basara sus respuestas en él, marcando lo que viniera de fuera. Avancé paso a paso, probando cada etapa antes de seguir.

### Prompts utilizados y cómo influyeron

| # | Prompt (resumido) | Qué aportó la IA | Cómo influyó en el proyecto |
|---|---|---|---|
| 1 | "Ayúdame a hacer mi proyecto integrador paso a paso, con este plan y esta estructura." | Comandos para crear la estructura, scripts `setup.sql` y `seed.sql`, dependencias y `.gitignore`. | Base del proyecto y de la base de datos. Usé `import` en vez de `require`, como vimos en clase. |
| 2 | "Pasa al paso 3: endpoints con arrays en memoria." | Services, controllers y routes con datos en memoria. | Validé la lógica HTTP antes de tocar la base y adopté la separación en capas. |
| 3 | "Ya tengo mi service, controller y routes de authors, ¿debo agregar lo que me sugeriste?" | CRUD completo con `pg` y consultas parametrizadas para authors y posts. | Reemplacé los arrays por SQL y mantuve mi estilo de código. |
| 4 | "¿Cómo se prueba en Thunder Client?" | Pasos para probar GET, POST, PUT y DELETE. | Probé los 11 endpoints manualmente. |
| 5 | "Ayúdame con validaciones y el middleware de errores." | `error.handler.js` y validaciones con 400 y 404. | Los errores de la base (email duplicado, `author_id` inexistente) se traducen a 400. Usé solo los códigos que pide la consigna. |
| 6 | "¿Para qué sirve `isEmpty`?" | Explicación de la función y cómo pasar errores con `next(error)`. | Entendí por qué el manejo de errores quedó centralizado. |
| 7 | "Paso 7: OpenAPI con Swagger UI." | `openapi.yaml` de los 11 endpoints y la configuración de `swagger-ui-express`. | Documentación interactiva en `/api-docs`. |
| 8 | Consultas de errores (pegué el mensaje completo). | Diagnóstico y corrección. | Resolví: error de sintaxis en `app.js`, JSON inválido en `package.json`, módulo no encontrado en `middlewares`, `supertest` sin instalar y fallo de autenticación en PostgreSQL. |

### Cómo validé y adapté lo que sugirió la IA
- Probé cada paso (Thunder Client, `npm test`, Swagger UI, endpoints en Railway) antes de continuar.
- Revisé que `.env` no se subiera a Git y que `.env.example` solo tuviera valores de ejemplo.
- Adapté el código a lo visto en clase (`import` en vez de `require`) y a mi estilo.
- Hice commits pequeños y descriptivos.
- Contrasté las sugerencias con el material del módulo (por ejemplo, la consigna solo lista los códigos 200/201/204/400/404/500, así que el email duplicado responde 400).

## Autora
Ivonne Vargas