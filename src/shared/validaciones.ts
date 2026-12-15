// Función auxiliar que revisa si el correo tiene un formato válido (texto@dominio.algo)
export function esEmailValido(email: string): boolean {
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // .trim() quita espacios sobrantes al principio o al final antes de revisar
  return formatoEmail.test(email.trim());
}

export type ErrorValidacionContrasenia = 'vacia' | 'corta' | 'larga';

// Función auxiliar que revisa que la contraseña no sea solo espacios y tenga entre 8 y 72 caracteres
export function validarContrasenia(
  contrasenia: string,
): ErrorValidacionContrasenia | null {
  if (contrasenia.trim() === '') return 'vacia';
  if (contrasenia.length < 8) return 'corta';
  if (contrasenia.length > 72) return 'larga';
  return null;
}

// Verifica que disciplinaIds sea una lista de números enteros positivos (> 0) y sin repetidos
export function esListaDisciplinaIdsValida(
  disciplinaIds: unknown,
): disciplinaIds is number[] {
  // Si no es un arreglo (por ejemplo un texto o número suelto), se rechaza
  if (!Array.isArray(disciplinaIds)) return false;

  // Cada elemento debe ser número, entero y mayor que cero
  const todosSonEnterosPositivos = disciplinaIds.every(
    (id) => typeof id === 'number' && Number.isInteger(id) && id > 0,
  );

  // Al meterlo en un Set (que elimina repetidos), el tamaño debe seguir siendo igual
  const sinDuplicados = new Set(disciplinaIds).size === disciplinaIds.length;

  return todosSonEnterosPositivos && sinDuplicados;
}
