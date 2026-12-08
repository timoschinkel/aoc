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
    // This gave me a flashback to 2022-17, but then I tried to find a pattern... and there was none to find.
    // I needed some hints, which I found on Reddit. Of course :)
    //
    // https://www.reddit.com/r/adventofcode/s/4VFavbRgJA gives the insight into how the string is built. That prompted
    // me to look for patterns in the way the string is built. And I did not find any...
    //
    // Eventually I was able to solve this based on the hints (and formulas) in this visualization:
    // https://www.reddit.com/r/adventofcode/comments/1yfzghu/2026_day_8_word_pass/
    // Supposedly this is related to Triangular Numbers: https://en.wikipedia.org/wiki/Triangular_number

    const padding = 100000000000000;

    let str = '';
    for (let c = 0; c < input.length; c++) {

        let i = input.start + padding - 1 + c;
        while (i >= input.seed.length) {
            const n = Math.floor((1 + Math.floor(Math.sqrt(8 * (i - input.seed.length) + 1))) / 2);
            const k = i - input.seed.length - n * (n - 1) / 2;
            i = 2 * n  - 2 - k;
        }

        str += input.seed[i];
    }
    return str;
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
