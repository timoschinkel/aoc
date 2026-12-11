import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

type Command = {
  raw: string;
  left: number | string;
  right: number | string;
  operator: '+' | '-';
  condition?: {
    operator: '>' | '<';
    value: number;
  }
};
type Input = Command[];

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
    // Pretty straightforward; parse the input and apply the commands one by one. If your code is accurate, and does
    // not mix up left and right (like mine did), this should yield you the correct answer.
    // Point of attention is that the numeric values in the input can be negative on all three numeric values (left,
    // right, and condition value), and that some commands will add an explicit negative number. Proper parsing should
    // prevent any issues.
    let acc = 2026;

    for (const command of input) {
        // check condition
        if (command.condition) {
            if (command.condition.operator === '>' && acc <= command.condition.value) {
                continue;
            }
            if (command.condition.operator === '<' && acc >= command.condition.value) {
                continue;
            }
        }

        // apply command
        if (command.left === 'acc') {
            acc = command.operator === '+'
                ? acc + (typeof command.right === 'number' ? command.right : 0)
                : acc - (typeof command.right === 'number' ? command.right : 0);
        } else if (command.right === 'acc') {
            acc = command.operator === '+'
              ? (typeof command.left === 'number' ? command.left : 0) + acc
              : (typeof command.left === 'number' ? command.left : 0) - acc;
        } else {
            throw new Error('Unexpected command operator');
        }
    }

    return acc;
}

export function part_two(input: Input): number {
    return 0;
}

export function parse(raw: string): Input {
    const lines = raw.trim().split("\n").map(line => line.trim());

    return lines.map(line => {
        const matches = line.match(/^acc = (?<left>acc|-?\d+) (?<operator>-|\+) (?<right>acc|-?\d+)( if acc (?<comparator>>|<) (?<value>-?\d+))?$/si);
        return {
            raw: line,
            left: matches?.groups?.left === 'acc' ? 'acc' : parseInt(matches?.groups?.left || '0', 10),
            right: matches?.groups?.right === 'acc' ? 'acc' : parseInt(matches?.groups?.right || '0', 10),
            operator: matches?.groups?.operator === '+' ? '+' : '-',
            condition: matches?.groups?.comparator && matches?.groups?.value ? {
                operator: matches.groups.comparator as '>' | '<',
                value: parseInt(matches.groups.value, 10),
            } : undefined,
        }
    });
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
