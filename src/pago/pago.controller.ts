import type { Request, Response, NextFunction } from 'express';
import { orm } from '../shared/db/orm.js';
import {
  manejarError,
  esFechaValida,
  hoyISO,
  sumarMeses,
} from '../shared/utils.js';
import { Membresia, EstadoMembresia } from '../membresia/membresia.entity.js';
import { RolUsuario } from '../usuario/usuario.entity.js';
import { Pago } from './pago.entity.js';

const em = orm.em;

// Listar todos los pagos
async function findAll(req: Request, res: Response) {
  try {
    const usuarioAutenticado = (req as any).usuario;
    const filtro =
      usuarioAutenticado.rol === RolUsuario.CLIENTE
        ? { membresia: { cliente: usuarioAutenticado.id } }
        : {};

    const pagos = await em.find(Pago, filtro, {
      populate: ['membresia'],
    });

    res.status(200).json({
      message: 'Pagos encontrados',
      data: pagos,
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Buscar un pago por membresía e idPago
async function findOne(req: Request, res: Response) {
  try {
    const membresiaId = Number(req.params.membresiaId);
    const idPago = Number(req.params.idPago);

    if (
      !Number.isSafeInteger(membresiaId) ||
      membresiaId <= 0 ||
      !Number.isSafeInteger(idPago) ||
      idPago <= 0
    ) {
      return res.status(400).json({
        message: 'Los identificadores deben ser números enteros positivos',
      });
    }

    const pago = await em.findOne(
      Pago,
      { idPago, membresia: { id: membresiaId } },
      { populate: ['membresia'] },
    );

    if (!pago) {
      return res.status(404).json({ message: 'Pago no encontrado' });
    }

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol === RolUsuario.CLIENTE &&
      pago.membresia.cliente.id !== usuarioAutenticado.id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para consultar pagos de otro cliente.',
      });
    }

    res.status(200).json({
      message: 'Pago encontrado',
      data: pago,
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Listar todas las cuotas/pagos de una membresía en orden
async function findByMembresia(req: Request, res: Response) {
  try {
    const membresiaId = Number(req.params.membresiaId);
    if (!Number.isSafeInteger(membresiaId) || membresiaId <= 0) {
      return res.status(400).json({
        message: 'El id de la membresía debe ser un entero positivo',
      });
    }

    const membresia = await em.findOne(
      Membresia,
      { id: membresiaId },
      { populate: ['cliente'] },
    );

    if (!membresia) {
      return res.status(404).json({ message: 'Membresía no encontrada' });
    }

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol === RolUsuario.CLIENTE &&
      membresia.cliente.id !== usuarioAutenticado.id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para consultar cuotas de otra membresía.',
      });
    }

    const pagos = await em.find(
      Pago,
      { membresia },
      { orderBy: { idPago: 'ASC' } },
    );

    return res.status(200).json({
      message: 'Pagos de la membresía encontrados',
      data: pagos,
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Crear un pago
async function add(req: Request, res: Response) {
  try {
    const datos = req.body.sanitizedInput;

    const membresia = await em.findOne(
      Membresia,
      { id: datos.membresiaId },
      { populate: ['plan', 'cliente'] },
    );
    if (!membresia) {
      return res.status(404).json({
        message: 'La membresía asociada no existe',
      });
    }

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol === RolUsuario.CLIENTE &&
      membresia.cliente.id !== usuarioAutenticado.id
    ) {
      return res.status(403).json({
        message:
          'No tenés permiso para registrar pagos en una membresía de otro cliente.',
      });
    }

    if (membresia.estadoMembresia === EstadoMembresia.CANCELADA) {
      return res.status(400).json({
        message: 'No se pueden registrar pagos para una membresía cancelada',
      });
    }

    const cuotasPendientes = await em.find(
      Pago,
      { membresia, fechaPago: null },
      { limit: 1 },
    );
    if (cuotasPendientes.length > 0) {
      return res.status(409).json({
        message:
          'La membresía ya tiene cuotas pendientes; se debe confirmar una cuota existente.',
      });
    }

    // Obtener el último número de pago de esa membresía.
    const ultimoPago = await em.find(
      Pago,
      { membresia },
      { orderBy: { idPago: 'DESC' }, limit: 1 },
    );

    const idPago = (ultimoPago[0]?.idPago ?? 0) + 1;

    const pago = em.create(Pago, {
      idPago,
      monto: membresia.plan.precio,
      metodoPago: datos.metodoPago,
      fechaLimitePago: datos.fechaLimitePago,
      fechaPago: null,
      membresia,
    });

    await em.flush();

    return res.status(201).json({
      message: 'Pago creado',
      data: pago,
    });
  } catch (error) {
    manejarError(res, error, {
      mensajeDuplicado:
        'No se pudo registrar el pago porque se registró otro pago para la misma membresía al mismo tiempo.',
      req,
    });
  }
}

//registrar que un pago fue abonado y guardar automáticamente la fecha en que se confirmó
async function confirmarPago(req: Request, res: Response) {
  try {
    const membresiaId = Number(req.params.membresiaId);
    const idPago = Number(req.params.idPago);

    if (
      !Number.isSafeInteger(membresiaId) ||
      membresiaId <= 0 ||
      !Number.isSafeInteger(idPago) ||
      idPago <= 0
    ) {
      return res.status(400).json({
        message: 'Los identificadores deben ser números enteros positivos',
      });
    }

    const pago = await orm.em.findOne(
      Pago,
      {
        idPago,
        membresia: { id: membresiaId },
      },
      { populate: ['membresia', 'membresia.plan'] },
    );

    if (!pago) {
      return res.status(404).json({ message: 'Pago no encontrado' });
    }

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol === RolUsuario.CLIENTE &&
      pago.membresia.cliente.id !== usuarioAutenticado.id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para confirmar pagos de otro cliente.',
      });
    }

    if (pago.membresia.estadoMembresia === EstadoMembresia.CANCELADA) {
      return res.status(409).json({
        message: 'No se puede confirmar un pago de una membresía cancelada',
      });
    }

    if (pago.fechaPago) {
      return res.status(409).json({
        message: 'El pago ya fue confirmado',
      });
    }

    const { metodoPago } = req.body ?? {};
    if (
      metodoPago !== undefined &&
      (typeof metodoPago !== 'string' ||
        metodoPago.trim().length === 0 ||
        metodoPago.trim().length > 50)
    ) {
      return res.status(400).json({
        message: 'El método de pago debe tener entre 1 y 50 caracteres',
      });
    }

    const hoy = hoyISO();
    pago.fechaPago = hoy;
    if (typeof metodoPago === 'string') {
      pago.metodoPago = metodoPago.trim();
    }

    // Al confirmar el pago, se habilita la membresía y su vigencia corre desde hoy
    if (pago.membresia.estadoMembresia === EstadoMembresia.PENDIENTE) {
      pago.membresia.estadoMembresia = EstadoMembresia.ACTIVA;
      pago.membresia.fechaInicio = hoy;
      pago.membresia.fechaFin = sumarMeses(
        hoy,
        Number(pago.membresia.plan.duracionEnMeses),
      );
    }

    await orm.em.flush();

    return res.status(200).json({
      message: 'Pago confirmado correctamente',
      data: pago,
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Actualizar un pago
async function update(req: Request, res: Response) {
  try {
    const membresiaId = Number(req.params.membresiaId);
    const idPago = Number(req.params.idPago);

    if (
      !Number.isSafeInteger(membresiaId) ||
      membresiaId <= 0 ||
      !Number.isSafeInteger(idPago) ||
      idPago <= 0
    ) {
      return res.status(400).json({
        message: 'Los identificadores deben ser números enteros positivos',
      });
    }

    const pago = await em.findOne(Pago, {
      idPago,
      membresia: { id: membresiaId },
    });

    if (!pago) {
      return res.status(404).json({ message: 'Pago no encontrado' });
    }

    if (pago.fechaPago) {
      return res.status(409).json({
        message:
          'No se puede modificar ni eliminar un pago que ya fue confirmado',
      });
    }

    const datos = req.body.sanitizedInput as Record<string, unknown>;

    // La membresía y el idPago identifican al pago y no se modifican.
    em.assign(pago, datos);
    await em.flush();

    res.status(200).json({
      message: 'Pago actualizado',
      data: pago,
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Eliminar un pago
async function remove(req: Request, res: Response) {
  try {
    const membresiaId = Number(req.params.membresiaId);
    const idPago = Number(req.params.idPago);

    if (
      !Number.isSafeInteger(membresiaId) ||
      membresiaId <= 0 ||
      !Number.isSafeInteger(idPago) ||
      idPago <= 0
    ) {
      return res.status(400).json({
        message: 'Los identificadores deben ser números enteros positivos',
      });
    }

    const pago = await em.findOne(Pago, {
      idPago,
      membresia: { id: membresiaId },
    });

    if (!pago) {
      return res.status(404).json({ message: 'Pago no encontrado' });
    }

    if (pago.fechaPago) {
      return res.status(409).json({
        message:
          'No se puede modificar ni eliminar un pago que ya fue confirmado',
      });
    }

    await em.remove(pago).flush();

    res.status(200).json({ message: 'Pago eliminado' });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Es para pagar en orden las próximas 'cantidadMeses' cuotas sin fechaPago.
async function abonarCuotas(req: Request, res: Response) {
  try {
    const membresiaId = Number(req.params.membresiaId);
    if (!Number.isSafeInteger(membresiaId) || membresiaId <= 0) {
      return res.status(400).json({
        message: 'El id de la membresía debe ser un entero positivo',
      });
    }

    const { cantidadMeses, metodoPago } = req.body ?? {};
    if (!Number.isSafeInteger(cantidadMeses) || cantidadMeses <= 0) {
      return res.status(400).json({
        message: 'La cantidad de meses a pagar debe ser un entero positivo',
      });
    }

    const metodoLimpio =
      typeof metodoPago === 'string' && metodoPago.trim().length > 0
        ? metodoPago.trim().slice(0, 50)
        : 'Mercado Pago (simulado)';

    const membresia = await em.findOne(
      Membresia,
      { id: membresiaId },
      { populate: ['cliente', 'plan'] },
    );
    if (!membresia) {
      return res.status(404).json({ message: 'Membresía no encontrada' });
    }

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol === RolUsuario.CLIENTE &&
      membresia.cliente.id !== usuarioAutenticado.id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para pagar cuotas de otro cliente.',
      });
    }

    if (membresia.estadoMembresia === EstadoMembresia.CANCELADA) {
      return res.status(409).json({
        message: 'No se pueden pagar cuotas de una membresía cancelada',
      });
    }

    const cuotasPendientes = await em.find(
      Pago,
      { membresia, fechaPago: null },
      { orderBy: { idPago: 'ASC' } },
    );

    if (cuotasPendientes.length === 0) {
      return res.status(409).json({
        message: 'La membresía ya no tiene cuotas pendientes',
      });
    }

    if (cantidadMeses > cuotasPendientes.length) {
      return res.status(400).json({
        message: `Solo podés pagar hasta ${cuotasPendientes.length} mes(es) pendiente(s)`,
      });
    }

    const hoy = hoyISO();
    const cuotasAbonadas = cuotasPendientes.slice(0, cantidadMeses);
    for (const cuota of cuotasAbonadas) {
      cuota.fechaPago = hoy;
      cuota.metodoPago = metodoLimpio;
    }

    if (membresia.estadoMembresia === EstadoMembresia.PENDIENTE) {
      membresia.estadoMembresia = EstadoMembresia.ACTIVA;
      membresia.fechaInicio = hoy;
      membresia.fechaFin = sumarMeses(hoy, Number(membresia.plan.duracionEnMeses));
    }

    await em.flush();

    const cuotasRestantes = cuotasPendientes.length - cuotasAbonadas.length;

    return res.status(200).json({
      message:
        cuotasRestantes === 0
          ? 'Pago confirmado. ¡No adeudás cuotas!'
          : `Se confirmaron ${cuotasAbonadas.length} cuota(s). Te faltan ${cuotasRestantes}.`,
      data: {
        membresia,
        cuotasAbonadas,
        cuotasPendientesRestantes: cuotasRestantes,
        noAdeudaCuotas: cuotasRestantes === 0,
      },
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Validar los datos recibidos
function sanitizePagoInput(req: Request, res: Response, next: NextFunction) {
  const body = req.body;
  const errores: string[] = [];
  const esPatch = req.method === 'PATCH';
  const esPost = req.method === 'POST';

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return res.status(400).json({
      message: 'Datos inválidos',
      errores: ['El cuerpo debe ser un objeto'],
    });
  }

  // Validar membresiaId: solo se recibe al crear un pago.
  if (esPost) {
    if (!Number.isSafeInteger(body.membresiaId) || body.membresiaId <= 0) {
      errores.push('El id de la membresía debe ser un entero positivo');
    }
  } else if (body.membresiaId !== undefined) {
    errores.push('No se puede cambiar la membresía de un pago');
  }

  // Al crear, el monto se obtiene del plan. Solo se recibe al actualizar.
  if (!esPost) {
    if (body.monto === undefined) {
      if (!esPatch) errores.push('El monto es obligatorio');
    } else if (
      typeof body.monto !== 'number' ||
      !Number.isFinite(body.monto) ||
      body.monto <= 0 ||
      body.monto > 99999999.99
    ) {
      errores.push('El monto debe ser un número mayor que cero');
    }
  }

  // Validar método de pago
  if (body.metodoPago === undefined) {
    if (!esPatch) errores.push('El método de pago es obligatorio');
  } else if (
    typeof body.metodoPago !== 'string' ||
    body.metodoPago.trim().length === 0 ||
    body.metodoPago.trim().length > 50
  ) {
    errores.push('El método de pago debe tener entre 1 y 50 caracteres');
  }

  // Validar fecha límite
  if (body.fechaLimitePago === undefined) {
    if (!esPatch) errores.push('La fecha límite de pago es obligatoria');
  } else if (
    typeof body.fechaLimitePago !== 'string' ||
    !esFechaValida(body.fechaLimitePago.trim())
  ) {
    errores.push('La fecha límite debe ser válida y tener formato YYYY-MM-DD');
  }

  //validar que el usuario no haya mandado una fecha arbitria en el JSON
  if (body.fechaPago !== undefined) {
    errores.push(
      'La fecha de pago se registra únicamente al confirmar el pago',
    );
  }

  if (errores.length > 0) {
    return res.status(400).json({
      message: 'Datos inválidos',
      errores,
    });
  }

  const datosLimpios: Record<string, unknown> = {};

  if (esPost) datosLimpios.membresiaId = body.membresiaId;

  if (!esPost && body.monto !== undefined) {
    datosLimpios.monto = body.monto.toFixed(2);
  }

  if (body.metodoPago !== undefined) {
    datosLimpios.metodoPago = body.metodoPago.trim();
  }

  if (body.fechaLimitePago !== undefined) {
    datosLimpios.fechaLimitePago = body.fechaLimitePago.trim();
  }

  if (Object.keys(datosLimpios).length === 0) {
    return res.status(400).json({
      message: 'No hay datos para modificar',
    });
  }

  req.body.sanitizedInput = datosLimpios;
  next();
}

export {
  findAll,
  findOne,
  findByMembresia,
  add,
  update,
  remove,
  confirmarPago,
  abonarCuotas,
  sanitizePagoInput,
};
