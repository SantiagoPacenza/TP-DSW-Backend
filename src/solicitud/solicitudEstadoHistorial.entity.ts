import { Entity, Enum, ManyToOne, Property } from '@mikro-orm/core';
import { BaseEntity } from '../shared/db/baseEntity.entity.js';
import { Solicitud, EstadoSolicitud } from './solicitud.entity.js';
import type { Usuario } from '../usuario/usuario.entity.js';

@Entity()
export class SolicitudEstadoHistorial extends BaseEntity {
  @ManyToOne(() => Solicitud, { nullable: false })
  solicitud!: Solicitud;

  @Enum(() => EstadoSolicitud)
  estadoAnterior!: EstadoSolicitud;

  @Enum(() => EstadoSolicitud)
  estadoNuevo!: EstadoSolicitud;

  @ManyToOne(() => 'Usuario', { nullable: false })
  actor!: Usuario;

  @Property({ type: 'datetime', nullable: false })
  fechaCambio: Date = new Date();
}