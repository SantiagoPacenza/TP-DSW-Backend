import type { Request, Response, NextFunction } from 'express';
import {
  leerId,
  manejarError,
  hoyISO,
  esFechaValida,
} from '../shared/utils.js';
import { Membresia, EstadoMembresia } from '../membresia/membresia.entity.js';
import { Pago } from '../pago/pago.entity.js';
import bcrypt from 'bcryptjs';
import { orm } from '../shared/db/orm.js';
import { Usuario, RolUsuario } from './usuario.entity.js';
import { Disciplina } from '../disciplina/disciplina.entity.js';

type EstadoClienteMembresia =
  | 'Canceló membresía'
  | 'Pendiente'
  | 'Adeuda cuotas'
  | 'Al día'
  | 'Sin membresía';

export interface ResumenCliente {
  usuarioId: number;
  estadoCliente: EstadoClienteMembresia;
  cuotasPendientes: number;
}

const em = orm.em;

function sanitizeUsuarioInput(req: Request, res: Response, next: NextFunction) {
  const body = req.body;
  const errores: string[] = [];
  const maxCaracteres: Record<string, number> = {
    nombre: 30,
    apellido: 30,
    nombreUsuario: 30,
    email: 100,
  };

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return res.status(400).json({
      message: 'Datos inválidos',
      errores: ['El cuerpo debe ser un objeto'],
    });
  }

  for (const campo of Object.keys(maxCaracteres)) {
    const valor = body[campo];

    if (valor === undefined) {
      if (req.method === 'POST' || req.method === 'PUT') {
        errores.push(`El campo ${campo} es obligatorio`);
      }
    } else if (typeof valor !== 'string' || valor.trim() === '') {
      errores.push(`El ${campo} debe ser un texto que no esté vacío`);
    } else if (valor.trim().length > maxCaracteres[campo]) {
      errores.push(
        `El ${campo} no puede tener más de ${maxCaracteres[campo]} caracteres`,
      );
    }
  }

  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof body.email === 'string' && !formatoEmail.test(body.email.trim())) {
    errores.push('El email no tiene un formato válido');
  }

  if (body.rol === undefined) {
    // El rol solo es obligatorio al crear el usuario; después es inmutable
    if (req.method === 'POST') errores.push('El rol es obligatorio');
  } else if (!Object.values(RolUsuario).includes(body.rol)) {
    errores.push(
      `El rol debe ser uno de: ${Object.values(RolUsuario).join(', ')}`,
    );
  }

  if (body.fechaNacimiento === undefined) {
    if (req.method !== 'PATCH') {
      errores.push('La fecha de nacimiento es obligatoria');
    }
  } else if (
    typeof body.fechaNacimiento !== 'string' ||
    !esFechaValida(body.fechaNacimiento)
  ) {
    errores.push(
      'La fecha de nacimiento debe ser válida y tener formato AAAA-MM-DD',
    );
  } else if (body.fechaNacimiento > hoyISO()) {
    errores.push('La fecha de nacimiento no puede ser en el futuro');
  }

  if (body.contrasenia === undefined) {
    if (req.method === 'POST') errores.push('La contraseña es obligatoria');
  } else if (typeof body.contrasenia !== 'string') {
    errores.push('La contraseña debe ser un texto');
  } else if (body.contrasenia.trim() === '') {
    errores.push('La contraseña no puede estar vacía ni ser solo espacios');
  } else if (body.contrasenia.length < 8) {
    errores.push('La contraseña debe tener al menos 8 caracteres');
  } else if (body.contrasenia.length > 72) {
    errores.push('La contraseña no puede tener más de 72 caracteres');
  }
  /*Agregué este último porque el algoritmo de bcrypt tiene un limite de 72byte
  Si se supera, puede ignorar parte de la contraseña y provocar que dos contraseñas 
  diferentes se consideren equivalentes
  */

  const tel = body.telefono;
  if (tel !== undefined && tel !== null && typeof tel !== 'string') {
    errores.push('El teléfono debe ser un texto');
  } else if (typeof tel === 'string' && tel.trim().length > 25) {
    errores.push('El teléfono no puede tener más de 25 caracteres');
  }

  if (errores.length > 0) {
    return res.status(400).json({ message: 'Datos inválidos', errores });
  }

  const datosLimpios: Record<string, unknown> = {
    rol: body.rol,
    nombre: body.nombre?.trim(),
    apellido: body.apellido?.trim(),
    fechaNacimiento: body.fechaNacimiento,
    nombreUsuario: body.nombreUsuario?.trim(),
    email: body.email?.trim().toLowerCase(),
    contrasenia: body.contrasenia,
    telefono:
      typeof body.telefono === 'string'
        ? body.telefono.trim() || null
        : body.telefono,
  };

  // Agregar contraseña solo si vino en el body (en PUT/PATCH, si se actualizan otros datos no viene y es undefined)
  if (body.contrasenia !== undefined) {
    datosLimpios.contrasenia = body.contrasenia;
  }

  Object.keys(datosLimpios).forEach((campo) => {
    if (datosLimpios[campo] === undefined) delete datosLimpios[campo];
  });

  if (Object.keys(datosLimpios).length === 0) {
    return res.status(400).json({ message: 'No hay datos para modificar' });
  }

  req.body.sanitizedInput = datosLimpios;
  next();
}

