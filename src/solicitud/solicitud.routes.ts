import { Router } from 'express';
import {
  sanitizeSolicitudInput,
  findAll,
  findOne,
  findByCliente,
  add,
  update,
  cambiarEstado, 
  remove,
} from './solicitud.controller.js';
import {
  verificarToken,
  isAdmin, 
  isAdminCliente,
  isAdminEntrenador,
} from '../auth/auth.middleware.js';

export const solicitudRouter = Router();

solicitudRouter.get('/', verificarToken, isAdminEntrenador, findAll);
solicitudRouter.get('/cliente/:clienteId', verificarToken, findByCliente);
solicitudRouter.get('/:id', verificarToken, findOne);
solicitudRouter.patch('/:id/estado', verificarToken, isAdmin, cambiarEstado);
solicitudRouter.post('/', verificarToken, isAdminCliente, sanitizeSolicitudInput, add);
solicitudRouter.put('/:id', verificarToken, isAdminEntrenador, sanitizeSolicitudInput, update);
solicitudRouter.patch('/:id', verificarToken, isAdminEntrenador, sanitizeSolicitudInput, update);
solicitudRouter.delete('/:id', verificarToken, isAdminCliente, remove);
