import test from 'node:test';
import assert from 'node:assert/strict';
import { parseId, requiredString } from '../src/utils.js';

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
