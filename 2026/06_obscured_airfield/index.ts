import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);
type Coordinate = { x: number, y: number };
type Input = {
    wirings: Record<string, string[]>;
    one: Coordinate;
    two: Coordinate;
    three: Coordinate;
    target: string;
}

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }), process.argv[2] || 'example');

    const one = measure(() => part_one(input));
    console.log('What are the total winnings?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What are the new total winnings?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one({ wirings: input }: Input): number {
    // An optimized solution that I was "forced" to come up with after a coworker showed a sub 1ms solution...
    // A couple of optimizations:
    // 1. when we perform BFS, we don't actually need to find all distances. Once we encounter a corner, then we know
    //    the distance to the center. This is because the input is a square grid. That is a given for this puzzle, and
    //    we can use that to our advantage. Once we known the distance to the center, we don't need to continue the BFS
    //    for the other lights.
    // 2. Mapping all lights with the same distance to the center gives a diagonal from the two adjacent corners. If we
    //    perform a BFS from an adjacent corner we get a diagonal that crosses the first diagonal, exactly at the center
    //    light.
    // We can combine this; run a BFS from a corner, until we find the distance to the center. We grab the adjacent
    // corner, and run BFS from that corner. But this time we also pass the distance to the center, AND the distances
    // from the first BFS. Once we find a light that has the max distance AND is in the previous distances, then we
    // have found the center light. And we can return early.

    const bfs = (
      input: Record<string, string[]>,
      start: string,
      previous?: Record<string, number>,
      max_distance?: number
    ): Record<string, number>  => {
        const distances: Record<string, number> = {[start]: 0};
        const queue = [start];

        let max: undefined | number = undefined;

        while (queue.length > 0) {
            const current = queue.shift()!;
            const distance = distances[current]!;

            if (max === undefined && distance > 0 && input[current].length === 2) {
                max = distance; // we have found a corner, thus we know the dimensions of the grid, and thus can we stop after this distance.
            }

            if (max !== undefined && distance >= max) {
                return distances;
            }

            for (const target of input[current]) {
                if (distances[target] === undefined || distances[target] > distance + 1) {
                    distances[target] = distance + 1;

                    if (max_distance !== undefined && previous !== undefined && distance + 1 === max_distance && previous[target] === distance + 1) {
                        // Ladies & gentlemen, we got him!
                        return {
                            [target]: distance + 1
                        };
                    }

                    queue.push(target);
                }
            }
        }

        return distances;
    }

    const corners = Object.keys(input).filter((source) => input[source]?.length === 2);
    const distances = bfs(input, corners[0]);
    const distance_to_center = distances[corners[1]] ?? distances[corners[2]] ?? distances[corners[3]];

    // BFS from the adjacent corner
    const adjacent_corner = corners.find((corner) => distances[corner] === distance_to_center)!;
    const second = bfs(input, adjacent_corner, distances, distance_to_center);
    return parseInt(Object.keys(second)[0]);
}

export function part_one_original({ wirings: input }: Input): number {
    // first ensure a complete mapping
    for (const source of Object.keys(input)) {
        for (const target of input[source]) {
            if (!(target in input)) {
                input[target] = [];
            }
            if (!input[target].includes(source)) {
                input[target].push(source);
            }
        }
    }

    // now find the four potential corners, where there are only 2 wirings
    const corners = Object.keys(input).filter((source) => input[source]?.length === 2);

    // perform BFS from all four corners
    const distances = corners.map(corner => bfs(input, corner));

    // compare all results, and find the ID that has the same value in all BFS results
    for (let i = 1; i < Object.keys(input).length; i++) {
        const s = i.toString();
        if (distances[0][s] === distances[1][s] && distances[0][s] === distances[2][s] && distances[0][s] === distances[3][s]) {
            return i;
        }
    }

    return 0;
}

function bfs(input: Record<string, string[]>, start: string): Record<string, number> {
    const distances: Record<string, number> = { [start]: 0 };
    const queue = [start];

    let i = 0;
    while (queue.length > 0) {
        i++;
        const current = queue.shift()!;
        const distance = distances[current]!;

        for (const target of input[current]) {
            if (distances[target] === undefined || distances[target] > distance + 1) {
                distances[target] = distance + 1;
                queue.push(target);
            }
        }
    }

    return distances;
}

