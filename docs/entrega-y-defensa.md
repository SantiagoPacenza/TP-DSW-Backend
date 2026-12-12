# Entrega, deploy y defensa – Nexus Gym

Este documento reúne los elementos externos al código que deben completarse para la presentación del TP. Los campos entre corchetes requieren datos reales; no son URLs ni credenciales existentes.

## 1. Repositorios y PR

- Backend repository: https://github.com/SantiagoPacenza/TP-DSW-Backend
- Frontend repository: https://github.com/german-a-rodriguez/TP-DSW-Frontend
- PR Backend: https://github.com/SantiagoPacenza/TP-DSW-Backend/pulls?q=is%3Apr+state%3Aclosed
- PR Frontend: https://github.com/german-a-rodriguez/TP-DSW-Frontend/pulls?q=is%3Apr+state%3Aclosed
- Proposal actualizada: https://github.com/SantiagoPacenza/TP-DSW-Sistema-Gestion-de-Gimnasio

## 2. URLs desplegadas

- Frontend: [https://dswtpfrontend.vercel.app/]
- Backend: [https://tp-dsw-backend-h9vm.onrender.com]
- Health check Backend: [https://tp-dsw-backend-h9vm.onrender.com/health]
- Base de datos: desplegada en TiDB Cloud.

## 3. Usuarios de demostración

Crear cuentas de prueba para los tres roles y completar únicamente credenciales de demo autorizadas para la defensa:

| Rol           | Email de demo | Password de demo |
| ------------- | ------------- | ---------------- |
| Administrador | [admin@gmail.com]   | [admin1234]      |
| Entrenador    | [completar]   | [completar]      |
| Cliente       | [completar]   | [completar]      |

Observación 1: un usuario de rol Entrenador se crea por sistema ingresando con el rol de Administrador.
Observación 2: un usuario de rol Cliente se crea por sistema a través del registro para clientes / lo crea el Administrador.

## 4. Video de funcionamiento y documentación con datos de prueba

- Video: https://drive.google.com/file/d/1XX4gar0GBjwfnPZdXFgV6l1ROde9tppk/view?t=0
- Contenido sugerido: introducción del sistema; rol administrador; rol cliente; rol entrenador; flujo de solicitud de rutina y asignación de rutina; cierre con tecnologías.
- Comprobar que audio, imagen, funcionalidades y datos de prueba se vean claramente.

- Documentación con datos de prueba: https://drive.google.com/file/d/1Ycs9ofzNDmRh52Fe36v80xkU0q9HA7rI/view
  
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
2. Mostrar landing pública y registro.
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
