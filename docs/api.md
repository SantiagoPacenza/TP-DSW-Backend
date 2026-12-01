# API REST – Nexus Gym

## 1. Propósito y protocolo

La API permite que la aplicación Frontend solicite y modifique recursos del gimnasio. Usa HTTP, endpoints organizados por recurso, JSON y códigos de estado. El prefijo general es `/api`. Localmente el servidor usa `http://localhost:3000`.

## 2. Autenticación

En rutas que exigen autenticación, enviar el header:

```http
Authorization: Bearer <token-jwt>
Content-Type: application/json
```

El token lo obtiene el usuario al iniciar sesión. Se verifica mediante JWT HS256. Un token ausente, con formato incorrecto o inválido/expirado devuelve 401; un usuario autenticado pero con rol no permitido devuelve 403.

## 3. Convenciones de respuesta

Los controladores suelen devolver objetos JSON. Las respuestas de creación utilizan 201 en módulos que lo implementan; operaciones exitosas pueden responder 200, y eliminaciones pueden devolver 204 sin cuerpo. Confirmar el response body específico en controller. Errores habituales: 400 validación, 401 autenticación, 403 autorización, 404 recurso no encontrado, 409 duplicado o conflicto de clave foránea, 500 error inesperado. El endpoint de health responde `{ "ok": true }`.

## 4. Mapa de endpoints

Los guards de rol se leen de los routers reales. “Token” significa `verificarToken`. “Opcional” significa `verificarTokenOpcional`. Los permisos indicados son middleware; algunos controllers aplican además comprobaciones de propiedad/rol a nivel del recurso.

### Salud

| Método | Ruta      | Auth    | Descripción                      |
| ------ | --------- | ------- | -------------------------------- |
| GET    | `/health` | Público | Estado del servidor: `{ok:true}` |

### Autenticación

| Método | Ruta            | Auth    | Descripción                                          |
| ------ | --------------- | ------- | ---------------------------------------------------- |
| POST   | `/api/registro` | Público | Autoregistro de cliente; router fija rol cliente.    |
| POST   | `/api/login`    | Público | Autenticación por email y contraseña; entrega token. |

### Usuarios

| Método | Ruta                            | Auth / rol               | Descripción                                                   |
| ------ | ------------------------------- | ------------------------ | ------------------------------------------------------------- |
| GET    | `/api/usuarios`                 | Token + admin/entrenador | Listar usuarios.                                              |
| GET    | `/api/usuarios/:id`             | Token                    | Consultar usuario; controller aplica control correspondiente. |
| POST   | `/api/usuarios`                 | Token + admin            | Crear usuario.                                                |
| PUT    | `/api/usuarios/:id`             | Token                    | Editar usuario; rol no se puede cambiar.                      |
| PATCH  | `/api/usuarios/:id`             | Token                    | Actualización parcial; rol no se puede cambiar.               |
| PUT    | `/api/usuarios/:id/disciplinas` | Token + admin            | Actualizar disciplinas asignadas a entrenador.                |
| DELETE | `/api/usuarios/:id`             | Token                    | Eliminar usuario; controller aplica reglas.                   |

### Disciplinas

| Método | Ruta                   | Auth / rol    | Descripción                         |
| ------ | ---------------------- | ------------- | ----------------------------------- |
| GET    | `/api/disciplinas`     | Público       | Listar disciplinas.                 |
| GET    | `/api/disciplinas/:id` | Público       | Consultar disciplina.               |
| POST   | `/api/disciplinas`     | Token + admin | Crear.                              |
| PUT    | `/api/disciplinas/:id` | Token + admin | Reemplazo/edición según controller. |
| PATCH  | `/api/disciplinas/:id` | Token + admin | Actualización parcial.              |
| DELETE | `/api/disciplinas/:id` | Token + admin | Eliminar.                           |

### Planes

| Método | Ruta              | Auth / rol     | Descripción                            |
| ------ | ----------------- | -------------- | -------------------------------------- |
| GET    | `/api/planes`     | Token opcional | Listar planes.                         |
| GET    | `/api/planes/:id` | Token opcional | Consultar plan.                        |
| POST   | `/api/planes`     | Token + admin  | Crear plan.                            |
| PUT    | `/api/planes/:id` | Token + admin  | Actualizar plan.                       |
| PATCH  | `/api/planes/:id` | Token + admin  | Actualización parcial.                 |
| DELETE | `/api/planes/:id` | Token + admin  | Eliminar plan (reglas del controller). |

### Membresías

| Método | Ruta                  | Auth / rol            | Descripción                                 |
| ------ | --------------------- | --------------------- | ------------------------------------------- |
| GET    | `/api/membresias`     | Token                 | Listar.                                     |
| GET    | `/api/membresias/:id` | Token                 | Consultar.                                  |
| POST   | `/api/membresias`     | Token + admin/cliente | Crear.                                      |
| PUT    | `/api/membresias/:id` | Token + admin         | Actualizar.                                 |
| PATCH  | `/api/membresias/:id` | Token + admin/cliente | Actualizar parcialmente; controller valida. |
| DELETE | `/api/membresias/:id` | Token + admin         | Eliminar.                                   |

