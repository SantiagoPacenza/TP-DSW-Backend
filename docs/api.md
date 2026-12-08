# API REST – Nexus Gym

## 1. Propósito y protocolo
Nexus Gym cuenta con una API REST que permite al frontend comunicarse con el backend para consultar, crear, modificar y eliminar los recursos del sistema de gestión de gimnasio.
La API utiliza **HTTP** como protocolo de comunicación, intercambia información en formato **JSON** y organiza sus operaciones mediante endpoints asociados a recursos.
El backend está desarrollado con Node.js, Express y TypeScript, y utiliza MySQL como base de datos persistente, gestionada mediante MikroORM.
La API utiliza el prefijo `/api` para las rutas de los recursos.
En el entorno local, el backend se ejecuta en:

`http://localhost:3000`

Los endpoints se utilizan para realizar operaciones como:

- Registrar e iniciar sesión usuarios.
- Gestionar usuarios, disciplinas y planes.
- Administrar membresías y pagos.
- Gestionar clases e inscripciones.
- Crear y administrar solicitudes de rutinas personalizadas.
- Crear, asignar y consultar rutinas.
- Gestionar ejercicios, categorías y ejercicios asociados a rutinas.

## 2. Autenticación y autorización

La API utiliza autenticación mediante **JSON Web Token (JWT)**.

Cuando un usuario inicia sesión correctamente, el backend genera un token que permite identificarlo en las siguientes solicitudes.

Las solicitudes a endpoints protegidos deben incluir el token en el encabezado HTTP `Authorization`, utilizando el esquema Bearer.

Ejemplo:

```http
Authorization: Bearer <token>
```

### 2.1. Autenticación

El middleware de autenticación verifica que el token recibido sea válido, que su firma corresponda y que no haya expirado.

Si el token no existe, es inválido o está vencido, la solicitud es rechazada.

### 2.2. Autorización por roles

El sistema contempla los siguientes roles:

| Rol | Descripción |
|---|---|
| `admin` | Administra usuarios, planes, disciplinas y demás recursos del sistema. |
| `cliente` | Consulta información disponible y realiza operaciones vinculadas a sus membresías, clases, solicitudes y rutinas. |
| `entrenador` | Gestiona las rutinas de sus clientes y las operaciones correspondientes a su rol. |

Además de verificar el rol, determinados controladores validan que el usuario tenga acceso al recurso solicitado, evitando que pueda operar sobre datos que no le corresponden.

### 2.3. Respuestas de autenticación y autorización

| Código HTTP | Descripción |
|---|---|
| `401 Unauthorized` | No se presentó un token válido o no se pudo autenticar al usuario. |
| `403 Forbidden` | El usuario está autenticado, pero no cuenta con los permisos necesarios para realizar la operación. |

## 3. Convenciones de respuesta

Las respuestas de la API utilizan JSON para transmitir datos entre el frontend y el backend.

Los códigos HTTP permiten identificar el resultado de cada operación.

| Código HTTP | Significado |
|---|---|
| `200 OK` | Solicitud procesada correctamente. |
| `201 Created` | Recurso creado correctamente. |
| `204 No Content` | Operación completada sin contenido en la respuesta. |
| `400 Bad Request` | Solicitud inválida o datos que no cumplen las validaciones. |
| `401 Unauthorized` | Falta autenticación válida. |
| `403 Forbidden` | Acceso no permitido para el usuario autenticado. |
| `404 Not Found` | Recurso inexistente. |
| `409 Conflict` | Conflicto con el estado actual del recurso o una restricción de integridad. |
| `500 Internal Server Error` | Error interno del servidor. |

El código de respuesta utilizado depende de la operación realizada y de las validaciones correspondientes.

### 3.1. Health check

El backend cuenta con un endpoint de verificación de funcionamiento:


**Endpoint**

`GET /health`

**Autenticación:** No requiere token.

Permite comprobar que el servidor se encuentra activo.

Respuesta esperada:

```json
{
  "ok": true
}
```

## 4. Mapa de endpoints

Los endpoints se organizan según los módulos funcionales de la aplicación.

