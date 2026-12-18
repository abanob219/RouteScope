# RouteScope

**Is the shortest route the cheapest?** On the example map, six extra steps cut the cost from 57 to 31. RouteScope lets you edit the terrain and replay how three algorithms reach that decision.

## Try it

Download the repository, unzip it and open **index.html** in a browser. No build, server or dependencies required.

1. Select **BFS** to see the direct route across the slow cells.
2. Switch to **A\*** and click **Replay**. Watch the search bend around the expensive region.
3. Draw a wall across the detour. Compare the updated costs, then choose **Example** to restore the map.

## Reference run

| Algorithm | Steps | Cost | Cells explored |
| --- | ---: | ---: | ---: |
| A* | 31 | 31 | 105 |
| Dijkstra | 31 | 31 | 340 |
| BFS | 25 | 57 | 306 |

Each move crosses one horizontal or vertical edge. Entering a normal cell costs 1 and entering a slow cell costs 5. The start is free. Explored cells include the goal. Counts depend on the map and tie order.

## Design

[search.js](search.js) returns a path, its actual terrain cost and the exploration order. [app.js](app.js) replays that trace independently of search speed.

- BFS processes a FIFO frontier and minimizes edge count.
- Dijkstra prioritizes accumulated cost.
- A* adds Manhattan distance. Each move changes that distance by at most one and costs at least one, so the heuristic is consistent.

The weighted searches scan a Set for the minimum priority. This keeps tie ordering deterministic and the code small for 390 cells. Worst-case time is O(V² + E) with O(V) auxiliary space. A binary heap would be a better fit for large maps.

## Verify

Run `node --test` with Node.js 18 or newer. The suite checks a weighted detour, unreachable goals, row boundaries, a zero-length path and agreement between A* and Dijkstra on 200 seeded maps.

## Native benchmark lab · C++17 and Python

Choose **Random** to generate terrain or **Export map** to transfer the current grid to the native engine. Run these commands in the project directory.

```sh
c++ -std=c++17 -O2 routes.cpp -o routes
./routes < ~/Downloads/terrain.txt
python3 benchmark.py --size 250 --runs 50 > results.csv
```

The standalone C++ engine uses a FIFO queue for BFS and a binary heap for A* and Dijkstra. Obsolete entries are skipped on removal. Weighted search takes O((V + E) log V) time on this grid. The browser retains its independent implementation for offline use.

Each text row has the same width. Use S and G once each, # for walls, dots for open ground and digits 1–9 for terrain costs. A result of -1 means unreachable. The Python harness compiles in a temporary directory, checks invalid maps and known solutions, then compares reachability, steps and costs across seeded trials. Timing includes solver allocation but excludes file parsing and process startup.
