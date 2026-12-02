export class Stopwatch {
    private readonly id: string;
    private readonly start: DOMHighResTimeStamp;
    constructor(
        id: string,
    ) {
        this.id = id;
        this.start = performance.now();
    }

    private static human_readable(duration: number) {
        if (duration < 1.0) {
            return `${Math.round(duration * 1000)}µs`
        }
        return `${Math.round(duration * 1000) / 1000}ms`
    }

    [Symbol.dispose] () {
        const duration = performance.now() - this.start;
        const human_readable = Stopwatch.human_readable(duration);

        console.info(`Duration of ${this.id}: ${human_readable}`);
    }
}
