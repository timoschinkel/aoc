import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

type Coordinate = { x: number, y: number };
type Input = string[];

const UP = { x: 0, y: -1 };
const RIGHT = { x: 1, y: 0 };
const DOWN = { x: 0, y: 1 };
const LEFT = { x: -1, y: 0 };

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What are the total winnings?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    // const two = measure(() => part_two_hamiltonian(input));
    console.log('What are the new total winnings?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one(input: Input): number {
    // My idea; build a queue with points of interest, and inspect them one by one. A point of interest is a point where
    // we might be able to deduce the wiring for. The initial points of interest are the four corners of the grid, all
    // positions around obstructions and positions around known wiring.

    // A point of interest is a coordinate that has two (or three) known neighbors. This includes obstructions and
    // boundaries. That makes a corner a point of interest, as it has two known neighbors; boundaries.
    fill_missing_parts(input);
    return calculate_costs(input);
}

function fill_missing_parts(input: Input): void {
    const height = input.length;
    const width = input.length;

    const get = (x: number, y: number): string => {
        return input[y]?.[x] ?? '#';
    }

    const set = (x: number, y: number, value: string): void => {
        input[y] = input[y].substring(0, x) + value + input[y].substring(x + 1);
    }

    const get_wiring = (x: number, y: number): string | undefined => {
        const north_closed = ['#', 'L', 'J', '-'].includes(get(x, y - 1))
          ? true
          : (['|', 'F', '7'].includes(get(x, y - 1)) ? false : undefined);

        const east_closed = ['#', 'L', 'F', '|'].includes(get(x + 1, y))
          ? true
          : (['-', 'J', '7'].includes(get(x + 1, y)) ? false : undefined);

        const south_closed = ['#', 'F', '7', '-'].includes(get(x, y + 1))
          ? true
          : (['|', 'J', 'L'].includes(get(x, y + 1)) ? false : undefined);

        const west_closed = ['#', 'J', '7', '|'].includes(get(x - 1, y))
          ? true
          : (['-', 'F', 'L'].includes(get(x - 1, y)) ? false : undefined);

        // options for placement are 7, F, J, L, | and -
        // 7; closed north and east, open south and west
        if (north_closed && east_closed && !south_closed && !west_closed) {
            return '7';
        } else if (west_closed === false && south_closed === false) {
            return '7';
        }

        // F; closed north and west, open south and east
        else if (north_closed && !east_closed && !south_closed && west_closed) {
            return 'F';
        } else if (east_closed === false && south_closed === false) {
            return 'F';
        }

        // J; closed south and east, open north and west
        else if (!north_closed && east_closed && south_closed && !west_closed) {
            return 'J';
        } else if (north_closed === false && west_closed === false) {
            return 'J';
        }

        // L; closed south and west, open north and east
        else if (!north_closed && !east_closed && south_closed && west_closed) {
            return 'L';
        } else if (north_closed === false && east_closed === false) {
            return 'L';
        }

        // |; north and south explicitly open, OR east and west explicitly closed
        else if ((north_closed === false && south_closed === false) || (east_closed && west_closed)) {
            return '|';
        }

        // -; closed north and south, open east and west
        else if ((west_closed === false && east_closed === false) || (north_closed && south_closed)) {
            return '-';
        }

        return undefined;
    }

    const queue: Coordinate[] = [];
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (input[y][x] !== '.') continue;

            const wiring = get_wiring(x, y);
            if (wiring !== undefined) {
                set(x, y, wiring);
                if (get(x, y - 1) === '.') queue.push({ x, y: y - 1 });
                if (get(x + 1, y) === '.') queue.push({ x: x + 1, y });
                if (get(x, y + 1) === '.') queue.push({ x, y: y + 1 });
                if (get(x - 1, y) === '.') queue.push({ x: x - 1, y });
            }
        }
    }

    while (queue.length > 0) {
        const { x, y } = queue.shift()!;

        if (get(x, y) !== '.') {
            // Already known, skip.
            continue;
        }

        const wiring = get_wiring(x, y);
        if (wiring !== undefined) {
            set(x, y, wiring);
            if (get(x, y - 1) === '.') queue.push({ x, y: y - 1 });
            if (get(x + 1, y) === '.') queue.push({ x: x + 1, y });
            if (get(x, y + 1) === '.') queue.push({ x, y: y + 1 });
            if (get(x - 1, y) === '.') queue.push({ x: x - 1, y });
        } else {
            // cannot determine what to place, skip for now.
            continue;
        }
    }
}

