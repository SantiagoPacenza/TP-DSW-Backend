# Entidades y relaciones – Nexus Gym

## 1. Concepto

Una entidad es una clase que representa un tipo de dato persistente del dominio. MikroORM utiliza sus metadatos para mapear instancias a tablas. Una clave primaria identifica un registro; las claves foráneas conectan registros relacionados. Las cardinalidades expresan cuántos registros de un lado pueden vincularse con el otro.

## 2. Entidades implementadas

| Entidad                       | Responsabilidad / atributos centrales                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Usuario`                     | Datos personales básicos, rol (`admin`, `cliente`, `entrenador`), nombreUsuario, email, contraseña hash, teléfono opcional. Hereda `id`, `createdAt`, `updatedAt`. |
| `Disciplina`                  | Nombre único y descripción opcional; relación con entrenadores.                                                                                                    |
| `Plan`                        | Nombre único, precio decimal, duración en meses, incluye clases grupales, descripción y activo.                                                                    |
| `Membresia`                   | Fechas de inicio/fin, estado (pendiente, activa, vencida, cancelada), cliente y plan.                                                                              |
| `Pago`                        | ID de pago por membresía, monto, método, fecha límite y fecha de pago opcional; clave primaria compuesta con membresía.                                            |
| `Clase`                       | Cupos, día de semana, horario de inicio/fin, disciplina y entrenador.                                                                                              |
| `Inscripcion`                 | Cliente, clase, fecha de inscripción y estado (activa/finalizada); clave compuesta cliente + clase + fecha.                                                        |
| `Solicitud`                   | Fecha, peso, masa muscular, altura, objetivo, lesiones previas opcionales, estado (pendiente/aprobada/rechazada), cliente.                                         |
| `Rutina`                      | Nombre, descripción, estado (activa/inactiva), entrenador y solicitud asociada única. Hereda timestamps.                                                           |
| `Categoria`                   | Nombre único para agrupar ejercicios. Hereda timestamps.                                                                                                           |
| `Ejercicio`                   | Nombre único, descripción opcional y categoría. Hereda timestamps.                                                                                                 |
| `EjercicioRutina`             | Ejercicio dentro de rutina: repeticiones, series, día (A-D), orden, rutina y ejercicio. Hereda timestamps; restricción única rutina+día+orden.                     |
| `ErrorEntity` (`errores_log`) | Registro de errores: fecha, origen (backend/frontend), tipo, mensaje, stack opcional y usuarioId opcional. No hereda BaseEntity.                                   |

## 3. Relaciones y reglas

- Usuario–Membresía: un cliente puede tener varias membresías; cada membresía tiene un cliente.
- Plan–Membresía: un plan puede estar asociado a varias membresías; cada membresía corresponde a un plan.
- Membresía–Pago: una membresía puede registrar varios pagos; cada pago pertenece a una membresía. Pago usa clave compuesta: `membresia` + `idPago`.
- Usuario–Inscripción: un cliente puede tener varias inscripciones; inscripción pertenece a un cliente.
- Clase–Inscripción: una clase puede tener varias inscripciones; inscripción pertenece a una clase. La inscripción tiene clave primaria compuesta cliente + clase + fechaInscripcion.
- Disciplina–Clase: una disciplina puede asociarse a varias clases; cada clase tiene una disciplina.
- Usuario entrenador–Clase: un entrenador puede dictar varias clases; cada clase tiene un entrenador.
- Usuario–Disciplina: relación muchos a muchos para disciplinas habilitadas a entrenadores.
- Usuario–Solicitud: un cliente puede tener varias solicitudes; cada solicitud pertenece a un usuario cliente.
- Solicitud–Rutina: una solicitud puede tener una rutina asociada; Rutina es el lado dueño de la relación uno a uno, con FK `solicitud_id` única y obligatoria.
- Usuario entrenador–Rutina: un entrenador puede crear/asignar varias rutinas; cada rutina tiene entrenador.
- Rutina–EjercicioRutina: una rutina tiene varios renglones de ejercicios; al borrar rutina se borran sus renglones.
- Ejercicio–EjercicioRutina: un ejercicio puede aparecer en múltiples renglones; un renglón usa un ejercicio. No se permite borrar ejercicios referenciados.
- Categoria–Ejercicio: una categoría agrupa varios ejercicios; ejercicio requiere categoría. No se permite borrar categoría referenciada.
- `ErrorEntity` es un registro de errores independiente de las relaciones de negocio descritas.

## 4. Diagrama entidad-relación

```mermaid
erDiagram
    USUARIO ||--o{ MEMBRESIA : cliente
    PLAN ||--o{ MEMBRESIA : contratado
    MEMBRESIA ||--o{ PAGO : registra
    USUARIO ||--o{ INSCRIPCION : cliente
    CLASE ||--o{ INSCRIPCION : recibe
    DISCIPLINA ||--o{ CLASE : clasifica
    USUARIO ||--o{ CLASE : entrenador_dicta
    USUARIO }o--o{ DISCIPLINA : entrenador_habilitado
    USUARIO ||--o{ SOLICITUD : cliente_solicita
    SOLICITUD ||--o| RUTINA : origina
    USUARIO ||--o{ RUTINA : entrenador_crea
    RUTINA ||--o{ EJERCICIORUTINA : contiene
    EJERCICIO ||--o{ EJERCICIORUTINA : se_usa
    CATEGORIA ||--o{ EJERCICIO : agrupa
```

> Mermaid representa de forma visual las relaciones de dominio. La inscripción tiene PK compuesta (`cliente`, `clase`, `fechaInscripcion`) y Pago tiene PK compuesta (`membresia`, `idPago`); la relación Solicitud–Rutina es uno a cero/uno según la solicitud pueda todavía no tener rutina, con FK obligatoria y única en Rutina. Ver las entidades para reglas exactas.

## 5. Entidad base

`BaseEntity` aporta `id` autogenerado, `createdAt` con fecha de creación y `updatedAt` que se inicializa y actualiza. La heredan Usuario, Disciplina, Plan, Membresía, Clase, Solicitud, Rutina, Categoría, Ejercicio y EjercicioRutina. Pago e ErrorEntity declaran su propia estructura y claves.

## 6. Estados

- Usuario: rol `admin`, `cliente`, `entrenador`.
- Membresía: `pendiente`, `activa`, `vencida`, `cancelada`.
- Clase: día semanal `lunes` a `domingo`.
- Inscripción: `activa`, `finalizada`.
- Solicitud: `pendiente`, `aprobada`, `rechazada`.
- Rutina: `activa`, `inactiva`.
- EjercicioRutina: día de plan `A`, `B`, `C`, `D` (no es día de semana).
- Error: origen `backend` o `frontend`.
