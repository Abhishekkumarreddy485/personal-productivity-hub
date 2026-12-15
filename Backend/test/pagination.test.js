const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePagination } = require('../utils/pagination');

test('parsePagination applies defaults and offsets', () => {
  assert.deepEqual(parsePagination({}), {
    page: 1,
    limit: 20,
    skip: 0,
  });
});

test('parsePagination clamps invalid values and limits', () => {
  assert.deepEqual(
    parsePagination({ page: '-2', limit: '999' }, { maxLimit: 50 }),
    { page: 1, limit: 50, skip: 0 }
  );
});

test('parsePagination calculates a bounded offset', () => {
  assert.deepEqual(parsePagination({ page: '3', limit: '10' }), {
    page: 3,
    limit: 10,
    skip: 20,
  });
});
