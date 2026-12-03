import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { measure, human_readable } from './stopwatch.ts';

const file = process.argv[2] || 'example';
const runs = parseInt(process.argv[3] || '1', 10);

const days = readdirSync(import.meta.dirname)
  .filter(dir => /^\d\d_/.test(dir) && dir !== '00_boilerplate')
  .sort();

const overview: string[][] = [];
let total_parse = 0, total_one = 0, total_two = 0;

for (const day of days) {
    const path = `${import.meta.dirname}/${day}/${file}.txt`;
    if (!existsSync(path)) {
        continue;
    }

    const puzzle = await import(`./${day}/index.ts`);
    const raw = readFileSync(path, { encoding: 'utf8', flag: 'r' });

    let parse = 0, one = 0, two = 0;
    for (let run = 0; run < runs; run++) {
        const input = measure(() => puzzle.parse(raw));
        parse += input.duration;
        one += measure(() => puzzle.part_one(input.result)).duration;
        two += measure(() => puzzle.part_two(input.result)).duration;
    }

    overview.push([day, human_readable(parse / runs), human_readable(one / runs), human_readable(two / runs)]);
    total_parse += parse / runs;
    total_one += one / runs;
    total_two += two / runs;
}

const header = ['day', 'parse', 'part one', 'part two'];
const footer = [
    ['total', human_readable(total_parse), human_readable(total_one), human_readable(total_two)],
    ['total (parse + parts)', '', '', human_readable(total_parse + total_one + total_two)],
    ['total (parts only)', '', '', human_readable(total_one + total_two)],
];
const widths = header.map((title, column) => Math.max(title.length, ...[...overview, ...footer].map(row => row[column].length)));
const print = (row: string[]) => console.log(row.map((cell, column) => column === 0 ? cell.padEnd(widths[column]) : cell.padStart(widths[column])).join(' | '));
const separator = () => console.log(widths.map(width => '-'.repeat(width)).join('-|-'));

console.log(`Input: ${file}, runs: ${runs}\n`);
print(header);
separator();
overview.forEach(print);
separator();
footer.forEach(print);