### Pagos

| Método | Ruta                                        | Auth / rol            | Descripción                  |
| ------ | ------------------------------------------- | --------------------- | ---------------------------- |
| GET    | `/api/pagos`                                | Token                 | Listar.                      |
| GET    | `/api/pagos/:membresiaId/:idPago`           | Token                 | Consultar pago de membresía. |
| POST   | `/api/pagos`                                | Token + admin/cliente | Crear pago pendiente.        |
| PUT    | `/api/pagos/:membresiaId/:idPago`           | Token + admin         | Actualizar.                  |
| PATCH  | `/api/pagos/:membresiaId/:idPago`           | Token + admin         | Actualizar parcialmente.     |
| PATCH  | `/api/pagos/:membresiaId/:idPago/confirmar` | Token + admin/cliente | Confirmar pago.              |
| DELETE | `/api/pagos/:membresiaId/:idPago`           | Token + admin         | Eliminar.                    |

### Clases

| Método | Ruta              | Auth / rol               | Descripción                                        |
| ------ | ----------------- | ------------------------ | -------------------------------------------------- |
| GET    | `/api/clases`     | Público                  | Listar clases (controlador puede recibir filtros). |
| GET    | `/api/clases/:id` | Público                  | Consultar clase.                                   |
| POST   | `/api/clases`     | Token + admin/entrenador | Crear.                                             |
| PUT    | `/api/clases/:id` | Token + admin/entrenador | Actualizar.                                        |
| PATCH  | `/api/clases/:id` | Token + admin/entrenador | Actualización parcial.                             |
| DELETE | `/api/clases/:id` | Token + admin/entrenador | Eliminar.                                          |

### Inscripciones

| Método | Ruta                                                       | Auth / rol            | Descripción                                         |
| ------ | ---------------------------------------------------------- | --------------------- | --------------------------------------------------- |
| GET    | `/api/inscripciones`                                       | Token                 | Listar (controller restringe/filtra según usuario). |
| GET    | `/api/inscripciones/:clienteId/:claseId/:fechaInscripcion` | Token                 | Consultar inscripción por clave.                    |
| POST   | `/api/inscripciones`                                       | Token + admin/cliente | Inscribirse.                                        |
| PUT    | `/api/inscripciones/:clienteId/:claseId/:fechaInscripcion` | Token + admin         | Actualizar.                                         |
| PATCH  | `/api/inscripciones/:clienteId/:claseId/:fechaInscripcion` | Token + admin         | Actualización parcial.                              |
| DELETE | `/api/inscripciones/:clienteId/:claseId/:fechaInscripcion` | Token + admin/cliente | Cancelar/eliminar inscripción.                      |

### Solicitudes de rutina

| Método | Ruta                                  | Auth / rol               | Descripción                                              |
| ------ | ------------------------------------- | ------------------------ | -------------------------------------------------------- |
| GET    | `/api/solicitudes`                    | Token + admin/entrenador | Listar solicitudes; controller puede filtrar estado.     |
| GET    | `/api/solicitudes/cliente/:clienteId` | Token                    | Listar las de cliente (control de acceso en controller). |
| GET    | `/api/solicitudes/:id`                | Token                    | Consultar solicitud (control de acceso en controller).   |
| POST   | `/api/solicitudes`                    | Token + admin/cliente    | Crear solicitud.                                         |
| PUT    | `/api/solicitudes/:id`                | Token + admin/entrenador | Actualizar/gestionar estado.                             |
| PATCH  | `/api/solicitudes/:id`                | Token + admin/entrenador | Actualización parcial.                                   |
| DELETE | `/api/solicitudes/:id`                | Token + admin/cliente    | Eliminar.                                                |

### Rutinas

| Método | Ruta               | Auth / rol               | Descripción                                    |
| ------ | ------------------ | ------------------------ | ---------------------------------------------- |
| GET    | `/api/rutinas`     | Token                    | Listar (controller controla alcance de datos). |
| GET    | `/api/rutinas/:id` | Token                    | Consultar detalle.                             |
| POST   | `/api/rutinas`     | Token + admin/entrenador | Crear y asociar a solicitud/entrenador.        |
| PUT    | `/api/rutinas/:id` | Token + admin/entrenador | Actualizar.                                    |
| PATCH  | `/api/rutinas/:id` | Token + admin/entrenador | Actualización parcial.                         |
| DELETE | `/api/rutinas/:id` | Token + admin/entrenador | Eliminar.                                      |

### Categorías

