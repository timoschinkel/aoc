import { readFileSync } from 'node:fs';
import { Stopwatch } from '../stopwatch.ts';

const input = readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }).trim().split("\n").map(line => line.trim());
const debug: boolean = !!(process.env.DEBUG || false);

{
    using sw = new Stopwatch('part one');
    console.log('What are the total winnings?', part_one());
}

{
    using sw = new Stopwatch('part two');
    console.log('What are the new total winnings?', part_two());
}


function part_one(): number {
    return 0;
}

function part_two(): number {
    return 0;
}

function parse(input: string[]): unknown {
    return null;
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
