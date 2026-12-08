import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);
type Input = {
    seed: string;
    start: number;
    length: number;
};

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What are the total winnings?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What are the new total winnings?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

function reverse (str: string): string {
    return str.split('').reverse().join('');
}

export function part_one(input: Input): string {
    let str = input.seed;
    let iteration = 1;
    while (str.length < input.start + input.length) {
        const padding = str.substring(iteration - 1, iteration - 1 + iteration);
        str += reverse(padding);
        iteration++;
    }

    return str.substring(input.start - 1, input.start - 1 + input.length);
}

export function part_two(input: Input): string {
    return '';
}

export function parse(raw: string): Input {
    const lines = raw.trim().split("\n").map(line => line.trim());

    return {
        seed: lines[0].split(':')[1].trim(),
        start: parseInt(lines[1].split(':')[1].trim(), 10),
        length: parseInt(lines[2].split(':')[1].trim(), 10),
    };
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
