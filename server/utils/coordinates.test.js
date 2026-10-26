const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseCoordinatePair, hasValidCoordinates } = require('./coordinates');
const { clampPagination, isValidDate } = require('./pagination');

test('accepts valid Karachi coordinates', () => {
  assert.deepEqual(parseCoordinatePair({ lat: 24.8607, lng: 67.0011 }), {
    lat: 24.8607,
    lng: 67.0011,
  });
});

test('rejects out-of-range and non-numeric coordinates', () => {
  assert.equal(parseCoordinatePair({ lat: 91, lng: 67 }), null);
  assert.equal(parseCoordinatePair({ lat: 24, lng: 181 }), null);
  assert.equal(parseCoordinatePair({ lat: 'n/a', lng: 67 }), null);
  assert.equal(parseCoordinatePair(null), null);
  assert.equal(hasValidCoordinates({ coordinates: { lat: NaN, lng: 0 } }), false);
});

test('clamps pagination to safe bounds', () => {
  assert.deepEqual(clampPagination({ page: 0, limit: 500 }), { page: 1, limit: 100 });
  assert.deepEqual(clampPagination({ page: 2, limit: 10 }), { page: 2, limit: 10 });
});

test('validates date query values', () => {
  assert.equal(isValidDate('2024-01-01'), true);
  assert.equal(isValidDate('not-a-date'), false);
  assert.equal(isValidDate(undefined), true);
});
