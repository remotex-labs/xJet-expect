/**
 * Imports
 */

import { hasKey } from '@components/object.component';
import { AbstractPattern } from '@patterns/abstract.pattern';

/**
 * Asymmetric matcher that checks if an object contains the expected key-value pairs.
 *
 * Supports optional inversion of the match result.
 *
 * @param isInverse - Indicates whether the match result should be inverted
 * @param expected - A plain object containing key-value pairs expected to be present
 *
 * @remarks
 * Use `ObjectContainingPattern.create` to instantiate this matcher.
 * Throws a `TypeError` if `expected` is not a plain object.
 *
 * @example
 * ```ts
 * expect(value).toEqual(expect.objectContaining({ foo: 'bar' }));
 * ```
 *
 * @since 1.0.0
 */

export class ObjectContainingPattern extends AbstractPattern {
    /**
     * Constructs a new `ObjectContainingPattern`.
     *
     * @param isInverse - Whether to invert the match result
     * @param expected - The expected key-value pairs to match
     *
     * @since 1.0.0
     */

    private constructor(isInverse: boolean, private readonly expected: Record<string, unknown>) {
        super('ObjectContaining', isInverse);
    }

    /**
     * Creates an `ObjectContainingPattern` matcher.
     *
     * @param isInverse - Whether to invert the match result
     * @param expected - The expected key-value pairs
     *
     * @returns A new `ObjectContainingPattern` instance
     *
     * @throws TypeError - If `expected` is not a plain object
     *
     * @since 1.0.0
     */

    static create(isInverse: boolean, expected: Record<string, unknown>): ObjectContainingPattern {
        if (typeof expected !== 'object' || expected === null || Array.isArray(expected)) {
            throw new TypeError('objectContaining() expects a plain object.');
        }

        return new ObjectContainingPattern(isInverse, expected);
    }

    /**
     * A label describing the expected object containing pattern.
     *
     * @returns A string indicating the expected key-value pairs and inversion status
     *
     * @since 1.0.0
     */

    get expectedLabel(): string {
        return `${ this.isInverse ? 'Not ' : '' }ObjectContaining(${ this.describe(this.expected) })`;
    }

    /**
     * Determines whether the received value is an object that holds every expected key.
     *
     * @param received - The value to test
     * @returns `false` for a non-object or an array, whether or not the pattern is inverted
     *
     * @remarks
     * An array or a primitive never matches, not even under `expect.not.objectContaining`, as in Jest.
     * Every other value goes through {@link AbstractPattern.matches}, which applies the inversion.
     *
     * @example
     * ```ts
     * Patterns.not.objectContaining({ a: 1 }).matches(5);        // false
     * Patterns.not.objectContaining({ a: 1 }).matches({ a: 2 }); // true
     * ```
     *
     * @since 1.0.0
     */

    override matches(received: unknown): boolean {
        if (typeof received !== 'object' || Array.isArray(received)) return false;

        return super.matches(received);
    }

    /**
     * Checks that the received object holds every expected key with a matching value.
     *
     * @param received - The object to test
     * @returns `true` when every expected key exists and its value matches
     *
     * @remarks
     * The received object may carry extra keys.
     * A key on the prototype counts, as `hasKey` checks with `in`.
     * {@link AbstractPattern.matches} calls this method and inverts the result for a `not` pattern.
     *
     * @since 3.0.0
     */

    protected test(received: unknown): boolean {
        if (typeof received !== 'object' || received === null) return false;

        return Object.keys(this.expected).every(key =>
            hasKey(received, key) && this.matchValue((received as Record<string, unknown>)[key], this.expected[key])
        );
    }

}
