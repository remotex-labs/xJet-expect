/**
 * Imports
 */

import { AbstractPattern } from '@patterns/abstract.pattern';

/**
 * Asymmetric matcher that checks if an array contains all expected elements.
 *
 * Supports optional inversion of the match result.
 *
 * @param isInverse - Indicates whether the match result should be inverted
 * @param expected - The array of elements expected to be contained within the tested array
 *
 * @remarks
 * Use `ArrayContainingPattern.create` to instantiate this matcher. Throws a `TypeError` if the expected value is not an array.
 *
 * @example
 * ```ts
 * expect(value).toEqual(expect.arrayContaining([1, 2]));
 * ```
 *
 * @since 1.0.0
 */

export class ArrayContainingPattern extends AbstractPattern {
    /**
     * Constructs a new `ArrayContainingPattern`.
     *
     * @param isInverse - Whether to invert the match result
     * @param expected - The expected array elements
     *
     * @since 1.0.0
     */

    private constructor(isInverse: boolean, private readonly expected: unknown[]) {
        super('ArrayContaining', isInverse);
    }

    /**
     * Creates an `ArrayContainingPattern` matcher.
     *
     * @param isInverse - Whether to invert the match result
     * @param expected - The expected array elements
     *
     * @returns A new `ArrayContainingPattern` instance
     *
     * @throws TypeError - If `expected` is not an array
     *
     * @since 1.0.0
     */

    static create(isInverse: boolean, expected: Array<unknown>): ArrayContainingPattern {
        if (!Array.isArray(expected)) {
            throw new TypeError('arrayContaining() expects an array.');
        }

        return new ArrayContainingPattern(isInverse, expected);
    }

    /**
     * A label describing the expected array containing pattern.
     *
     * @returns A string indicating the expected elements and inversion status
     *
     * @since 1.0.0
     */

    get expectedLabel(): string {
        return `${ this.isInverse ? 'Not ' : '' }ArrayContaining(${ this.describe(this.expected) })`;
    }

    /**
     * Checks that the received array holds every expected element, in any order.
     *
     * @param received - The array to test
     * @returns `true` when each expected element matches at least one received element
     *
     * @remarks
     * A received value that is not an array never matches.
     * Each expected element may be a pattern of its own.
     * {@link AbstractPattern.matches} calls this method and inverts the result for a `not` pattern.
     *
     * @since 3.0.0
     */

    protected test(received: unknown): boolean {
        if (this.expected.length === 0) return true;

        return Array.isArray(received) && this.expected.every(item => received.some(value => this.matchValue(value, item)));
    }

}
