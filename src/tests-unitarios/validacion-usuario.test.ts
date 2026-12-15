import { describe, test, expect } from 'vitest';
import { esEmailValido, validarContrasenia } from '../shared/validaciones.js';

describe('Validacion de datos de usuario', () => {
  test('acepta emails validos y rechaza los mal formados', () => {
    // Casos válidos (incluso con espacios alrededor)
    expect(esEmailValido('ana@gimnasio.com')).toBe(true);
    expect(esEmailValido('  juan.perez@dominio.com.ar  ')).toBe(true);

    // Casos inválidos: sin @, sin dominio o con espacios en el medio
    expect(esEmailValido('correo-sin-arroba.com')).toBe(false);
    expect(esEmailValido('juan@')).toBe(false);
    expect(esEmailValido('juan @gimnasio.com')).toBe(false);
  });

  test('valida la longitud de la contrasena y rechaza solo espacios', () => {
    expect(validarContrasenia('ClaveSegura123')).toBeNull();
    expect(validarContrasenia('1234567')).toBe('corta');
    expect(validarContrasenia('        ')).toBe('vacia');
    expect(validarContrasenia('a'.repeat(73))).toBe('larga');
  });
});
