import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

type Coordinate = { x: number; y: number };
type Grid = string[];
type Input = Grid[];

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What do you get if you multiply these values together?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What do you get if you multiply these values together?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one(input: Input): number {
    // This problem screams Breadth First Search (BFS), because every step has the same cost.
    // Solution is to run BFS for each robot in a grid and add up the steps. Then multiply the results per grid to get
    // the final answer.

    let result = 1;

    for (const grid of input) {
        result *= count_instructions(grid);
    }

    return result;
}

function count_instructions(grid: Grid): number {
    const robots: Coordinate[] = [];
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[y].length; x++) {
            if (grid[y][x] === '@') {
                robots.push({ x, y });
            }
        }
    }

    let instructions = 0;
    for (const robot of robots) {
        instructions += bfs(grid, robot);
    }

    return instructions;
}

function bfs(grid: Grid, start: Coordinate): number {
    const queue: Coordinate[] = [start];
    const distances: Record<string, number> = { [`${start.x},${start.y}`]: 0 };

    while (queue.length > 0) {
        const current = queue.shift()!; // BFS
        const distance = distances[`${current.x},${current.y}`]!;

        if (grid[current.y][current.x] === 'S') {
            return distances[`${current.x},${current.y}`];
        }

        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            const next: Coordinate = {x: current.x + dx, y: current.y + dy};
            if (grid[next.y]?.[next.x] === '.' && (distances[`${next.x},${next.y}`] === undefined || distances[`${next.x},${next.y}`] > distance + 1)) {
                // found a shorter path to this coordinate
                distances[`${next.x},${next.y}`] = distance + 1;
                queue.push(next);
            } else if (grid[next.y]?.[next.x] === 'S') {
                return distance + 1;
            }
        }
    }

    return 0;
}

export function part_two(input: Input): number {
    return 0;
}

export function parse(raw: string): Input {
    const lines = raw.trim().split("\n").map(line => line.trim());

    const grids: Input = [];
    let currentGrid: Grid = [];
    for (const line of lines) {
        if (line === '') {
            if (currentGrid.length > 0) {
                grids.push(currentGrid);
                currentGrid = [];
            }
        } else {
            currentGrid.push(line);
        }
    }
    if (currentGrid.length > 0) {
        grids.push(currentGrid);
    }

    return grids;
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
