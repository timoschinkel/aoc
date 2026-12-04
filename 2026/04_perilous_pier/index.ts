import {readFileSync} from 'node:fs';
import {human_readable, measure} from '../stopwatch.ts';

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
    let instructions = 0;

    // I tried regular expressions and I failed. And I actually think the puzzle was designed that way...
    // My approach; start with the minimal pattern length - 1 -, and iterate over the line to check if the pattern
    // matches the line. The trick here is to update the pattern when the pattern has a wildcard - ? -, and the line
    // has a color. E.g. o??v???y
    //                              o   ?   ?   v   ?   ?   ?   y
    // pattern length 1: o          o | o | o | o !mismatch
    // pattern length 2: o?         o   ? | o   v | o   v | o   v !mismatch
    // pattern length 3: o??        o   ?   ? | o !mismatch
    // pattern length 4: o??v       o   ?   ?   v | o   ?   ?   v !mismatch
    // pattern length 5: o??v?      o   ?   ?   v   ? | o   ?   ?
    //
    // By starting with the smallest possible pattern length, we can exit the moment we find a match.
    for (const line of input) {
        const length = find_minimal_pattern(line);
        instructions += length;
    }

    return instructions;
}

function find_minimal_pattern(line: string): number {
    for (let i = 1; i < line.length; i++) {
        let pattern = line.slice(0, i);
        if (is_valid_pattern(pattern, line)) {
            return pattern.length;
        }
    }

    return line.length;
}

function is_valid_pattern(pattern: string, line: string): boolean {
    // we walk over the line and check if the pattern matches. When the pattern has a ?, but the line has a color,
    // then we replace the ? with the color, and continue.
    for (let pCursor = 0, lCursor = 0; lCursor < line.length; lCursor++, pCursor = (pCursor + 1) % pattern.length) {
        if (pattern[pCursor] === '?' && line[lCursor] !== '?') {
            pattern = pattern.slice(0, pCursor) + line[lCursor] + pattern.slice(pCursor + 1);
        }

        if (pattern[pCursor] !== line[lCursor] && line[lCursor] !== '?') {
            return false;
        }
    }

    return true;
}

export function part_two(input: Input): number {
    // Remove the newlines and reuse the code from part one. It's fast enough.
    return find_minimal_pattern(input.join(''));
}

export function parse(raw: string): Input {
    return raw.trim().split("\n").map(line => line.trim());
}
