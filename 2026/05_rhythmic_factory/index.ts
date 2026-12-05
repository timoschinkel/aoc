import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);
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
    let sum = 0;

    const found: Record<number, string> = {};

    // find any permutation of at most three inputs
    for (let i = 0; i < input.length; i++) {
        for (let j = 0; j < input.length; j++) {
            for (let k = 0; k < input.length; k++) {
                const commands = [input[i], input[j], input[k]];
                const result = calculate_time(commands);
                if (!(result in found)) {
                    found[result] = `[${commands.join('], [')}]`;
                    sum += result;
                }
            }
        }
    }

    return sum;
}

function calculate_time (input: Input): number {
    let display = 0;

    for (const command of input) {
        display = apply_command(display, command);
    }

    return display;
}

function apply_command(display: number, command: string): number {
    if (command in ['1', '2', '3', '4', '5', '6' , '7', '8', '9', '0']) {
        return parseInt(`${display}${command}`);
    }
    else if (command.startsWith('*')) {
        return display * parseInt(command.slice(1));
    }
    else if (command.startsWith('/')) {
        return Math.floor(display / parseInt(command.slice(1)));
    }
    else if (command.includes('->')) {
        const [from, to] = command.split('->');
        return display === 0
          ? parseInt(to)
          : parseInt(display.toString(10).replaceAll(from, to));
    }
    else if (command === 'oct') {
        return parseInt(display.toString(8), 10);
    }
    else if (command === 'bksp') {
        return Math.floor(display / 10);
    }

    return display; // we should never get here...
}

export function part_two(input: Input): number {
    // We cannot try every possible combination of inputs. We need to limit our options. There are a couple of
    // observations we can make:
    // 1. Changing the order in which we apply the command changes the result.
    // 2. Once we exceed 9999 we can stop
    // 3. Once we reach a certain number then we only need to continue searching commands once.
    //
    // I create a stack of all the numbers I have already found, starting with 0. As long as there are numbers on the
    // stack, there are possible options to explore. After taking a number from the stack, we apply every operation, and
    // check the result. If the result is already found, we ignore it. If the result exceeds 9999, we ignore it. If the
    // result is already on the stack, we ignore it. If we pass all these checks, then we have found a new result. We
    // add it to the list of found numbers, and add it to our answer.

    let sum = 0;
    const found: Record<number, string> = {0: '[]'};

    const stack: number[] = [0];
    while (stack.length > 0) {
        const current = stack.pop()!;

        for (const command of input) {
            const result = apply_command(current, command);
            if (result <= 9999 && !(result in found)) {
                // small optimization; a look-up on the found dictionary is faster than a look-up on an array. So we
                // accept that we will have duplicates on the stack, but we will only add the result to the sum once.
                sum += result;
                found[result] = ''; //`${found[current]}, [${command}]`; // another optimization; no need for string operations
                stack.push(result);
            }
        }
    }

    return sum;
}

export function parse(raw: string): Input {
    return raw
      .trim()
      .split("\n")
      .map(line => line.trim())[0]
      .split(/\s+/)
      .map(command => command.slice(1, -1));
}

function log(...args: unknown[]): void {
    if (debug) {
        console.log(...args);
    }
}
