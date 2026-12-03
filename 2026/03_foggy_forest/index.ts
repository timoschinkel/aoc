import { readFileSync } from 'node:fs';
import { measure, human_readable } from '../stopwatch.ts';

const debug: boolean = !!(process.env.DEBUG || false);

type Input = string[];

if (import.meta.main) {
    const input = parse(readFileSync(`${import.meta.dirname}/${process.argv[2] || 'example'}.txt`, { encoding:'utf8', flag:'r' }));

    const one = measure(() => part_one(input));
    console.log('How many squares does the map contain?', one.result);
    console.info(`Duration of part one: ${human_readable(one.duration)}`);

    const two = measure(() => part_two(input));
    console.log('How many squares does the map contain?', two.result);
    console.info(`Duration of part two: ${human_readable(two.duration)}`);
}

export function part_one(input: Input): number {
    let squares = 0;

    for (let y = 0; y < input.length - 1; y++) {
        for (let x = 0; x < input[y].length - 1; x++) {
            if (input[y][x] === '.') continue;

            // walk horizontally until we find another tree, and then we check for vertical symmetry
            for (let s = x + 1; s < input[y].length; s++) {
                if (input[y][s] === '.') continue;

                const distance = s - x;
                if (y + distance < input.length && input[y + distance][x] === '#' && input[y + distance][s] === '#') {
                    squares++;
                }
            }
        }
    }

    return squares;
}

// export function part_two(input: Input): number {
//     let squares = 0;
//
//     for (let y = 0; y < input.length - 1; y++) {
//         for (let x = 0; x < input[y].length - 1; x++) {
//             if (input[y][x] === '.') continue;
//
//             // walk horizontally until we find another tree, and then we check for vertical symmetry
//             for (let x2 = x + 1; x2 < input[y].length; x2++) {
//                 if (input[y][x2] === '.') continue;
//
//                 const distance = x2 - x;
//                 if (y + distance < input.length && input[y + distance][x] === '#' && input[y + distance][x2] === '#') {
//                     squares++;
//                 }
//             }
//
//             // because we are talking squares, we can make an observation: there's a limited number of orientations a
//             // square can have, and we can use that to reduce the search space. We always assume that the tree we are
//             // currently inspecting is the top-left corner of the square. We now only have to check every tree in the
//             // southeast quadrant for the top-right corner. When we find a tree, we can calculate where the bottom-left
//             // and bottom-right corners should be. If both corners are trees, then we have found a rotated square.
//             // We can further limit the search space by looking at how far we are from the left and bottom edges of the
//             // map.
//
//             for (let by = y + 1; by < input.length; by++) {
//                 for (let bx = x + 1; bx < input[by].length; bx++) {
//                     if (input[by][bx] === '.') continue;
//
//                     // top-left: (x, y)
//                     // top-right: (bx, by)
//
//                     const dx = bx - x;
//                     const dy = by - y;
//
//                     // bottom-right: (bx - dy, by + dx)
//                     // bottom-left: (x - dy, y + dx)
//                     if (bx - dy < 0 || by + dx >= input.length || x - dy < 0 || y + dx >= input.length) {
//                         // out of bounds
//                         continue;
//                     }
//
//                     if (input[by + dx][bx - dy] === '#' && input[y + dx][x - dy] === '#') {
//                         squares++;
//                     }
//                 }
//             }
//         }
//     }
//
//     return squares;
// }

export function part_two(input: Input): number {
    let squares = 0;

    // An optimized version that I thought of after seeing some visualizations on Reddit.
    // In the initial version we are iterating the map for every duo of trees. This is a very cheap operation, but we
    // still do it a lot of time. The optimization is that we iterate the map once, and we build a list of all the trees.
    //
    // Next we iterate the list of trees, this is the top-left corner of the square. We then iterate *the rest* of the
    // list, ignoring trees that are not in the south-east quadrant - see first solution for part two for the
    // explanation of why we can do this. For every tree we find we assume this is the top-right corner of the square,
    // and we can calculate where the bottom-right and bottom-left corners should be. Whether these are trees is an
    // easy lookup in the original input. This sharply reduces the number of operations.

    const trees: { x: number; y: number }[] = [];
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[y].length; x++) {
            if (input[y][x] === '#') {
                trees.push({ x, y });
            }
        }
    }

    for (let i = 0; i < trees.length; i++) {
        const a = trees[i];

        for (let j = i + 1; j < trees.length; j++) {
            const b = trees[j];

            if (b.x <= a.x || b.y < a.y) {
                // not in the south-east quadrant
                continue;
            }

            const delta = {
                x: b.x - a.x,
                y: b.y - a.y,
            };
            const c = { x: b.x - delta.y, y: b.y + delta.x };
            const d = { x: a.x - delta.y, y: a.y + delta.x };

            if (input[c.y]?.[c.x] === '#' && input[d.y]?.[d.x] === '#') {
                squares++;
            }
        }
    }

    return squares;
}

export function parse(raw: string): Input {
    return raw.trim().split("\n").map(line => line.trim());
}
