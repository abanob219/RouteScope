// Each cell stores its entry cost. Zero marks an impassable wall.
function search(grid, width, start, goal, algorithm) {
  const distance = Array(grid.length).fill(Infinity);
  const parent = Array(grid.length);
  const visited = [];
  const frontier = new Set([start]);
  distance[start] = 0;

  function priority(i) {
    if (algorithm !== 'A*') return distance[i];
    const dx = Math.abs(i % width - goal % width);
    const dy = Math.abs(Math.floor(i / width) - Math.floor(goal / width));
    return distance[i] + dx + dy;
  }

  while (frontier.size) {
    let current;
    // Stable insertion order breaks ties. BFS uses the Set as a FIFO queue.
    for (const i of frontier) {
      if (current === undefined || priority(i) < priority(current)) current = i;
      if (algorithm === 'BFS') break;
    }
    frontier.delete(current);
    visited.push(current);
    if (current === goal) {
      const path = [goal];
      while (current !== start) {
        current = parent[current];
        path.push(current);
      }
      const cost = path.slice(0, -1).reduce((sum, i) => sum + grid[i], 0);
      return { visited, path: path.reverse(), cost };
    }

    const neighbors = [current - width, current + width];
    if (current % width) neighbors.push(current - 1);
    if (current % width < width - 1) neighbors.push(current + 1);
    for (const next of neighbors) {
      if (!grid[next]) continue;
      const candidate = distance[current] + (algorithm === 'BFS' ? 1 : grid[next]);
      if (candidate >= distance[next]) continue;
      parent[next] = current;
      distance[next] = candidate;
      frontier.add(next);
    }
  }
  return { visited, path: [], cost: Infinity };
}

if (typeof module !== 'undefined') module.exports = search;