function build_grid(input: Input, start: string, option: number = 0): {grid: Record<string, Coordinate>, max: number} {
    let x = 0;
    let y = 0;
    let current = start;
    let direction = {x: 1, y: 0};

    const grid: Record<string, Coordinate> = {[start]: {x: 0, y: 0}};

    // We need to pick, we pick the first
    x += direction.x;
    y += direction.y;

    current = input.wirings[current][option];
    grid[current] = { x, y };

    let max = x;

    while (current !== undefined) {
        console.log('current', current, `(${x}, ${y})`, direction);
        if (x > max) max = x;

        // Fetch the available connections. This should be at most 2!
        const connections = input.wirings[current].filter(id => grid[id] === undefined);

        // console.log('connections', connections, input.wirings[current], grid);

        let debug = current === '15';
        if (debug) {
            console.log('current', current);
            console.log('connections', connections);
            console.log('unfiltered', input.wirings[current]);
        }

        if (connections.length === 0) {
            // we must have reached the end
            break;
        }

        x += direction.x;
        y += direction.y;

        if (connections.length === 1) {
            // console.log('Only one connection', connections);
            // We have found a corner! Or the center.
            grid[connections[0]] = { x, y };
            current = connections[0];
        }

        if (connections.length === 2) {
            // We need to decide, which of these two is on the edge
            if (debug) {
                console.log('current has 2 connections, we must identify the correct one', connections);
                console.log(connections[0], input.wirings[connections[0]], input.wirings[connections[0]].filter(id => grid[id] === undefined));
                console.log(connections[1], input.wirings[connections[1]], input.wirings[connections[1]].filter(id => grid[id] === undefined));
            }

            if (input.wirings[connections[0]].filter(id => grid[id] === undefined).length === 1) {
                grid[connections[0]] = { x, y };
                current = connections[0];
                direction = { x: direction.y * - 1, y: direction.x };
            } else if (input.wirings[connections[1]].filter(id => grid[id] === undefined).length === 1) {
                grid[connections[1]] = { x, y };
                current = connections[1];
                direction = { x: direction.y * - 1, y: direction.x };
            } else if (input.wirings[connections[0]].filter(id => grid[id] === undefined).length == 2) {
                grid[connections[0]] = { x, y };
                current = connections[0];
            } else {
                grid[connections[1]] = { x, y };
                current = connections[1];
            }
        }

        if (connections.length > 2) {
            console.log('Something is wrong!');
            console.log('current', current, connections, input.wirings[current]);
            console.log(input.wirings['360'])
            console.log(grid);
            break;
        }
        // console.log('current', current, input.wirings[current]);
        // break;

        if (grid['1'] !== undefined && grid['2'] !== undefined && grid['3'] !== undefined && grid[input.target] !== undefined) {
            // we have found the four relevant lights, we can exit early
            break;
        }

        if (debug) {
            process.exit(0);
        }
    }

    return {grid, max};
}

function build_grid_outside_in(input: Input, start: string, option: number = 0): {grid: Record<string, Coordinate>, max: number} {
    // We're going to build the outer edge first, and we are going to start at (0, 0).
    let coordinate = { x: 0, y: 0 };
    let current = start;
    let direction = {x: 1, y: 0}; // we're walking right

    const grid: Record<string, Coordinate> = {};
    const lookup: Record<string, string> = {}

    const is_edge = (id: string): boolean => input.wirings[id]?.length === 3;
    const is_corner = (id: string): boolean => input.wirings[id]?.length === 2;
    const add_to_grid = (id: string, coord: Coordinate): void => {
        grid[id] = coord;
        lookup[`${coord.x},${coord.y}`] = id;
    }

    add_to_grid(start, coordinate);

    let max = 0;
    let previous = current;
    current = input.wirings[current][option];

    while (current !== undefined) {
        if (grid[current] !== undefined) {
            break;
        }

        // update coordinate, and mark current in the grid
        coordinate = { x: coordinate.x + direction.x, y: coordinate.y + direction.y };
        add_to_grid(current, coordinate);

        // update max
        if (coordinate.x > max) max = coordinate.x;

        if (is_corner(current)) {
            direction = { x: direction.y * -1, y: direction.x };
        }

        // find the next
        const connections = input.wirings[current].filter(id => id !== previous);

        if (is_edge(connections[0]) || is_corner(connections[0])) {
            previous = current;
            current = connections[0];
        } else if (is_edge(connections[1]) || is_corner(connections[1])) {
            previous = current;
            current = connections[1];
        } else {
            throw new Error('Neither corner nor edge found');
        }
    }

    // Now we are going to fill the inside of the grid. We iterate from the top-left over every row. Per light we can
    // determine which of the connections is available. That must be the connection downward.

    for (let y = 0; y < max - 1; y++) {
        for (let x = 1; x < max; x++) {
            const id = lookup[`${x},${y}`];
            // find the remaining connection
            const connections = input.wirings[id].filter(id => grid[id] === undefined);
            if (connections.length !== 1) {
                throw new Error(`Connection ${id} not found.`);
            }

            add_to_grid(connections[0], {x, y: y + 1});

            if (grid['1'] !== undefined && grid['2'] !== undefined && grid['3'] !== undefined && grid[input.target] !== undefined) {
                // we have found the four relevant lights, we can exit early
                return { grid, max };
            }
        }
    }

    return { grid, max };
}

