# Testing del Backend – Nexus Gym

## 1. Qué es testing

Testing consiste en ejecutar pruebas repetibles para comprobar que partes del sistema se comportan como se espera. No reemplaza la prueba manual, pero ayuda a detectar regresiones al cambiar código.

## 2. Herramientas

- **Vitest:** runner y assertions para tests.
- **Supertest:** envía solicitudes HTTP a una app Express de prueba sin tener que levantar un puerto real.
- **jsonwebtoken:** genera tokens de prueba para comprobar middleware de autenticación.

## 3. Scripts

Desde la raíz del repositorio Backend:

```bash
npm test        # ejecuta Vitest una vez
npm run test:watch  # ejecuta Vitest en modo interactivo/watch
```

## 4. Tests presentes en el ZIP

| Archivo                                                 | Tipo             | Cobertura funcional documentada                                                                      |
| ------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------- |
| `src/tests-unitarios/auth.middleware.test.ts`           | Unitario         | Token ausente, token válido decodificado y acceso admin denegado a cliente.                          |
| `src/tests-unitarios/reglas-rol-usuario.test.ts`        | Unitario         | Impide cambio de rol y permite actualización cuando rol no cambia o no se envía.                     |
| `src/tests-unitarios/validacion-disciplinas.test.ts`    | Unitario         | Acepta IDs positivos sin repetidos; rechaza duplicados, negativos, cero y valores no array.          |
| `src/tests-unitarios/validacion-usuario.test.ts`        | Unitario         | Formato email y validación de contraseña (8–72 caracteres, no vacía/espacios).                       |
| `src/test-integracion/acceso-rutas.integracion.test.ts` | Integración HTTP | Ruta protegida devuelve 401 sin token; ruta admin devuelve 403 para cliente y 200 para admin válido. |

## 5. Cómo interpretar resultados

Vitest muestra el total de archivos de pruebas ejecutados y el resultado de cada test. Un resultado exitoso indica que las assertions del conjunto ejecutado pasaron. Si falla, revisar la salida para identificar test, línea y error. No afirmar que se probó toda la aplicación: la suite presente se concentra en validaciones, roles, autenticación y acceso a rutas.

## 6. Evidencias de la entrega

```markdown
![Ejecución de tests Backend](./evidencias/backend-testss.png)
```

................