### 4.1. Autenticación

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/registro` | Registrar un usuario. | Público |
| POST | `/api/login` | Iniciar sesión. | Público |

### 4.2. Usuarios

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/usuarios` | Obtener listado de usuarios. | Administrador |
| GET | `/api/usuarios/:id` | Obtener un usuario por ID. | Según autorización |
| POST | `/api/usuarios` | Crear un usuario. | Administrador |
| PUT | `/api/usuarios/:id` | Modificar un usuario. | Administrador |
| PATCH | `/api/usuarios/:id` | Modificar parcialmente un usuario. | Administrador |
| DELETE | `/api/usuarios/:id` | Eliminar un usuario. | Administrador |

### 4.3. Disciplinas

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/disciplinas` | Obtener disciplinas. | Público |
| GET | `/api/disciplinas/:id` | Obtener una disciplina. | Público |
| POST | `/api/disciplinas` | Crear una disciplina. | Administrador |
| PUT | `/api/disciplinas/:id` | Modificar una disciplina. | Administrador |
| PATCH | `/api/disciplinas/:id` | Modificar parcialmente una disciplina. | Administrador |
| DELETE | `/api/disciplinas/:id` | Eliminar una disciplina. | Administrador |

### 4.4. Planes

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/planes` | Obtener planes disponibles. | Público o autenticación opcional |
| GET | `/api/planes/:id` | Obtener un plan. | Según configuración |
| POST | `/api/planes` | Crear un plan. | Administrador |
| PUT | `/api/planes/:id` | Modificar un plan. | Administrador |
| PATCH | `/api/planes/:id` | Modificar parcialmente un plan. | Administrador |
| DELETE | `/api/planes/:id` | Eliminar un plan. | Administrador |

### 4.5. Membresías

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/membresias` | Obtener membresías. | Según rol |
| GET | `/api/membresias/:id` | Obtener una membresía. | Según autorización |
| POST | `/api/membresias` | Crear una membresía. | Según rol |
| PUT | `/api/membresias/:id` | Modificar una membresía. | Según rol |
| PATCH | `/api/membresias/:id` | Modificar parcialmente una membresía. | Según rol |
| DELETE | `/api/membresias/:id` | Eliminar una membresía. | Según rol |

### 4.6. Pagos

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/pagos` | Obtener pagos. | Según rol |
| GET | `/api/pagos/:membresiaId/:idPago` | Obtener un pago de una membresía. | Según autorización |
| POST | `/api/pagos` | Registrar un pago. | Según rol |
| PUT | `/api/pagos/:membresiaId/:idPago` | Modificar un pago. | Según rol |
| PATCH | `/api/pagos/:membresiaId/:idPago` | Modificar parcialmente un pago. | Según rol |
| PATCH | `/api/pagos/:membresiaId/:idPago/confirmar` | Confirmar el pago. | Según rol |
| DELETE | `/api/pagos/:membresiaId/:idPago` | Eliminar un pago. | Según rol |

El pago se encuentra vinculado a una membresía. La confirmación del pago registra la fecha correspondiente y contempla validaciones para evitar confirmar nuevamente un pago ya confirmado.

### 4.7. Clases

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/clases` | Obtener clases disponibles. | Público |
| GET | `/api/clases/:id` | Obtener una clase. | Según configuración |
| POST | `/api/clases` | Crear una clase. | Administrador / entrenador |
| PUT | `/api/clases/:id` | Modificar una clase. | Administrador / entrenador |
| PATCH | `/api/clases/:id` | Modificar parcialmente una clase. | Administrador / entrenador |
| DELETE | `/api/clases/:id` | Eliminar una clase. | Administrador / entrenador |

Las clases pueden relacionarse con una disciplina, un entrenador, horarios y disponibilidad de cupos.

### 4.8. Inscripciones

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/inscripciones` | Obtener inscripciones. | Según rol |
| GET | `/api/inscripciones/:id` | Obtener una inscripción. | Según autorización |
| POST | `/api/inscripciones` | Inscribir un cliente a una clase. | Cliente / administrador |
| PUT | `/api/inscripciones/:id` | Modificar una inscripción. | Según rol |
| PATCH | `/api/inscripciones/:id` | Modificar parcialmente una inscripción. | Según rol |
| DELETE | `/api/inscripciones/:id` | Eliminar una inscripción. | Según rol |

Las inscripciones contemplan validaciones relacionadas con la membresía del cliente, la disponibilidad de cupos y las condiciones de la clase.

