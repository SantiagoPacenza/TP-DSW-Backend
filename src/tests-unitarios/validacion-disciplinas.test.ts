import { describe, test, expect } from 'vitest';
import { esListaDisciplinaIdsValida } from '../shared/validaciones.js';

describe('Validacion de asignacion de disciplinas a entrenador', () => {
  test('acepta IDs enteros positivos sin repetir', () => {
    // Lista válida con varios IDs y lista vacía (quitar/dejar sin disciplinas)
    expect(esListaDisciplinaIdsValida([1, 2, 3])).toBe(true);
    expect(esListaDisciplinaIdsValida([])).toBe(true);
  });

  test('rechaza duplicados, valores no positivos y datos que no sean arrays', () => {
    expect(esListaDisciplinaIdsValida([1, 1, 2])).toBe(false);
    expect(esListaDisciplinaIdsValida([0, 2])).toBe(false);
    expect(esListaDisciplinaIdsValida([-5, 3])).toBe(false);
    expect(esListaDisciplinaIdsValida([1.5, 2])).toBe(false);
    expect(esListaDisciplinaIdsValida('1,2,3')).toBe(false);
    expect(esListaDisciplinaIdsValida(null)).toBe(false);
  });
});
