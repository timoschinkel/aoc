import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What are the total winnings?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What are the new total winnings?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one(input: unknown): number {
    return 0;
}

export function part_two(input: unknown): number {
    return 0;
}

export function parse(raw: string): unknown {
    const lines = raw.trim().split("\n").map(line => line.trim());

    return null;
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