function solve_via_rotation(input: Input): Coordinate {
    // find corners
    const corners = Object
      .entries(input.wirings)
      .filter(([id, connections]) => connections.length === 2)
      .map(([id]) => id);

    // pick one corner, assume it is (0,0) and build the rest by constructing the outer rim; the corner has only two
    // neighbors, we pick one, and we continue with finding the neighbor with three connections, until we find the
    // opposite corner. When we complete the outer rim, the last light only has on connection left. We use this
    // connection to build the next inner ring. While we do that we keep track of the locations of 1, 2 and 3.

    for (let attempt = 1; attempt >= 0; attempt--) {
        const {grid, max} = build_grid_outside_in(input, corners[0], attempt);

        // console.log('1', grid['1']);
        // console.log('2', grid['2']);
        // console.log('3', grid['3']);

        // Now we make the translation one the known coordinates, to try and match
        let one = grid['1'];
        let two = grid['2'];
        let three = grid['3'];
        let target = grid[input.target];

        for (let i = 0; i < 4; i++) {
            // Calculate the transformation parameters
            const dx = input.one.x - one.x;
            const dy = input.one.y - one.y;

            // console.log('dx, dy', dx, dy);
            // console.log('one', one.x + dx, one.y + dy);
            // console.log('two', two.x + dx, two.y + dy);
            // console.log('three', three.x + dx, three.y + dy);
            // console.log('target', target.x + dx, target.y + dy);

            // apply the same operation to 2, and see if the coordinates match
            if (two.x + dx === input.two.x && two.y + dy === input.two.y
              && three.x + dx === input.three.x && three.y + dy === input.three.y) {
                // We found the solution!
                return { x: target.x + dx, y: target.y + dy };
            } else {
                // We did not find the solution, we rotate clockwise and try again
                one = { x: max - one.y, y: one.x };
                two = { x: max - two.y , y: two.x };
                three = { x: max - three.y, y: three.x };
                target = { x: max - target.y, y: target.x };
            }
        }
    }

    return { x: 0, y: 0 };
}

export function part_two(input: Input): string {
    // Due to the mutability of my code we don't need to complete the mapping.

    // I needed some help from Reddit for this one. As often is the case one of the visualizations on Reddit pointed me
    // into the right location.
    // My initial plan was to use triangulation; determine the shortest path from the three known light coordinates and
    // the target light. Then all you need to do is find the coordinate where the three radii meet. However, because we
    // are working with a square grid system we find multiple candidates. Not for the example input of course, but for
    // my actual input I found 7. As I could not find a way to bring this down reliably I went with a different approach.
    //
    // We know the corners - those are the lights that have exactly 2 connections. Starting with one corner we can build
    // up the grid on a relative coordinate system; the starting corners starts as (0, 0). Once we construct the entire
    // grid - technically we can stop when we find the coordinates of all four relevant lights - we can check the result
    // with the coordinates given. By checking the coordinate in the grid with the coordinate from the assignment we
    // find ourselves a transform formula. We apply the same formula to the other two knowns, and if they match we also
    // apply the formula on the target. If they don't match we rotate the grid clockwise. Keep in mind, we only need to
    // rotate the known lights! We rotate a maximum of four times. If we have not found the right orientation then we
    // need to build the grid again, but this time we start with the other connection of our starting corner. Check,
    // and rotate if needed. Somewhere in these rotations you should find the correct orientation.

    const solution = solve_via_rotation(input);
    return `${solution.x},${solution.y}`;
}

export function parse(raw: string, file?: string): Input {
    const wirings = raw
      .trim()
      .split("\n")
      .map(line => line.trim())
      .reduce((carry, item) => {
        const [source, targets] = item.split('-');
        carry[source] = targets.split(',');
        return carry;
    }, {} as Record<string, string[]>);

    // Make the mapping complete
    for (const source of Object.keys(wirings)) {
        for (const target of wirings[source]) {
            if (!(target in wirings)) {
                wirings[target] = [];
            }
            if (!wirings[target].includes(source)) {
                wirings[target].push(source);
            }
        }
    }

    return file === 'example'
        ? { wirings, one: { x: 11, y: 20 }, two: { x: 10, y: 22 }, three: { x: 12, y: 20 }, target: '7'}
        : { wirings, one: { x: 47, y: 30 }, two: { x: 29, y: 59 }, three: { x: 56, y: 35 }, target: '2026'}
}