function calculate_costs(state: Input, path: Record<string, string> = {}): number {
    let costs = 0;
    for (let y = 0; y < state.length; y++) {
        for (let x = 0; x < state[y].length; x++) {
            const value = path[`${x},${y}`] ?? state[y][x];
            if (value === '#' || value === '.') {
                continue;
            }

            const factor = 1 + x * 1000 + y;
            switch (value) {
                case '|':
                    costs += 2 * factor;
                    break;
                case '-':
                    costs += 3 * factor;
                    break;
                case 'F':
                    costs += 5 * factor;
                    break;
                case '7':
                    costs += 7 * factor;
                    break;
                case 'L':
                    costs += 11 * factor;
                    break;
                case 'J':
                    costs += 13 * factor;
                    break;
            }
        }
    }

    return costs;
}

function find_options(input: Input, north: string, east: string, south: string, west: string): string[] {
    let options = ['|', '-', 'F', '7', 'L', 'J'];
    if (['#', 'L', 'J', '-'].includes(north)) options = options.filter(option => option !== 'L' && option !== 'J' && option !== '|');
    else if (['|', 'F', '7'].includes(north)) options = options.filter(option => option !== 'F' && option !== '7' && option !== '-');
    if (['#', 'L', 'F', '|'].includes(east)) options = options.filter(option => option !== 'F' && option !== 'L' && option !== '-');
    else if (['-', 'J', '7'].includes(east)) options = options.filter(option => option !== 'J' && option !== '7' && option !== '|');
    if (['#', 'F', '7', '-'].includes(south)) options = options.filter(option => option !== '7' && option !== 'F' && option !== '|');
    else if (['|', 'J', 'L'].includes(south)) options = options.filter(option => option !== 'L' && option !== 'J' && option !== '-');
    if (['#', 'J', '7', '|'].includes(west)) options = options.filter(option => option !== '7' && option !== 'J' && option !== '-');
    else if (['-', 'F', 'L'].includes(west)) options = options.filter(option => option !== 'F' && option !== 'L' && option !== '|');

    return options;
}

function turn(direction: Coordinate, wiring: string): Coordinate {
    if (wiring === '|' || wiring === '-') return direction;

    if ((wiring === 'F' && direction.y === -1) || (wiring === '7' && direction.x === 1) || (wiring === 'L' && direction.x === -1) || (wiring === 'J' && direction.y === 1)) {
        // turn clockwise
        return { x: direction.y * -1, y: direction.x };
    }

    // turn counter-clockwise
    return { x: direction.y, y: direction.x * -1 };
}

function follow_path (input: Input, start: Coordinate, option: string, override: Record<string, string> = {}): Coordinate {
    let direction = ['F', 'L', '-'].includes(option)
      ? RIGHT
      : ['7', '|'].includes(option)
        ? DOWN
        : UP; // must be J

    let c = { x: start.x + direction.x, y: start.y + direction.y };
    while ((override[`${c.x},${c.y}`] ?? input[c.y]?.[c.x]) !== '.') {
        direction = turn(direction, override[`${c.x},${c.y}`] ?? input[c.y]?.[c.x]);

        c.x += direction.x;
        c.y += direction.y;
    }

    return c;
}

function get_path(input: Input, start: Coordinate, option?: string): Coordinate[] {
    let direction = ['F', 'L', '-'].includes(option ?? input[start.y][start.x])
      ? RIGHT
      : ['7', '|'].includes(option ?? input[start.y][start.x])
        ? DOWN
        : UP; // must be J

    const path: Coordinate[] = [];
    let c = { x: start.x + direction.x, y: start.y + direction.y };
    while (input[c.y]?.[c.x] !== '.') {
        direction = turn(direction, input[c.y][c.x]);

        c.x += direction.x;
        c.y += direction.y;
        path.push({ x: c.x, y: c.y });
    }

    return path;
}

