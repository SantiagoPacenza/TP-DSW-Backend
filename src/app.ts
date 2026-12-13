import 'reflect-metadata';
import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { RequestContext } from '@mikro-orm/core';
import { orm, syncSchema, asegurarAdminInicial } from './shared/db/orm.js';
import { manejarError } from './shared/utils.js';
import { disciplinaRouter } from './disciplina/disciplina.routes.js';
import { usuarioRouter } from './usuario/usuario.routes.js';
import { planRouter } from './plan/plan.routes.js';
import { membresiaRouter } from './membresia/membresia.routes.js';
import { claseRouter } from './clase/clase.routes.js';
import { inscripcionRouter } from './inscripcion/inscripcion.routes.js';
import { solicitudRouter } from './solicitud/solicitud.routes.js';
import { rutinaRouter } from './rutina/rutina.routes.js';
import { categoriaRouter } from './categoria/categoria.routes.js';
import { ejercicioRouter } from './ejercicio/ejercicio.routes.js';
import { ejercicioRutinaRouter } from './ejercicioRutina/ejercicioRutina.routes.js';
import { pagoRouter } from './pago/pago.routes.js';
import { authRouter } from './auth/auth.routes.js';
import { erroresRouter } from './errors/error.routes.js';
import { limitarReportesError, obtenerOrigenesPermitidos, validarOrigenReporte } from './errors/error.middleware.js';


const app = express();

const allowedOrigins = obtenerOrigenesPermitidos();

app.use('/api/errores', (req, res, next) => {
  if (req.method !== 'POST') return next();

  return validarOrigenReporte(req, res, () =>
    limitarReportesError(req, res, next),
  );
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Permite peticiones sin cabecera Origin (ej. curl, healthchecks o servidor a servidor)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  }),
);



app.use(express.json());

// Debe ir después de los middlewares base y antes de las rutas y middlewares de negocio
app.use((_req, _res, next) => {
  RequestContext.create(orm.em, next);
});

app.use('/api/usuarios', usuarioRouter);
app.use('/api/disciplinas', disciplinaRouter);
app.use('/api/planes', planRouter);
app.use('/api/membresias', membresiaRouter);
app.use('/api/clases', claseRouter);
app.use('/api/inscripciones', inscripcionRouter);
app.use('/api/solicitudes', solicitudRouter);
app.use('/api/rutinas', rutinaRouter);
app.use('/api/categorias', categoriaRouter);
app.use('/api/ejercicios', ejercicioRouter);
app.use('/api/ejerciciosRutina', ejercicioRutinaRouter);
app.use('/api/pagos', pagoRouter);
app.use('/api/', authRouter);
app.use('/api/errores', erroresRouter);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// Manejador 404 para rutas inexistentes
app.use((_req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Middleware global de errores (ej: JSON malformado en el body)
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    return res
      .status(400)
      .json({ message: 'El formato del JSON enviado es inválido' });
  }
  return manejarError(res, err, { req });
});

/* ANTES
if (process.env.NODE_ENV !== 'test') {
  if (process.env.RUN_SYNC_SCHEMA === 'true' || process.env.NODE_ENV !== 'production') {
    await syncSchema();
  }
  await asegurarAdminInicial();
}*/

// AHORA
if (process.env.NODE_ENV !== 'test') {
  if (process.env.RUN_SYNC_SCHEMA === 'true') {
    await syncSchema();
  }
  await asegurarAdminInicial();
}

const port = Number(process.env.PORT) || 3000;

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Servidor escuchando en el puerto ${port}`);
  });
}

export { app };
