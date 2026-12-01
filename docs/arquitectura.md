# Arquitectura del Backend – Nexus Gym

## 1. Para qué sirve el Backend

El Backend es la parte del sistema que recibe peticiones del Frontend y realiza el trabajo que no debe depender de la interfaz: comprobar permisos, validar datos, ejecutar reglas del negocio, consultar o modificar la base de datos y devolver respuestas HTTP. El navegador no se conecta directamente a MySQL: se comunica con el Backend mediante la API.

## 2. Tecnologías

| Tecnología         | Uso en el proyecto                                           |
| ------------------ | ------------------------------------------------------------ |
| Node.js            | Entorno que ejecuta JavaScript del lado del servidor.        |
| TypeScript         | Lenguaje usado en el código fuente; se compila a JavaScript. |
| Express 4          | Servidor HTTP, montaje de routers y middleware.              |
| API REST           | Organización de recursos y operaciones mediante HTTP.        |
| JSON               | Formato de intercambio de datos en requests/responses.       |
| MikroORM 6.6.16    | ORM que mapea entidades y administra acceso a MySQL.         |
| MySQL / mysql2     | Base relacional y driver de conexión.                        |
| JWT (jsonwebtoken) | Creación y verificación de tokens de sesión.                 |
| bcryptjs           | Hash de contraseñas.                                         |
| dotenv             | Carga variables desde `.env`.                                |
| cors               | Middleware CORS.                                             |
| reflect-metadata   | Soporte de metadata utilizado por MikroORM/decoradores.      |
| Vitest + Supertest | Tests unitarios y pruebas HTTP de integración.               |

## 3. Arquitectura por responsabilidades

```mermaid
flowchart TD
  C[Cliente: navegador / Frontend] -->|HTTP + JSON| E[Express: app.ts]
  E --> M[Middleware base: CORS, JSON, RequestContext]
  M --> R[Router del recurso]
  R --> A[Middleware autenticación JWT]
  A --> P[Middleware de autorización por rol]
  P --> V[Sanitizador / validación de entrada]
  V --> CT[Controller: reglas y operación]
  CT --> ORM[MikroORM EntityManager]
  ORM --> DB[(MySQL)]
  CT -->|Respuesta HTTP JSON| C
```

El flujo no siempre atraviesa todos los middlewares: cada ruta define los que necesita. Los endpoints públicos, como login, registro, listado de disciplinas/planes o clases, pueden tener un flujo más corto.

## 4. Archivo de entrada `src/app.ts`

`app.ts` instancia Express, habilita CORS y parseo JSON, crea el contexto de MikroORM por request, monta routers, define `/health`, maneja rutas no encontradas y errores globales. En ambientes distintos de `production` y `test`, ejecuta actualización de esquema y asegura la creación del administrador inicial.

## 5. Routers

Los routers agrupan URLs por recurso y enlazan método HTTP, middleware y controlador. Ejemplos: `usuario.routes.ts`, `plan.routes.ts`, `clase.routes.ts`, `solicitud.routes.ts`. La tabla de endpoints y sus permisos se encuentra en [API](./api.md).

## 6. Middleware

- `verificarToken`: exige `Authorization: Bearer <token>`, valida JWT usando HS256 y agrega el payload decodificado a `req.usuario`. Token ausente, formato incorrecto o inválido/expirado responde 401.
- `verificarTokenOpcional`: si hay token Bearer válido, asocia el usuario al request; si falta o no se valida, continúa sin identidad, usado en rutas de lectura opcional y reporte de errores.
- `permitirRoles`: fábrica de middleware que permite continuar solo si el rol del JWT está entre los permitidos; si no, devuelve 403.
- Middlewares derivados: `isAdmin`, `isEntrenador`, `isCliente`, `isAdminCliente`, `isAdminEntrenador`, `isClienteEntrenador`.

```mermaid
flowchart TD
  S[Solicitud a ruta] --> T{¿Token exigido?}
  T -->|Sí| V[verificarToken]
  V -->|Ausente / inválido| X[401: no autenticado]
  V -->|Válido| R{¿Rol permitido?}
  R -->|No| Y[403: prohibido]
  R -->|Sí| Z[Sanitizador / controller]
  T -->|No / opcional| O[Continuar sin o con identidad opcional]
  O --> Z
```

## 7. Controllers y sanitización

Los controllers implementan las operaciones de lectura, creación, modificación y eliminación, junto con reglas específicas del negocio. Los sanitizadores validan tipos, campos obligatorios, rangos, formato y valores permitidos; recortan espacios y construyen un objeto de entrada con campos aceptados (`sanitizedInput`). En actualizaciones PATCH se admiten campos parciales según el sanitizador; PUT suele exigir campos completos según cada módulo. No todas las reglas son iguales entre módulos.

## 8. Persistencia con MikroORM

MikroORM conecta las clases entidad con tablas de MySQL. El `EntityManager` administra operaciones sobre entidades y cambios pendientes; `flush()` persiste esos cambios. Las relaciones se expresan con decoradores como `ManyToOne`, `OneToMany`, `OneToOne` y `ManyToMany`. La configuración usa entidades compiladas bajo `dist` y rutas TypeScript para desarrollo.

En desarrollo se llama `updateSchema()` para ajustar esquema y se asegura un administrador inicial. El código de `syncSchema` no ejecuta `dropSchema()` ni `createSchema()`; esas llamadas aparecen comentadas. No usar sincronización automática del esquema como sustituto de un procedimiento seguro de migraciones en producción.

## 9. Autenticación y contraseñas

El login verifica email/contraseña y utiliza bcrypt para comparar hashes; el token JWT firmado con HS256 permite identificar usuario y rol en solicitudes protegidas. La contraseña de la entidad se marca como `hidden` para no incluirla en serializaciones de MikroORM. El rol es validado y, en el controller de usuarios, no se permite cambiar el rol al editar un usuario.

## 10. Manejo de errores

El utilitario `manejarError` centraliza errores: duplicados (UNIQUE) y conflictos de claves foráneas responden 409; errores inesperados responden 500. Los controllers también devuelven errores de validación 400, acceso 401/403 y recurso inexistente 404. Los errores se registran mediante el módulo de errores. JSON malformado se responde 400 con un mensaje específico; rutas no encontradas responden 404.

## 11. Utilidades compartidas

- `leerId`: valida ID positivo entero seguro de parámetros y responde 400 si no es válido.
- `manejarError`: normaliza errores de ORM e inesperados y registra información.
- `hoyISO`: fecha local del servidor en `YYYY-MM-DD`.
- `esFechaValida`: verifica formato y existencia real de una fecha ISO.
- `sumarMeses`: suma meses evitando desbordar el último día del mes.

## 12. Configuración y scripts

La configuración se realiza mediante variables de entorno (ver `.env.example`). Scripts definidos en `package.json`: `build`, `start`, `start:dev`, `test`, `test:watch`. El README raíz contiene el procedimiento de instalación local.
