import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

type Between = { id: string, operation: 'between', left: string, right: string };
type At = { id: string, operation: 'at', x: number, y: number };
type From = { id: string, operation: 'from', reference: string, dx: number, dy: number };
type Operation = Between | At | From;
type Input = Record<string, Operation>;

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('What are the total winnings?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('What are the new total winnings?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one(input: Input): string {
    // We can solve this two ways; start at the operations we know and work our way towards our goal, or we start at the
    // goal and work our way backwards. I have opted for the latter, as it automatically prunes out any unnecessary
    // operations.
    // I suspect this will not work for part two, but for part one it will work pretty good to use good old fashioned
    // recursion to solve the problem.

    const solve = (operation: Operation): { x: number, y: number } => {
        switch (operation.operation) {
            case 'at':
                return { x: operation.x, y: operation.y };
            case 'from':
                const reference = solve(input[operation.reference]);
                return { x: reference.x + operation.dx, y: reference.y + operation.dy };
            case 'between':
                const left = solve(input[operation.left]);
                const right = solve(input[operation.right]);
                return { x: Math.floor((left.x + right.x) / 2), y: Math.floor((left.y + right.y) / 2) };
            default:
                throw new Error(`Unknown operation: ${operation.operation}`);
        }

    }

    const solution = solve(input['SHOVEL']);

    return `${solution.x},${solution.y}`;
}

export function part_two(input: Input): string {
    return '';
}

export function parse(raw: string): Input {
    const lines = raw
      .trim()
      .split("\n").map(line => line.trim())
      .map((line) => {
          if (line.includes('between')) { // SHOVEL is between F and C
            const parts = line.split(' ');
            return {
                id: parts[0],
                operation: 'between',
                left: parts[3],
                right: parts[5],
            } satisfies Between;
          } else if (line.includes('at')) { // A is at 10606,13707
              const parts = line.split(' ');
              const [x, y] = parts[3].split(',').map(Number);
              return {
                  id: parts[0],
                  operation: 'at',
                  x,
                  y,
              } satisfies At;
          } else if (line.includes('from')) { // G is +0,-0 from H
              const parts = line.split(' ');
              const [dx, dy] = parts[2].split(',').map(Number);
              return {
                  id: parts[0],
                  operation: 'from',
                  reference: parts[4],
                  dx,
                  dy,
              } satisfies From;
          } else {
              throw new Error(`Unknown line: ${line}`);
          }
      })
      .reduce((carry, item) => {
          carry[item.id] = item;
          return carry;
      }, {} as Record<string, Operation>);

    return lines;
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