| Método | Ruta                  | Auth / rol               | Descripción            |
| ------ | --------------------- | ------------------------ | ---------------------- |
| GET    | `/api/categorias`     | Token                    | Listar.                |
| GET    | `/api/categorias/:id` | Token                    | Consultar.             |
| POST   | `/api/categorias`     | Token + admin/entrenador | Crear.                 |
| PUT    | `/api/categorias/:id` | Token + admin/entrenador | Actualizar.            |
| PATCH  | `/api/categorias/:id` | Token + admin/entrenador | Actualización parcial. |
| DELETE | `/api/categorias/:id` | Token + admin/entrenador | Eliminar.              |

### Ejercicios

| Método | Ruta                  | Auth / rol               | Descripción            |
| ------ | --------------------- | ------------------------ | ---------------------- |
| GET    | `/api/ejercicios`     | Token                    | Listar.                |
| GET    | `/api/ejercicios/:id` | Token                    | Consultar.             |
| POST   | `/api/ejercicios`     | Token + admin/entrenador | Crear.                 |
| PUT    | `/api/ejercicios/:id` | Token + admin/entrenador | Actualizar.            |
| PATCH  | `/api/ejercicios/:id` | Token + admin/entrenador | Actualización parcial. |
| DELETE | `/api/ejercicios/:id` | Token + admin/entrenador | Eliminar.              |

### Ejercicios de rutina

| Método | Ruta                        | Auth / rol               | Descripción              |
| ------ | --------------------------- | ------------------------ | ------------------------ |
| GET    | `/api/ejerciciosRutina`     | Token                    | Listar.                  |
| GET    | `/api/ejerciciosRutina/:id` | Token                    | Consultar.               |
| POST   | `/api/ejerciciosRutina`     | Token + admin/entrenador | Crear renglón de rutina. |
| PUT    | `/api/ejerciciosRutina/:id` | Token + admin/entrenador | Actualizar.              |
| PATCH  | `/api/ejerciciosRutina/:id` | Token + admin/entrenador | Actualización parcial.   |
| DELETE | `/api/ejerciciosRutina/:id` | Token + admin/entrenador | Eliminar.                |

### Registro de errores

| Método | Ruta           | Auth         | Descripción                                                            |
| ------ | -------------- | ------------ | ---------------------------------------------------------------------- |
| POST   | `/api/errores` | JWT opcional | Reportar un error del Frontend; se registra identidad si token válido. |

## 5. Modelos de datos en los cuerpos

Los cuerpos de creación/edición varían por entidad. Los campos referenciales se envían como IDs (`clienteId`, `planId`, `entrenadorId`, `disciplinaId`, `categoriaId`, `rutinaId`, `ejercicioId`, `solicitudId`). Los sanitizadores aceptan solo campos previstos, comprueban tipos/rangos y normalizan strings. Los valores definitivos y campos requeridos se reflejan en los controllers:

- Usuario: rol, nombre, apellido, fechaNacimiento, nombreUsuario, email, contrasenia, telefono opcional.
- Disciplina: nombre, descripcion opcional.
- Plan: nombre, precio, duracionEnMeses, incluyeClasesGrupales, descripcion, activo.
- Clase: cupos, diaSemana, horaInicio, horaFin, entrenadorId, disciplinaId.
- Categoria: nombre.
- Ejercicio: nombre, descripcion opcional, categoriaId.
- EjercicioRutina: repeticiones, series, dia (A-D), orden, rutinaId, ejercicioId.
- Solicitud: clienteId, peso, masaMuscular, altura, objetivo, lesionesPrevias opcional; estado se gestiona según operación.
- Rutina: nombre, descripcion, estado, entrenadorId, solicitudId; en modificación ciertos campos son inmutables según controller.
- Membresía: clienteId y planId al crear; fechas/estado se validan según operación.
- Pago: membresiaId, metodoPago, fechaLimitePago; monto y secuencia de pago se determinan/validan según controller.
- Inscripción: clienteId y claseId; fecha y estado se gestionan en controller.

## 6. Filtros

Hay endpoints cuyos controllers aceptan filtros de query (por ejemplo, clase por disciplina y solicitudes por estado). Los nombres y valores deben consultarse en controller y UI; no se deben añadir filtros que no estén implementados.

## 7. Flujo de autenticación

```mermaid
sequenceDiagram
  actor Usuario
  participant UI as Frontend
  participant API as Express API
  participant JWT as Middleware JWT
  participant DB as MySQL
  Usuario->>UI: email y contraseña
  UI->>API: POST /api/login
  API->>DB: busca usuario y verifica contraseña
  API-->>UI: token firmado + datos de acceso
  UI->>API: request protegido (Bearer token)
  API->>JWT: verificar token HS256 y expiración
  JWT-->>API: identidad y rol en req.usuario
  API->>API: autorización y lógica del controller
  API->>DB: consulta / modifica registros
  API-->>UI: status + JSON
```

...
