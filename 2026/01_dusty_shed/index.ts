import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What do you get if you multiply together the three IDs which appear most often?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What do you get if you multiply together the three IDs which appear least often?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function parse(raw: string): number[] {
    return raw
      .trim()
      .split("\n")
      .map(line => line.trim())
      .map(line => parseInt(line, 10));
}

/**
 * Combine all the ids in a dictionary keyed by the id and number of occurrences as values. Sort - which in Javascript
 * only works on an array, hence the Object.entries() - and return the product of the three most common ids.
 */
export function part_one(ids: number[]): number {
    const counter: Record<number, number> = {};

    for (const id of ids) {
        counter[id] = (counter[id] ?? 0) + 1;
    }

    const counts = Object.entries(counter)
      .sort((a, b) => b[1] - a[1]);

    return parseInt(counts[0][0], 10) * parseInt(counts[1][0], 10) * parseInt(counts[2][0], 10);
}

/**
 * Same as part one, but because I don't want to reuse the remnants of part one it is a literal copy-paste of part one
 * with a reversed sort order.
 */
export function part_two(ids: number[]): number {
    const counter: Record<number, number> = {};

    for (const id of ids) {
        counter[id] = (counter[id] ?? 0) + 1;
    }

    const counts = Object.entries(counter)
      .sort((a, b) => a[1] - b[1]);

    return parseInt(counts[0][0], 10) * parseInt(counts[1][0], 10) * parseInt(counts[2][0], 10);
}
