// C++17 batch pathfinder. Input: rows of # . S G or digits 1-9.
#include <algorithm>
#include <chrono>
#include <cstdlib>
#include <iostream>
#include <queue>
#include <stdexcept>
#include <string>
#include <tuple>
#include <vector>
using namespace std;

struct Map {
    int width = 0, start = -1, goal = -1;
    vector<int> cost;
    explicit Map(istream& input) {
        string row;
        while (getline(input, row)) {
            if (!row.empty() && row.back() == '\r') row.pop_back();
            if (!width) width = row.size();
            if (!width || row.size() != size_t(width)) throw invalid_argument("ragged map");
            for (char c : row) {
                if (cost.size() >= 2000000) throw invalid_argument("map too large");
                if (c == 'S' || c == 'G') {
                    int& id = c == 'S' ? start : goal;
                    if (id != -1) throw invalid_argument("duplicate endpoint");
                    id = cost.size();
                } else if (c != '.' && c != '#' && (c < '1' || c > '9'))
                    throw invalid_argument("invalid cell");
                cost.push_back(c == '#' ? 0 : c >= '1' && c <= '9' ? c - '0' : 1);
            }
        }
        if (start < 0 || goal < 0) throw invalid_argument("expected S and G");
    }
    int distance(int a, int b) const {
        return abs(a / width - b / width) + abs(a % width - b % width);
    }
};

struct Result {
    int steps = -1, cost = -1, explored = 0;
};

Result solve(const Map& map, string method) {
    const bool bfs = method == "BFS";
    vector<int> best(map.cost.size(), 1000000000), parent(map.cost.size(), -1);
    using Entry = tuple<int, int, int, int>; // priority, insertion order, distance, cell
    priority_queue<Entry, vector<Entry>, greater<Entry>> heap;
    queue<Entry> fifo;
    int sequence = 0;
    auto push = [&](int i, int g) {
        best[i] = g;
        if (bfs) fifo.emplace(g, sequence++, g, i);
        else heap.emplace(g + (method == "A*" ? map.distance(i, map.goal) : 0),
                          sequence++, g, i);
    };
    push(map.start, 0);
    Result result;
    while (!fifo.empty() || !heap.empty()) {
        auto [priority, order, g, i] = bfs ? fifo.front() : heap.top();
        if (bfs) fifo.pop(); else heap.pop();
        if (best[i] != g) continue; // stale heap entry
        ++result.explored;
        if (i == map.goal) {
            result.steps = result.cost = 0;
            for (int n = i; n != map.start; n = parent[n]) {
                ++result.steps;
                result.cost += map.cost[n];
            }
            break;
        }
        for (int n : {i - map.width, i + map.width, i - 1, i + 1}) {
            if (n < 0 || n >= int(map.cost.size()) || !map.cost[n] || map.distance(i,n) != 1) continue;
            int next = g + (bfs ? 1 : map.cost[n]);
            if (next < best[n]) {
                parent[n] = i;
                push(n, next);
            }
        }
    }
    return result;
}

int main() try {
    Map map(cin);
    cout << "method,steps,cost,explored,microseconds\n";
    for (string name : {"A*", "Dijkstra", "BFS"}) {
        auto begin = chrono::steady_clock::now();
        auto r = solve(map, name);
        auto elapsed = chrono::duration_cast<chrono::microseconds>(chrono::steady_clock::now() - begin);
        cout << name << ',' << r.steps << ',' << r.cost << ',' << r.explored << ',' << elapsed.count() << '\n';
    }
} catch (const exception& error) {
    cerr << error.what() << '\n';
    return 1;
}