async function findAll(req: Request, res: Response) {
  try {
    const usuarios = await em.find(Usuario, {});
    res.status(200).json({ message: 'Usuarios encontrados', data: usuarios });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

async function findOne(req: Request, res: Response) {
  try {
    const id = leerId(req, res);
    if (id === null) return;

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol !== RolUsuario.ADMIN &&
      usuarioAutenticado.id !== id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para acceder a los datos de otro usuario.',
      });
    }

    const usuario = await em.findOne(Usuario, { id }, {
      populate: ['disciplinas'],
    });
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    res.status(200).json({ message: 'Usuario encontrado', data: usuario });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

async function add(req: Request, res: Response) {
  try {
    const datos = req.body.sanitizedInput;

    // Se guarda el hash de la contraseña, nunca el texto original
    datos.contrasenia = await bcrypt.hash(datos.contrasenia, 10);

    const usuario = em.create(Usuario, datos);
    await em.flush(); // Acá MySQL rechaza los duplicados (-> 409)
    res.status(201).json({ message: 'Usuario creado', data: usuario });
  } catch (error) {
    manejarError(res, error, {
      mensajeDuplicado: 'El nombre de usuario o el email ya está en uso',
      req,
    });
  }
}

// Sirve para PUT y PATCH
async function update(req: Request, res: Response) {
  try {
    const id = leerId(req, res);
    if (id === null) return;

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol !== RolUsuario.ADMIN &&
      usuarioAutenticado.id !== id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para modificar los datos de otro usuario.',
      });
    }

    const usuario = await em.findOne(Usuario, { id });
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const datos = req.body.sanitizedInput;

    // El rol de un usuario es inmutable una vez creado.
    // Si viene el mismo que ya tiene, se ignora (así un PUT con el objeto completo no falla).
    if (datos.rol !== undefined) {
      if (datos.rol !== usuario.rol) {
        return res.status(409).json({
          message: 'El rol de un usuario no se puede modificar',
        });
      }
      delete datos.rol;
    }

    // Solo se hashea si vino una contraseña nueva
    if (datos.contrasenia) {
      datos.contrasenia = await bcrypt.hash(datos.contrasenia, 10);
    }

    if (Object.keys(datos).length > 0) {
      em.assign(usuario, datos);
      await em.flush(); // 409 si nombreUsuario o email es el mismo que el de otro usuario
    }
    res.status(200).json({ message: 'Usuario actualizado', data: usuario });
  } catch (error) {
    manejarError(res, error, {
      mensajeDuplicado: 'El nombre de usuario o el email ya está en uso',
      req,
    });
  }
}

