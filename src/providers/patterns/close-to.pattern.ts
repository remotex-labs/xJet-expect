/**
 * Imports
 */

import { AbstractPattern } from '@patterns/abstract.pattern';

/**
 * Asymmetric matcher that checks if a number is close to an expected value within a specified precision.
 *
 * Supports optional inversion of the match result.
 *
 * @param inverse - Indicates whether the match result should be inverted
 * @param expected - The expected numeric value to compare against
 * @param precision - Number of decimal digits for precision (default is 2)
 *
 * @remarks
 * Use `CloseToPattern.create` to instantiate this matcher.
 *
 * @example
 * ```ts
 * expect(value).toEqual(expect.closeTo(3.14, 2));
 * ```
 *
 * @since 1.0.0
 */

export class CloseToPattern extends AbstractPattern {
    /**
     * Constructs a new `CloseToPattern`.
     *
     * @param inverse - Whether to invert the match result
     * @param expected - The expected numeric value
     * @param precision - Decimal precision, defaults to 2
     *
     * @since 1.0.0
     */

    private constructor(inverse: boolean, public readonly expected: number, public readonly precision: number = 2) {
        super('CloseTo', inverse);
    }

    /**
     * Creates a `CloseToPattern` matcher.
     *
     * @param inverse - Whether to invert the match result
     * @param expected - The expected numeric value
     * @param precision - Optional decimal precision
     *
     * @returns A new `CloseToPattern` instance
     *
     * @since 1.0.0
     */

    static create(inverse: boolean, expected: number, precision?: number): CloseToPattern {
        return new CloseToPattern(inverse, expected, precision);
    }

    /**
     * A label describing the expected close-to pattern.
     *
     * @returns A string describing the expected value and precision, indicating inversion if applicable
     *
     * @since 1.0.0
     */

    get expectedLabel(): string {
        const not = this.isInverse ? 'Not ' : '';
        const precisionLabel = this.precision !== 1 ? 's' : '';

        return `${ not }CloseTo(${ this.expected }, ${ this.precision } digit${ precisionLabel })`;
    }

    /**
     * Determines whether the received value is a number close to the expected one.
     *
     * @param received - The value to test
     * @returns `false` for a value that is not a number, whether or not the pattern is inverted
     *
     * @remarks
     * A value that is neither a number nor a `Number` object never matches, not even under `expect.not.closeTo`, as in Jest.
     * Every number goes through {@link AbstractPattern.matches}, which applies the inversion.
     *
     * @example
     * ```ts
     * Patterns.not.closeTo(1).matches('1'); // false
     * Patterns.not.closeTo(1).matches(5);   // true
     * ```
     *
     * @since 1.0.0
     */

    override matches(received: unknown): boolean {
        return (typeof received === 'number' || received instanceof Number) && super.matches(Number(received));
    }

    /**
     * Checks that the received number lies within the precision of the expected number.
     *
     * @param received - The value to test
     * @returns `true` when the difference is below half of `10` to the power of `-precision`
     *
     * @remarks
     * A received value that is not a number never matches.
     * {@link AbstractPattern.matches} calls this method and inverts the result for a `not` pattern.
     *
     * @since 3.0.0
     */

    protected test(received: unknown): boolean {
        return typeof received === 'number' && typeof this.expected === 'number'
            && (received === this.expected || Math.abs(received - this.expected) < Math.pow(10, -this.precision) / 2);
    }
}
