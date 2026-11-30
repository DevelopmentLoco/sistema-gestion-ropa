import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseId,
  requiredString,
  normalizeSaleItems
} from '../src/utils.js';

test('parseId acepta identificadores enteros positivos', () => {
  assert.equal(parseId('12'), 12);
});

test('parseId rechaza identificadores inválidos', () => {
  assert.throws(() => parseId('0'), { status: 400 });
  assert.throws(() => parseId('abc'), { status: 400 });
});

test('requiredString elimina espacios externos', () => {
  assert.equal(requiredString('  Renova  ', 'nombre'), 'Renova');
});

test('requiredString rechaza valores vacíos', () => {
  assert.throws(() => requiredString('   ', 'nombre'), { status: 400 });
});

test('normalizeSaleItems combina líneas repetidas del mismo producto y talla', () => {
  const result = normalizeSaleItems([
    { productId: 2, quantity: 1, talla: 'm' },
    { productId: 2, quantity: 2, talla: 'M' },
    { productId: 3, quantity: 1, talla: 'L' }
  ]);

  assert.deepEqual(result.items, [
    { productId: 2, quantity: 3, talla: 'M' },
    { productId: 3, quantity: 1, talla: 'L' }
  ]);

  assert.equal(result.quantitiesByProduct.get(2), 3);
});

test('normalizeSaleItems rechaza cantidades e identificadores inválidos', () => {
  assert.throws(() => normalizeSaleItems([]), { status: 400 });

  assert.throws(
    () => normalizeSaleItems([{ productId: 0, quantity: 1 }]),
    { status: 400 }
  );

  assert.throws(
    () => normalizeSaleItems([{ productId: 1, quantity: 0 }]),
    { status: 400 }
  );
});