async function actualizarDisciplinas(req: Request, res: Response) {
  try {
    const id = leerId(req, res);
    if (id === null) return;

    const { disciplinaIds } = req.body ?? {};

    // Validar que llegue una lista de IDs válidos.
    if (
      !Array.isArray(disciplinaIds) ||
      !disciplinaIds.every(
        (id: unknown) =>
          typeof id === 'number' && Number.isInteger(id) && id > 0,
      ) ||
      new Set(disciplinaIds).size !== disciplinaIds.length
    ) {
      return res.status(400).json({
        message:
          'disciplinaIds debe ser una lista de IDs enteros positivos sin duplicados',
      });
    }

    // Buscar al usuario.
    const usuario = await em.findOne(Usuario, { id });

    if (!usuario) {
      return res.status(404).json({
        message: 'Usuario no encontrado',
      });
    }

    // Solo un entrenador puede tener disciplinas habilitadas.
    if (usuario.rol !== RolUsuario.ENTRENADOR) {
      return res.status(409).json({
        message:
          'Solo se pueden asignar disciplinas a un usuario con rol entrenador',
      });
    }

    // Buscar las disciplinas recibidas.
    const disciplinas = await em.find(Disciplina, {
      id: { $in: disciplinaIds },
    });

    // Comprobar que todas existan.
    if (disciplinas.length !== disciplinaIds.length) {
      return res.status(400).json({
        message: 'Una o más disciplinas no existen',
      });
    }

    // Reemplazar las disciplinas habilitadas del entrenador.
    usuario.disciplinas.set(disciplinas);

    // Guardar los cambios en la base de datos.
    await em.flush();

    return res.status(200).json({
      message: 'Disciplinas del entrenador actualizadas correctamente',
      data: {
        id: usuario.id,
        disciplinaIds: disciplinas.map((disciplina) => disciplina.id),
      },
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

// Se busca antes de borrar para poder responder 404 si no existe (getReference no avisa)
async function remove(req: Request, res: Response) {
  try {
    const id = leerId(req, res);
    if (id === null) return;

    const usuarioAutenticado = (req as any).usuario;
    if (
      usuarioAutenticado.rol !== RolUsuario.ADMIN &&
      usuarioAutenticado.id !== id
    ) {
      return res.status(403).json({
        message: 'No tenés permiso para eliminar la cuenta de otro usuario.',
      });
    }

    const usuario = await em.findOne(Usuario, { id });
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    await em.remove(usuario).flush();
    res.status(200).json({ message: 'Usuario eliminado' });
  } catch (error) {
    manejarError(res, error, {
      mensajeForeignKey:
        'No se puede eliminar el usuario porque tiene membresías, solicitudes, clases o rutinas asociadas',
      req,
    });
  }
}

// Calcula el estado de membresía y la cantidad de cuotas pendientes de cada cliente.
// 1. Busca todos los usuarios con rol 'cliente' y guarda sus IDs en un Set para filtrar rápido.
// 2. Trae las membresías ordenadas de la más reciente a la más antigua y se queda con la última de cada cliente.
// 3. Trae los pagos y cuenta cuántas cuotas de esas membresías no tienen fechaPago (siguen impagas).
// 4. Asigna el estado final a cada cliente:
//    - 'Sin membresía': nunca contrató ninguna.
//    - 'Canceló membresía': su última membresía está cancelada (no se le cuentan cuotas pendientes).
//    - 'Pendiente': su última membresía está pendiente de pago inicial.
//    - 'Adeuda cuotas': está activa y tiene al menos 1 cuota sin pagar.
//    - 'Al día': está activa y tiene 0 cuotas sin pagar.
async function calcularResumenClientes(): Promise<ResumenCliente[]> {
  const clientes = await em.find(Usuario, { rol: RolUsuario.CLIENTE });
  if (clientes.length === 0) {
    return [];
  }

  const idsClientesSet = new Set(clientes.map((c) => Number(c.id)));

  // Traemos membresías ordenadas de la más reciente a la más antigua
  const todasMembresias = await em.find(
    Membresia,
    {},
    { populate: ['cliente'], orderBy: { id: 'DESC' } },
  );

  const membresiasClientes = todasMembresias.filter((m) => {
    const idCli =
      typeof m.cliente === 'object' && m.cliente !== null
        ? Number(m.cliente.id)
        : Number(m.cliente);
    return idsClientesSet.has(idCli);
  });

  type MembresiaItem = (typeof membresiasClientes)[number];
  const ultimaMembresiaPorCliente = new Map<number, MembresiaItem>();

  for (const m of membresiasClientes) {
    const clienteId =
      typeof m.cliente === 'object' && m.cliente !== null
        ? Number(m.cliente.id)
        : Number(m.cliente);

    if (!ultimaMembresiaPorCliente.has(clienteId)) {
      ultimaMembresiaPorCliente.set(clienteId, m);
    }
  }

  const idsMembresiasSet = new Set(membresiasClientes.map((m) => Number(m.id)));
  const todosPagos =
    idsMembresiasSet.size > 0
      ? await em.find(Pago, {}, { populate: ['membresia'] })
      : [];

  const pendientesPorMembresia = new Map<number, number>();
  for (const pago of todosPagos) {
    const memId =
      typeof pago.membresia === 'object' && pago.membresia !== null
        ? Number(pago.membresia.id)
        : Number(pago.membresia);

    if (!idsMembresiasSet.has(memId)) continue;

    if (pago.fechaPago === null || pago.fechaPago === undefined) {
      pendientesPorMembresia.set(
        memId,
        (pendientesPorMembresia.get(memId) ?? 0) + 1,
      );
    }
  }

  return clientes.map((cliente) => {
    const clienteId = Number(cliente.id);
    const mem = ultimaMembresiaPorCliente.get(clienteId);

    if (!mem) {
      return {
        usuarioId: clienteId,
        estadoCliente: 'Sin membresía',
        cuotasPendientes: 0,
      };
    }

    if (mem.estadoMembresia === EstadoMembresia.CANCELADA) {
      return {
        usuarioId: clienteId,
        estadoCliente: 'Canceló membresía',
        cuotasPendientes: 0,
      };
    }

    const memId = Number(mem.id);
    const pendientes = pendientesPorMembresia.get(memId) ?? 0;

    if (mem.estadoMembresia === EstadoMembresia.PENDIENTE) {
      return {
        usuarioId: clienteId,
        estadoCliente: 'Pendiente',
        cuotasPendientes: pendientes,
      };
    }

    return {
      usuarioId: clienteId,
      estadoCliente: pendientes > 0 ? 'Adeuda cuotas' : 'Al día',
      cuotasPendientes: pendientes,
    };
  });
}

async function resumenClientes(req: Request, res: Response) {
  try {
    const data = await calcularResumenClientes();
    return res.status(200).json({
      message: 'Resumen de clientes obtenido correctamente',
      data,
    });
  } catch (error) {
    manejarError(res, error, { req });
  }
}

export {
  sanitizeUsuarioInput,
  findAll,
  findOne,
  add,
  update,
  remove,
  actualizarDisciplinas,
  resumenClientes,
};