function causes_closed_loop(input: Input, { x, y }: Coordinate, option: string): boolean {
    let options: string[];
    let end: Coordinate;

    if (input[y - 1]?.[x] === '.') {
        options = find_options(input, input[y - 2]?.[x], input[y - 1]?.[x + 1], option, input[y - 1]?.[x - 1]);
        if (options.length === 1) {
            end = follow_path(input, { x, y: y - 1 }, options[0], { [`${x},${y}`]: option });
            if (end.x === x && end.y === y - 1) {
                return true;
            }
        }
    }
    if (input[y]?.[x + 1] === '.') {
        options = find_options(input, input[y - 1]?.[x + 1], input[y]?.[x + 2], input[y + 1]?.[x + 1], option);
        if (options.length === 1) {
            end = follow_path(input, { x: x + 1, y }, options[0], { [`${x},${y}`]: option });
            if (end.x === x + 1 && end.y === y) {
                return true;
            }
        }
    }
    if (input[y + 1]?.[x] === '.') { // south is vacant
        options = find_options(input, option, input[y + 1]?.[x + 1], input[y + 2]?.[x], input[y + 1]?.[x - 1]);
        if (options.length === 1) {
            end = follow_path(input, { x, y: y + 1 }, options[0], { [`${x},${y}`]: option });
            if (end.x === x && end.y === y + 1) {
                return true;
            }
        }
    }
    if (input[y]?.[x - 1] === '.') {
        options = find_options(input, input[y - 1]?.[x - 1], option, input[y + 1]?.[x - 1], input[y]?.[x - 2]);
        if (options.length === 1) {
            end = follow_path(input, { x: x - 1, y }, options[0], {[`${x},${y}`]: option});
            if (end.x === x - 1 && end.y === y) {
                return true;
            }
        }
    }

    return false;
}

export function part_two(input: Input): number {
    // My first idea was to follow the path from the start until I reach an empty spot. I would check all the options
    // for that empty spot, fill it and continue. By using a DFS approach, I hoped this would allow me to find the
    // solution. And it worked for the example, and it worked for the larger example, but it did not work for the actual
    // input.
    // Again, Reddit came to the rescue. This post describes a way to modify the approach of part one to fill in the
    // empty spots: https://www.reddit.com/r/adventofcode/s/Cu6E2Vd932
    // In short; we focus on the empty spots that have exactly two options. We try one of the two and check if that
    // causes a closed loop. If that is the case, then this option cannot be valid, and thus the other option must be
    // the correct value for the spot.

    const get = (x: number, y: number): string => {
        return input[y]?.[x] ?? '#';
    }

    const set = (x: number, y: number, value: string): void => {
        input[y] = input[y].substring(0, x) + value + input[y].substring(x + 1);
    }

    let empty_spots: Coordinate[] = [];
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[y].length; x++) {
            if (input[y][x] === '.') {
                empty_spots.push({ x, y });
            }
        }
    }

    while (empty_spots.length > 0) {
        const still_empty_spots: Coordinate[] = [];

        for (let i = 0; i < empty_spots.length; i++) {
            const { x, y } = empty_spots[i];
            if (input[y][x] !== '.') {
                continue;
            }

            const options = find_options(input, get(x, y - 1), get(x + 1, y), get(x, y + 1), get(x - 1, y));
            if (options.length === 1) { // one option, place it!
                set(x, y, options[0]);
            } else if (options.length === 2) {
                // what if we place the first option?
                if (causes_closed_loop(input, {x, y}, options[0])) {
                    // the first options causes a closed loop, so there is no other option then to place the second
                    // option.
                    set(x, y, options[1]);
                } else if (causes_closed_loop(input, {x, y}, options[1])) {
                    // The second option causes a closed loop, so there is no other option then to place the first
                    // option.
                    set(x, y, options[0]);
                } else {
                    // Both options are valid, we cannot determine which one is correct. We will have to try again later.
                    still_empty_spots.push({ x, y });
                }
            } else {
                // More than two options, we cannot determine which one is correct. We will have to try again later.
                still_empty_spots.push({ x, y });
            }
        }

        if (still_empty_spots.length === empty_spots.length) {
            // We could not determine any new spots, so we are stuck. This should not happen with the input provided.
            throw new Error('Could not determine any new spots, we are stuck!');
        }

        empty_spots = still_empty_spots;
    }

    return calculate_costs(input);
}

export function parse(raw: string): Input {
    return raw.trim().split("\n").map(line => line.trim());
}

function print(input: Input, highlight?: Coordinate, path?: Record<string, string>): void {
    const unicode = (s: string): string => {
        if (!process.env.UNICODE) return s;

        return {
            F: '┌',
            '7': '┐',
            L: '└',
            J: '┘',
            '|': '│',
            '-': '─',
        }[s] ?? s;
    }

    for (let y = 0; y < input.length; y++) {
        let line = '';
        for (let x = 0; x < input[y].length; x++) {
            if (highlight && highlight.x === x && highlight.y === y) {
                line += `\x1b[31m${unicode(input[y][x])}\x1b[0m`;
            } else if (path && `${x},${y}` in path) {
                line += `\x1b[32m${unicode(path[`${x},${y}`] ?? input[y][x])}\x1b[0m`;
            } else if (!highlight && !path && input[y][x] === '.') {
                line += `\x1b[31m${input[y][x]}\x1b[0m`;
            } else {
                line += unicode(input[y][x]);
            }
        }
        console.log(line);
    }
    console.log('');
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
