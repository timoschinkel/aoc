export function measure<T>(fn: () => T): { result: T; duration: number } {
    const start = performance.now();
    const result = fn();
    return { result, duration: performance.now() - start };
}

export function human_readable(duration: number): string {
    if (duration < 0.001) {
        return `${Math.round(duration * 1000000)}ns`
    }
    if (duration < 1.0) {
        return `${Math.round(duration * 1000)}µs`
    }
    if (duration < 1000.0) {
        return `${Math.round(duration * 1000) / 1000}ms`
    }
    return `${Math.round(duration) / 1000}s`
}