### 4.9. Solicitudes de rutinas personalizadas

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/solicitudes` | Obtener solicitudes. | Administrador / entrenador |
| GET | `/api/solicitudes/:id` | Obtener una solicitud. | Según autorización |
| POST | `/api/solicitudes` | Crear una solicitud de rutina personalizada. | Cliente |
| PUT | `/api/solicitudes/:id` | Modificar una solicitud. | Según rol |
| PATCH | `/api/solicitudes/:id` | Modificar parcialmente una solicitud o estado. | Según rol |
| DELETE | `/api/solicitudes/:id` | Eliminar una solicitud. | Según rol |

Las solicitudes permiten que el cliente informe datos relacionados con su condición física, objetivos y antecedentes, para que el entrenador pueda elaborar una rutina personalizada.

Los estados contemplados son:

- `pendiente`
- `aprobada`
- `rechazada`

### 4.10. Rutinas

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/rutinas` | Obtener rutinas. | Según rol |
| GET | `/api/rutinas/:id` | Obtener una rutina. | Según autorización |
| POST | `/api/rutinas` | Crear una rutina. | Administrador / entrenador |
| PUT | `/api/rutinas/:id` | Modificar una rutina. | Según rol |
| PATCH | `/api/rutinas/:id` | Modificar parcialmente una rutina. | Según rol |
| DELETE | `/api/rutinas/:id` | Eliminar una rutina. | Según rol |

Las rutinas permiten organizar ejercicios y asignar un plan de entrenamiento a un cliente según sus objetivos.

### 4.11. Categorías

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/categorias` | Obtener categorías. | Según configuración |
| GET | `/api/categorias/:id` | Obtener una categoría. | Según configuración |
| POST | `/api/categorias` | Crear una categoría. | Administrador |
| PUT | `/api/categorias/:id` | Modificar una categoría. | Administrador |
| PATCH | `/api/categorias/:id` | Modificar parcialmente una categoría. | Administrador |
| DELETE | `/api/categorias/:id` | Eliminar una categoría. | Administrador |

Las categorías permiten agrupar ejercicios según su clasificación.

### 4.12. Ejercicios

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/ejercicios` | Obtener ejercicios. | Según configuración |
| GET | `/api/ejercicios/:id` | Obtener un ejercicio. | Según configuración |
| POST | `/api/ejercicios` | Crear un ejercicio. | Administrador |
| PUT | `/api/ejercicios/:id` | Modificar un ejercicio. | Administrador |
| PATCH | `/api/ejercicios/:id` | Modificar parcialmente un ejercicio. | Administrador |
| DELETE | `/api/ejercicios/:id` | Eliminar un ejercicio. | Administrador |

Cada ejercicio puede asociarse a una categoría.

### 4.13. Ejercicios de rutina

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/ejerciciosRutina` | Obtener ejercicios asociados a rutinas. | Según rol |
| GET | `/api/ejerciciosRutina/:id` | Obtener una asociación. | Según autorización |
| POST | `/api/ejerciciosRutina` | Asociar un ejercicio a una rutina. | Administrador / entrenador |
| PUT | `/api/ejerciciosRutina/:id` | Modificar una asociación. | Según rol |
| PATCH | `/api/ejerciciosRutina/:id` | Modificar parcialmente una asociación. | Según rol |
| DELETE | `/api/ejerciciosRutina/:id` | Eliminar una asociación. | Según rol |

Este recurso permite definir la composición de una rutina, incluyendo ejercicios, series, repeticiones, orden y día de entrenamiento.

### 4.14. Registro de errores

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/errors` | Registrar información de un error. | Según configuración |

El sistema cuenta con mecanismos de manejo y registro de errores para facilitar el seguimiento de problemas durante la ejecución.

## 5. Modelos de datos y campos principales

Esta sección describe los principales datos utilizados por los recursos de la API. Los campos obligatorios, opcionales y las reglas de validación dependen de la operación que se realice (creación, modificación o actualización parcial).

### 5.1. Usuario

Representa a una persona que utiliza el sistema.

| Campo | Descripción |
|---|---|
| `nombre` | Nombre del usuario. |
| `apellido` | Apellido del usuario. |
| `email` | Correo electrónico. |
| `contrasenia` | Contraseña utilizada para autenticación. |
| `telefono` | Número de teléfono. |
| `fechaNacimiento` | Fecha de nacimiento. |
| `nombreUsuario` | Nombre de usuario. |
| `rol` | Rol del usuario dentro del sistema. |

