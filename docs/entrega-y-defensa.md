# Entrega, deploy y defensa – Nexus Gym

Este documento reúne los elementos externos al código que deben completarse para la presentación del TP. Los campos entre corchetes requieren datos reales; no son URLs ni credenciales existentes.

## 1. Repositorios y PR

- Backend repository: https://github.com/SantiagoPacenza/TP-DSW-Backend
- Frontend repository: https://github.com/german-a-rodriguez/TP-DSW-Frontend
- PR Backend: https://github.com/SantiagoPacenza/TP-DSW-Backend/pulls?q=is%3Apr+state%3Aclosed
- PR Frontend: https://github.com/german-a-rodriguez/TP-DSW-Frontend/pulls?q=is%3Apr+state%3Aclosed
- Proposal actualizada: https://github.com/SantiagoPacenza/TP-DSW-Sistema-Gestion-de-Gimnasio

## 2. URLs desplegadas

- Frontend: [completar URL de deploy]
- Backend: [completar URL de deploy]
- Health check Backend: [URL backend]/health (confirmar luego del deploy)
- Base de datos: proveedor y nombre del servicio, sin incluir credenciales.

## 3. Usuarios de demostración

Crear cuentas de prueba para los tres roles y completar únicamente credenciales de demo autorizadas para la defensa:

| Rol           | Email de demo | Password de demo |
| ------------- | ------------- | ---------------- |
| Administrador | [completar]   | [completar]      |
| Entrenador    | [completar]   | [completar]      |
| Cliente       | [completar]   | [completar]      |

## 4. Video de funcionamiento

- Video: https://drive.google.com/file/d/1XX4gar0GBjwfnPZdXFgV6l1ROde9tppk/view?t=0
- Contenido sugerido: introducción del sistema; rol administrador; rol cliente; rol entrenador; flujo de solicitud de rutina y asignación de rutina; cierre con tecnologías.
- Comprobar que audio, imagen, funcionalidades y datos de prueba se vean claramente.

## 5. Evidencia de testing

- Backend: `npm test`; captura del resultado final en `docs/evidencias/`.
- Frontend unitario: `npm run test`; captura.
- E2E login/navigation: `npm run test:e2e:login`; captura.
- E2E creación: `npm run test:e2e:crear`; captura.
- E2E eliminación: `npm run test:e2e:eliminar`; captura. Ejecutar creación antes de eliminación porque eliminación depende del entrenador de test creado.

## 6. Contacto de defensa

- Responsable: Germán Rodríguez
- Email/contacto: germanrodriguez.ros@gmail.com
- Integrantes: Santiago Pacenza, Juan Pablo Cisneros, Germán Rodríguez

## 7. Guion de demo recomendado

1. Abrir URL del Frontend.
2. Mostrar landing pública y registro (sin crear cuentas innecesarias en vivo).
3. Login como administrador: gestión de usuarios, planes, disciplinas, membresías, clases, solicitudes y rutinas.
4. Login como cliente: dashboard, solicitud de rutina, rutinas, membresías y clases.
5. Login como entrenador: solicitudes, rutinas, categorías, ejercicios y clases.
6. Mostrar un caso de uso completo con datos de demo, preferentemente solicitud → rutina asignada.
7. Cerrar con breve explicación de arquitectura Frontend/API/Backend/MySQL y tests.

## 8. Checklist

- [ ] Repositorios correctos y accesibles.
- [ ] PRs enlazados en proposal.
- [ ] README de instalación probado desde entorno limpio.
- [ ] Documentación Markdown en `docs/` de cada repo.
- [ ] Diagramas revisados contra código.
- [ ] Evidencias de testing guardadas.
- [ ] Backend deploy verificado.
- [ ] Frontend deploy verificado y conectado al Backend publicado.
- [ ] Cuentas de demo disponibles para los tres roles.
- [ ] Video terminado y revisado.
- [ ] Contacto de defensa definido.
- [ ] Equipo preparado para explicar decisiones y código.
