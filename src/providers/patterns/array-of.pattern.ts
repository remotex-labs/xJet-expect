/**
 * Imports
 */

import { AbstractPattern } from '@patterns/abstract.pattern';

/**
 * Asymmetric matcher that checks if every element in an array matches a given matcher or value.
 *
 * Supports optional inversion of the match result.
 *
 * @param isInverse - Indicates whether the match result should be inverted
 * @param expected - The matcher or value that each element is expected to match
 *
 * @remarks
 * Use `ArrayOfPattern.create` to instantiate this matcher. Throws a `TypeError` if `expected` is `undefined`.
 *
 * @example
 * ```ts
 * expect(value).toEqual(expect.arrayOf(42));
 * ```
 *
 * @since 1.0.0
 */

export class ArrayOfPattern extends AbstractPattern {
    /**
     * Constructs a new `ArrayOfPattern`.
     *
     * @param isInverse - Whether to invert the match result
     * @param expected - The expected matcher or value for each element
     *
     * @since 1.0.0
     */

    private constructor(isInverse: boolean, private expected: unknown) {
        super('ArrayOf', isInverse);
    }

    /**
     * Creates an `ArrayOfPattern` matcher.
     *
     * @param isInverse - Whether to invert the match result
     * @param expected - The matcher or value that each element should match
     *
     * @returns A new `ArrayOfPattern` instance
     *
     * @throws TypeError - If `expected` is `undefined`
     *
     * @since 1.0.0
     */

    static create(isInverse: boolean, expected: unknown): ArrayOfPattern {
        if (expected === undefined) {
            throw new TypeError('arrayOf() expects a matcher or value.');
        }

        return new ArrayOfPattern(isInverse, expected);
    }

    /**
     * A label describing the expected array-of pattern.
     *
     * @returns A string indicating the expected matcher/value and inversion status
     *
     * @since 1.0.0
     */

    get expectedLabel(): string {
        return `${ this.isInverse ? 'Not ' : '' }ArrayOf( ${ this.describe(this.expected) } )`;
    }

    /**
     * Checks that every element of the received array matches the expected value.
     *
     * @param received - The array to test
     * @returns `true` when every element matches, which includes an empty array
     *
     * @remarks
     * A received value that is not an array never matches.
     * {@link AbstractPattern.matches} calls this method and inverts the result for a `not` pattern.
     *
     * @since 3.0.0
     */

    protected test(received: unknown): boolean {
        return Array.isArray(received) && received.every(item => this.matchValue(item, this.expected));
    }

}
