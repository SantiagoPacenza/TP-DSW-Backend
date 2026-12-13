import type { Request, Response, NextFunction } from 'express';
import { rateLimit } from 'express-rate-limit';

export const limitarReportesError = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 10,                // máximo 10 reportes por IP durante la ventana
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Se alcanzó el límite de reportes desde esta IP',
  },
});

export function obtenerOrigenesPermitidos(): string[] {
  const origenesLocales =
    process.env.NODE_ENV === 'production'
      ? []
      : ['http://localhost:5173', 'http://localhost:3000'];

  return [
    ...origenesLocales,
    process.env.FRONTEND_URL,
    ...(process.env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((origen) => origen.trim()),
  ].filter((origen): origen is string => Boolean(origen));
}

export function validarOrigenReporte(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const origen = req.get('origin');

  if (!origen || !obtenerOrigenesPermitidos().includes(origen)) {
    return res.status(403).json({
      message: 'Origen no autorizado',
    });
  }

  next();
}
