const test = require('node:test');
const assert = require('node:assert/strict');
const search = require('./search');

test('a longer path can be cheaper', () => {
  const grid = [1, 5, 1, 1, 1, 1];
  assert.equal(search(grid, 3, 0, 2, 'BFS').cost, 6);
  for (const method of ['A*', 'Dijkstra']) {
    assert.deepEqual(search(grid, 3, 0, 2, method).path, [0, 3, 4, 5, 2]);
  }
});

test('edges do not wrap, and the starting cell costs nothing', () => {
  for (const method of ['A*', 'Dijkstra', 'BFS']) {
    assert.equal(search([0, 1, 1, 0], 2, 1, 2, method).cost, Infinity);
    assert.equal(search([1], 1, 0, 0, method).cost, 0);
  }
});

test('A* matches Dijkstra on 200 reproducible maps', () => {
  let seed = 42;
  for (let trial = 0; trial < 200; trial++) {
    const grid = Array.from({ length: 80 }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return [1, 0, 1, 5, 1][seed % 5];
    });
    grid[0] = grid[79] = 1;
    const result = search(grid, 10, 0, 79, 'A*');
    assert.equal(result.cost, search(grid, 10, 0, 79, 'Dijkstra').cost);
    assert.equal(new Set(result.visited).size, result.visited.length);
  }
});
