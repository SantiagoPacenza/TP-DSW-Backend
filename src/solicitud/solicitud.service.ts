import type { EntityManager } from '@mikro-orm/core';
import { Solicitud, EstadoSolicitud } from './solicitud.entity.js';
import { SolicitudEstadoHistorial } from './solicitudEstadoHistorial.entity.js';
import type { Usuario } from '../usuario/usuario.entity.js';

export function transicionarEstadoSolicitud(
  em: EntityManager,
  solicitud: Solicitud,
  estadoNuevo: EstadoSolicitud,
  actor: Usuario,
): boolean {
  if (solicitud.estado !== EstadoSolicitud.PENDIENTE) {
    return false;
  }

  em.create(SolicitudEstadoHistorial, {
    solicitud,
    estadoAnterior: solicitud.estado,
    estadoNuevo,
    actor,
    fechaCambio: new Date(),
  });

  solicitud.estado = estadoNuevo;
  return true;
}