Los roles posibles son `admin`, `cliente` y `entrenador`.

El rol se establece al crear el usuario y no puede modificarse posteriormente.

### 5.2. Disciplina

Representa una actividad o disciplina ofrecida por el gimnasio.
| Campo | Descripción |
|---|---|
| `nombre` | Nombre de la disciplina. |
| `descripcion` | Descripción de la disciplina. |

### 5.3. Plan

Representa un plan ofrecido por el gimnasio.
| Campo | Descripción |
|---|---|
| `nombre` | Nombre del plan. |
| `precio` | Precio del plan. |
| `duracionEnMeses` | Duración del plan expresada en meses. |
| `incluyeClasesGrupales` | Indica si el plan incluye clases grupales. |
| `descripcion` | Descripción del plan. |
| `activo` | Indica si el plan está disponible. |

Los planes pueden desactivarse para dejar de ofrecerlos sin necesariamente eliminar sus registros históricos.

### 5.4. Membresía

Representa la relación entre un cliente y un plan contratado.
| Campo | Descripción |
|---|---|
| `clienteId` | Identificador del cliente. |
| `planId` | Identificador del plan asociado. |
| `fechaInicio` | Fecha de inicio de la membresía. |
| `fechaFin` | Fecha de finalización. |
| `estado` | Estado de la membresía. |

Las fechas y el estado se validan según las reglas de negocio definidas en el backend.

### 5.5. Pago

Representa un pago relacionado con una membresía.
| Campo | Descripción |
|---|---|
| `membresiaId` | Identificador de la membresía. |
| `metodoPago` | Método utilizado para el pago. |
| `fechaLimitePago` | Fecha límite correspondiente al pago. |
| `fechaPago` | Fecha en que se confirma el pago. |

La fecha de pago se registra al confirmar la operación. El sistema simula el proceso de pago sin utilizar una pasarela de pagos externa.

### 5.6. Clase

Representa una clase ofrecida por el gimnasio.
| Campo | Descripción |
|---|---|
| `cupos` | Capacidad de participantes. |
| `diaSemana` | Día en que se dicta la clase. |
| `horaInicio` | Hora de inicio. |
| `horaFin` | Hora de finalización. |
| `entrenadorId` | Identificador del entrenador asignado. |
| `disciplinaId` | Identificador de la disciplina asociada. |

### 5.7. Inscripción

Representa la inscripción de un cliente a una clase.
| Campo | Descripción |
|---|---|
| `clienteId` | Identificador del cliente. |
| `claseId` | Identificador de la clase. |

La inscripción contempla validaciones sobre la membresía del cliente y la disponibilidad de cupos.

### 5.8. Solicitud

Representa una solicitud de rutina personalizada realizada por un cliente.
| Campo | Descripción |
|---|---|
| `clienteId` | Identificador del cliente. |
| `peso` | Peso informado por el cliente. |
| `masaMuscular` | Información relacionada con su masa muscular. |
| `altura` | Altura del cliente. |
| `objetivo` | Objetivo de entrenamiento. |
| `lesionesPrevias` | Información sobre lesiones previas. |
| `estado` | Estado de la solicitud. |

El estado puede ser `pendiente`, `aprobada` o `rechazada`.

### 5.9. Rutina

Representa una planificación de entrenamiento.
| Campo | Descripción |
|---|---|
| `nombre` | Nombre de la rutina. |
| `descripcion` | Descripción de la rutina. |
| `estado` | Estado de la rutina. |
| `entrenadorId` | Identificador del entrenador responsable. |
| `solicitudId` | Solicitud relacionada, cuando corresponda. |

Las rutinas pueden ser creadas por entrenadores y asignadas a clientes.

### 5.10. Categoría

Representa una clasificación de ejercicios.
| Campo | Descripción |
|---|---|
| `nombre` | Nombre de la categoría. |

### 5.11. Ejercicio

Representa un ejercicio que puede utilizarse en una rutina.
| Campo | Descripción |
|---|---|
| `nombre` | Nombre del ejercicio. |
| `descripcion` | Descripción del ejercicio. |
| `categoriaId` | Identificador de la categoría asociada. |

### 5.12. EjercicioRutina

