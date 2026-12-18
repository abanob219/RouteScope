const $ = selector => document.querySelector(selector);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const grid = Array(390).fill(1);
const start = 182, goal = 207;
const colors = { Open: '#1b2e3c', Wall: '#637786', Slow: '#b87938',
  Explored: '#236478', Route: '#62e5be' };
const methods = ['A*', 'Dijkstra', 'BFS'];
let selected = 0, results, timer;

for (const [label, color] of Object.entries(colors)) {
  $('footer').innerHTML += '<div><i style="background:' + color + '"></i>' + label + '</div>';
}

const cards = methods.map((name, index) => {
  const card = document.createElement('button');
  card.onclick = () => {
    selected = index;
    refresh();
  };
  $('section').append(card);
  return card;
});

function draw(count = Infinity) {
  const { visited, path } = results[selected];
  const seen = new Set(visited.slice(0, count));
  const route = new Set(count >= visited.length ? path : []);
  grid.forEach((value, i) => {
    const x = i % 30 * 50, y = Math.floor(i / 30) * 50;
    const endpoint = i === start || i === goal;
    ctx.fillStyle = endpoint ? '#f5faff' : route.has(i) ? colors.Route :
      seen.has(i) ? colors.Explored : value === 0 ? colors.Wall :
      value === 5 ? colors.Slow : colors.Open;
    ctx.fillRect(x, y, 46, 46);
    ctx.fillStyle = endpoint || route.has(i) ? '#10202b' : '#fff1c4';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(i === start ? 'S' : i === goal ? 'G' : value === 5 ? '5' : '', x + 15, y + 32);
  });
}

function refresh() {
  clearInterval(timer);
  results = methods.map(name => search(grid, 30, start, goal, name));
  cards.forEach((card, i) => {
    const { path, cost, visited } = results[i];
    const score = path.length ? (path.length - 1) + ' steps · cost ' + cost : 'No route';
    card.setAttribute('aria-pressed', i === selected);
    card.innerHTML = methods[i] + '<span>' + score + '</span><span>' + visited.length + ' explored</span>';
  });
  $('#note').textContent = !results[0].path.length ? 'No route. Erase a wall to reconnect the map.' :
    ['A* uses distance to the goal to guide the search.', 'Dijkstra expands the lowest-cost frontier first.',
     'BFS minimizes steps. Each slow cell still costs five.'][selected];
  draw();
}

function example() {
  grid.fill(1);
  for (let y = 2; y <= 10; y++) {
    for (const x of [8, 21]) if (y !== 6) grid[y * 30 + x] = 0;
  }
  for (let y = 4; y <= 8; y++) grid.fill(5, y * 30 + 11, y * 30 + 19);
  refresh();
}

function paint(event) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) * 30 / rect.width);
  const y = Math.floor((event.clientY - rect.top) * 13 / rect.height);
  const i = y * 30 + x;
  if (x < 0 || x >= 30 || y < 0 || y >= 13 || i === start || i === goal) return;
  grid[i] = Number($('select').value);
  refresh();
}
canvas.onpointerdown = event => {
  canvas.setPointerCapture(event.pointerId);
  paint(event);
};
canvas.onpointermove = event => {
  if (canvas.hasPointerCapture(event.pointerId)) paint(event);
};
$('#reset').onclick = example;
$('#clear').onclick = () => { grid.fill(1); refresh(); };
$('#play').onclick = () => {
  clearInterval(timer);
  let count = 0;
  timer = setInterval(() => {
    draw(count += 3);
    if (count >= results[selected].visited.length) clearInterval(timer);
  }, 22);
};
example();

$('#random').onclick = () => {
  for (let i = 0; i < grid.length; i++) {
    const chance = Math.random();
    grid[i] = chance < 0.2 ? 0 : chance < 0.4 ? 5 : 1;
  }
  grid[start] = grid[goal] = 1;
  refresh();
};

$('#export').onclick = () => {
  const cells = grid.map((v, i) => i === start ? 'S' : i === goal ? 'G' :
    v === 0 ? '#' : v === 1 ? '.' : '5');
  const file = document.createElement('a');
  file.download = 'terrain.txt';
  file.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(cells.join('').match(/.{30}/g).join('\n'));
  file.click();
};
