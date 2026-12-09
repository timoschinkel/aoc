import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

type Coordinate = { x: number, y: number };
type Input = string[];

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What are the total winnings?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What are the new total winnings?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one(input: Input): number {
    // My idea; build a queue with points of interest, and inspect them one by one. A point of interest is a point where
    // we might be able to deduce the wiring for. The initial points of interest are the four corners of the grid, all
    // positions around obstructions and positions around known wiring.

    // A point of interest is a coordinate that has two (or three) known neighbors. This includes obstructions and
    // boundaries. That makes a corner a point of interest, as it has two known neighbors; boundaries.

    const height = input.length;
    const width = input.length;

    const get = (x: number, y: number): string => {
        return input[y]?.[x] ?? '#';
    }

    const set = (x: number, y: number, value: string): void => {
        input[y] = input[y].substring(0, x) + value + input[y].substring(x + 1);
    }

    const is_point_of_interest = (x: number, y: number): boolean => {
        let known = 0;
        if (get(x, y - 1) !== '.') known++; // up
        if (get(x + 1, y) !== '.') known++; // right
        if (get(x, y + 1) !== '.') known++; // down
        if (get(x - 1, y) !== '.') known++; // left

        return known >= 2;
    }

    const queue: Coordinate[] = [];
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (is_point_of_interest(x, y)) {
                queue.push({ x, y });
            }
        }
    }

    while (queue.length > 0) {
        const { x, y } = queue.shift()!;

        if (get(x, y) !== '.') {
            // Already known, skip.
            continue;
        }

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
            set(x, y, '7');
        }

        else if (west_closed === false && south_closed === false) {
            set(x, y, '7');
        }

        // F; closed north and west, open south and east
        else if (north_closed && !east_closed && !south_closed && west_closed) {
            set(x, y, 'F');
        }

        else if (east_closed === false && south_closed === false) {
            set(x, y, 'F');
        }

        // J; closed south and east, open north and west
        else if (!north_closed && east_closed && south_closed && !west_closed) {
            set(x, y, 'J');
        }

        else if (north_closed === false && west_closed === false) {
            set(x, y, 'J');
        }

        // L; closed south and west, open north and east
        else if (!north_closed && !east_closed && south_closed && west_closed) {
            set(x, y, 'L');
        }

        else if (north_closed === false && east_closed === false) {
            set(x, y, 'L');
        }

        // |; north and south explicitly open, OR east and west explicitly closed
        else if ((north_closed === false && south_closed === false) || (east_closed && west_closed)) {
            set(x, y, '|');
        }

        // -; closed north and south, open east and west
        else if ((west_closed === false && east_closed === false) || (north_closed && south_closed)) {
            set(x, y, '-');
        }

        else {
            // cannot determine what to place, skip for now.
            continue;
        }

        // We have placed something, so we need to check the neighbors to see if they have become points of interest.
        // If that's the case, then we can add them to the queue.
        //print(input, {x, y});

        if (!north_closed && is_point_of_interest(x, y - 1)) {
            // console.log('North is a point of interest', { x, y: y - 1 });
            queue.push({x, y: y - 1});
        }
        if (!east_closed && is_point_of_interest(x + 1, y)) {
            // console.log('East is a point of interest', { x: x + 1, y });
            queue.push({ x: x + 1, y });
        }
        if (!south_closed && is_point_of_interest(x, y + 1)) {
            // console.log('South is a point of interest', { x, y: y + 1 });
            queue.push({ x, y: y + 1 });
        }
        if (!west_closed && is_point_of_interest(x - 1, y)) {
            // console.log('West is a point of interest', { x: x - 1, y });
            queue.push({ x: x - 1, y });
        }
    }

    //print(input);

    // We've constructed the board, now we need to calculate the costs
    let costs = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const value = get(x, y);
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

export function part_two(input: Input): number {
    return 0;
}

export function parse(raw: string): Input {
    return raw.trim().split("\n").map(line => line.trim());
}

function print(input: Input, highlight?: Coordinate): void {
    for (let y = 0; y < input.length; y++) {
        let line = '';
        for (let x = 0; x < input[y].length; x++) {
            if (highlight && highlight.x === x && highlight.y === y) {
                line += `\x1b[31m${input[y][x]}\x1b[0m`;
            } else {
                line += input[y][x];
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