Representa la asociación entre un ejercicio y una rutina.
| Campo | Descripción |
|---|---|
| `repeticiones` | Cantidad de repeticiones. |
| `series` | Cantidad de series. |
| `dia` | Día de entrenamiento, identificado por A, B, C o D. |
| `orden` | Orden del ejercicio dentro del día. |
| `rutinaId` | Identificador de la rutina. |
| `ejercicioId` | Identificador del ejercicio. |

## 6. Filtros y consultas

La API permite consultar recursos utilizando operaciones de listado y filtros definidos por cada módulo.

Entre los filtros funcionales del sistema se encuentran:
| Recurso | Filtro | Finalidad |
|---|---|---|
| Clases | Disciplina | Obtener clases correspondientes a una disciplina determinada. |
| Solicitudes | Estado | Obtener solicitudes según su estado de procesamiento. |

Los filtros permiten recuperar conjuntos de registros específicos sin necesidad de obtener toda la información disponible.

Los parámetros y valores aceptados dependen de la implementación de cada endpoint.

## 7. Flujos principales de la API

### 7.1. Inicio de sesión y acceso a recursos protegidos

El siguiente diagrama representa el flujo general de autenticación y acceso a los recursos de Nexus Gym.

```mermaid
sequenceDiagram
    actor Usuario
    participant UI as Frontend React
    participant API as Backend Express
    participant JWT as Middleware JWT
    participant DB as MySQL

    Usuario->>UI: Ingresa email y contraseña
    UI->>API: POST /api/login
    API->>DB: Busca usuario y verifica contraseña
    DB-->>API: Datos del usuario
    API-->>UI: Token JWT y datos de acceso

    Usuario->>UI: Realiza una operación
    UI->>API: Solicitud con Bearer token
    API->>JWT: Verifica token y expiración
    JWT-->>API: Identidad y rol del usuario
    API->>API: Verifica permisos y reglas de negocio
    API->>DB: Consulta o modifica datos
    DB-->>API: Resultado de la operación
    API-->>UI: Respuesta HTTP y JSON
    UI-->>Usuario: Muestra el resultado
```

### 7.2. Solicitud de rutina personalizada

El cliente puede realizar una solicitud de rutina personalizada, proporcionando información sobre sus objetivos y condición física.

El backend valida los datos recibidos y registra la solicitud con su estado correspondiente.

Posteriormente, el entrenador puede consultar la solicitud y utilizar la información para elaborar una rutina personalizada.

### 7.3. Creación y asignación de rutina

El entrenador puede crear una rutina para un cliente, definir los ejercicios que la componen y establecer series, repeticiones, días y orden.

La rutina puede relacionarse con la solicitud realizada previamente por el cliente, permitiendo mantener la vinculación entre el objetivo de entrenamiento y la planificación creada.

## 8. Validaciones y reglas de negocio

La API incorpora validaciones en sus controladores y lógica de negocio para preservar la integridad de los datos.

Entre las validaciones implementadas se contemplan:

- Validación de identificadores recibidos por las rutas.
- Validación de campos requeridos y formatos.
- Validación de roles y permisos.
- Validación de relaciones entre entidades.
- Control de duplicados y restricciones de integridad.
- Validación de membresías para determinadas operaciones.
- Control de disponibilidad y cupos en las clases.
- Validación de estados en solicitudes.
- Restricciones sobre modificaciones de determinados atributos.
- Manejo de conflictos de datos.

Estas validaciones permiten evitar operaciones inconsistentes y devolver respuestas HTTP apropiadas cuando una solicitud no puede procesarse.

## 9. Tecnologías utilizadas en la API

| Tecnología | Utilización |
|---|---|
| Node.js | Entorno de ejecución del backend. |
| Express | Framework para definir rutas, middleware y controladores HTTP. |
| TypeScript | Tipado estático y organización del código. |
| MySQL | Base de datos relacional persistente. |
| MikroORM | Mapeo de entidades, relaciones y operaciones con la base de datos. |
| JWT | Autenticación mediante tokens. |
| bcryptjs | Hash y verificación de contraseñas. |
| dotenv | Configuración de variables de entorno. |

## 10. Consideraciones finales

La API REST de Nexus Gym constituye la capa de comunicación entre el frontend y el backend del sistema.

A través de sus endpoints, permite realizar las operaciones de gestión del gimnasio, aplicar reglas de negocio, validar permisos de acceso y persistir la información en la base de datos.

La separación entre frontend, backend y base de datos permite mantener una arquitectura modular, donde cada componente cumple una responsabilidad específica dentro del sistema.

