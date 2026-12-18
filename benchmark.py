"""Generate deterministic benchmark maps and cross-check two independent solvers."""
import argparse
import csv
import io
import pathlib
import random
import subprocess
import sys
import tempfile

SOURCE = pathlib.Path(__file__).with_name("routes.cpp")


def generate(size, seed):
    rng = random.Random(seed)
    cells = rng.choices(".#259", weights=[60, 22, 8, 7, 3], k=size**2)
    cells[0], cells[-1] = "S", "G"
    return "\n".join("".join(cells[i:i+size]) for i in range(0, len(cells), size))


def run(binary, grid):
    output = subprocess.run([binary], input=grid, capture_output=True, text=True, check=True)
    rows = list(csv.DictReader(io.StringIO(output.stdout)))
    astar, dijkstra, bfs = rows
    assert astar["cost"] == dijkstra["cost"]
    assert (bfs["cost"] == "-1") == (astar["cost"] == "-1")
    assert int(bfs["steps"]) <= int(astar["steps"])
    assert int(bfs["cost"]) >= int(astar["cost"])
    return rows


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--size", type=int, default=100)
    parser.add_argument("--runs", type=int, default=20)
    args = parser.parse_args()
    if not 2 <= args.size <= 1400 or args.runs < 1:
        parser.error("size must be 2..1400 and runs must be positive")
    with tempfile.TemporaryDirectory() as folder:
        binary = pathlib.Path(folder) / "routes"
        subprocess.run(["c++", "-std=c++17", "-O2", SOURCE, "-o", binary], check=True)
        assert [r["cost"] for r in run(binary, "S5G\n...")] == ["4", "4", "6"]
        assert run(binary, "#S\nG#")[0]["cost"] == "-1"
        for invalid in ("S..", "SSG", "S.\nG", "S?G"):
            assert subprocess.run([binary], input=invalid, text=True, capture_output=True).returncode == 1
        writer = csv.writer(sys.stdout)
        writer.writerow(["seed", "method", "steps", "cost", "explored", "microseconds"])
        for seed in range(args.runs):
            for row in run(binary, generate(args.size, seed)):
                writer.writerow([seed, *row.values()])


if __name__ == "__main__":
    main()
