/**
 * Imports
 */

import { serialize } from '@components/serialize.component';
import { equals, isAsymmetric } from '@components/object.component';

/**
 * The base class of every asymmetric matcher, with the inversion that the `not` variants share.
 *
 * @remarks
 * A subclass implements {@link AbstractPattern.test} and {@link AbstractPattern.expectedLabel},
 * or overrides {@link AbstractPattern.matches} as subclasses written before 3.0.0 do.
 * {@link AbstractPattern.matches} runs the test and inverts the result for a pattern built under `expect.not`,
 * so no subclass handles the inversion itself.
 * The protected helpers match and describe nested values the same way in every pattern.
 *
 * @example
 * ```ts
 * class EvenPattern extends AbstractPattern {
 *     constructor() { super('Even'); }
 *     get expectedLabel(): string { return 'Even'; }
 *     protected test(received: unknown): boolean { return received === 2; }
 * }
 *
 * new EvenPattern().matches(2); // true
 * ```
 *
 * @since 1.0.0
 */

export abstract class AbstractPattern {
    /**
     * Creates a pattern with its name and inversion flag.
     *
     * @param name - The name of the pattern, shown in labels and messages
     * @param isInverse - Whether {@link AbstractPattern.matches} inverts the result of the test
     *
     * @remarks
     * Subclasses keep their constructors private and expose a static `create` factory that validates the input.
     *
     * @example
     * ```ts
     * Patterns.not.stringContaining('a').isInverse; // true
     * ```
     *
     * @since 1.0.0
     */

    protected constructor(public readonly name: string, public readonly isInverse = false) {
    }

    /**
     * The label that failure messages and diffs print in place of the pattern.
     *
     * @example
     * ```ts
     * Patterns.stringContaining('a').expectedLabel; // 'stringContaining("a")'
     * ```
     *
     * @since 1.0.0
     */

    abstract get expectedLabel(): string;

    /**
     * Determines whether the received value matches this pattern.
     *
     * @param received - The value to test
     * @returns The result of {@link AbstractPattern.test}, inverted for a `not` pattern
     *
     * @remarks
     * Every equality check calls this method,
     * so a pattern works at any depth inside `toEqual`, the mock matchers, and other patterns.
     *
     * @example
     * ```ts
     * Patterns.stringContaining('a').matches('abc');     // true
     * Patterns.not.stringContaining('a').matches('abc'); // false
     * ```
     *
     * @since 1.0.0
     */

    matches(received: unknown): boolean {
        return this.isInverse ? !this.test(received) : this.test(received);
    }

    /**
     * Runs the check of this pattern without the inversion.
     *
     * @param received - The value to test
     * @returns Whether the value satisfies the pattern
     *
     * @throws Error - When a subclass implements neither this method nor `matches`
     *
     * @remarks
     * Called only by {@link AbstractPattern.matches}, which applies the inversion.
     * It is not abstract, so a subclass written before 3.0.0 that overrides `matches` still compiles.
     *
     * @since 3.0.0
     */

    protected test(received: unknown): boolean {
        throw new Error(`${ this.name } must implement test() or matches(). Received ${ typeof received }.`);
    }

    /**
     * Inverts a result for a pattern built under `expect.not`.
     *
     * @param result - The result of the check
     * @returns The result, inverted when {@link AbstractPattern.isInverse} is set
     *
     * @remarks
     * The built-in patterns rely on {@link AbstractPattern.matches} for the inversion.
     * This stays for a subclass that overrides `matches` itself.
     *
     * @since 1.0.0
     */

    protected applyInverse(result: boolean): boolean {
        return this.isInverse ? !result : result;
    }

    /**
     * Matches one nested value against an expected value or pattern.
     *
     * @param item - The received value
     * @param expected - The expected value, or a pattern to match it with
     * @returns Whether the value matches
     *
     * @remarks
     * A nested pattern decides the match on its own, and any other expected value compares through `equals`.
     *
     * @since 3.0.0
     */

    protected matchValue(item: unknown, expected: unknown): boolean {
        return isAsymmetric(expected) ? expected.matches(item) : equals(item, expected);
    }

    /**
     * Formats an expected value for {@link AbstractPattern.expectedLabel}.
     *
     * @param value - The expected value of the pattern
     * @returns The label of a nested pattern, a quoted string, or the value serialized on one line
     *
     * @remarks
     * A string is quoted without escaping, so a multi-line string keeps its line breaks in the label.
     *
     * @since 3.0.0
     */

    protected describe(value: unknown): string {
        if (isAsymmetric(value)) return value.expectedLabel;
        if (typeof value === 'string') return `"${ value }"`;

        return serialize(value, '').join(' ');
    }
}
