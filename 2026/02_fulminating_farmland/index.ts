import { readFileSync } from 'node:fs';
import { Stopwatch } from '../stopwatch.ts';

const input = readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' })
  .trim()
  .split("\n")
  .map(line => line.trim());
const debug: boolean = !!(process.env.DEBUG || false);

{
    using sw = new Stopwatch('part one');
    console.log('Starting at a red waypoint, what distance would the program cause the robot to travel?', part_one(input[0] ?? ''));
}

{
    using sw = new Stopwatch('part two');
    console.log('What distance would the rearranged program cause the robot to travel?', part_two(input[0] ?? ''));
}

/**
 * Per waypoint in the program take at least one step and then continue to walk until we reach the desired waypoint.
 * The pattern is fixed and endless, so we use modulo to return to the start of the pattern when we reach the end.
 *
 * We might be able to optimize this by keeping a register of start and end waypoints. That way we have to do way less
 * steps, but the problem is small enough that we can just "brute force" it.
 */
function part_one(program: string): number {
    const pattern = ['r', 'o', 'y', 'g', 'b', 'v'];

    let steps = 0;
    let position = 0;
    for (let i = 0; i < program.length; i++) {
        const waypoint = program[i];

        // walk through the pattern until we find the waypoint, counting the steps
        do {
            // we always need to take at least one step, hence a do-while loop instead of a while loop
            position = (position + 1) % pattern.length;
            steps++;
        } while (pattern[position] !== waypoint)
    }

    return steps;
}

/**
 * Observation: Given the pattern roygbv, the order or waypoints that take the longest is always the same: rvbgyo.
 * That means that we can sort the program to match that order and then run the new program through step one.
 *
 * The optimization mentioned in part one can be applied here as well; given the register we can simply iterate over the
 * program without the need to order and look up the number of steps for each waypoint. But, again, the solution is
 * running below 1ms, so maybe we don't _need_ to optimize it :)
 */
function part_two(program: string): number {
    const pattern = ['r', 'o', 'y', 'g', 'b', 'v'];

    const sorted = program.split('')
      .sort((a, b) => a === 'r' ? -1 : b === 'r' ? 1 : pattern.indexOf(b) - pattern.indexOf(a))
      .join('');

    return part_one(sorted);
}
