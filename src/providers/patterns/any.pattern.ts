/**
 * Import will remove at compile time
 */

import type { ConstructorType } from '@interfaces/functions.interface';

/**
 * Imports
 */

import { AbstractPattern } from '@patterns/abstract.pattern';

/**
 * Asymmetric matcher that matches any value of the specified constructor type.
 *
 * Supports common JavaScript types with specialized checks for primitive wrappers
 * and arrays, falling back to `instanceof` for other types.
 *
 * @throws TypeError - If called with `undefined` as the expected constructor
 *
 * @remarks
 * Use `AnyPattern.create` to instantiate the matcher. Throws a `TypeError` if called
 * without a constructor argument.
 *
 * @example
 * ```ts
 * expect(value).toEqual(expect.any(Number));
 * ```
 *
 * @since 1.0.0
 */

export class AnyPattern extends AbstractPattern {
    /**
     * The type checks for the built-in constructors, keyed by the constructor itself.
     *
     * @remarks
     * A primitive never passes `instanceof`, so `any(String)` checks `typeof` as well as the wrapper object.
     * The key is the constructor and not its name,
     * so a user class that happens to be called `String` still matches through `instanceof`.
     *
     * @since 3.0.0
     */

    private static readonly TYPE_CHECKS = new Map<unknown, (value: unknown) => boolean>([
        [ String, (actual): boolean => typeof actual === 'string' || actual instanceof String ],
        [ Number, (actual): boolean => typeof actual === 'number' || actual instanceof Number ],
        [ Function, (actual): boolean => typeof actual === 'function' || actual instanceof Function ],
        [ Boolean, (actual): boolean => typeof actual === 'boolean' || actual instanceof Boolean ],
        [ BigInt, (actual): boolean => typeof actual === 'bigint' || actual instanceof BigInt ],
        [ Symbol, (actual): boolean => typeof actual === 'symbol' || actual instanceof Symbol ],
        [ Object, (actual): boolean => typeof actual === 'object' ],
        [ Array, Array.isArray ]
    ]);

    /**
     * Constructs a new `AnyPattern` instance with the specified expected constructor.
     *
     * @param expected - The constructor function this pattern will match against
     *
     * @since 1.0.0
     */

    private constructor(public readonly expected: ConstructorType) {
        super(`Any<${ expected.name || 'Anonymous' }>`);
    }

    /**
     * Creates a new `AnyPattern` matcher for the specified constructor.
     *
     * @param expected - The constructor function to match values against
     * @returns A new `AnyPattern` instance
     *
     * @throws TypeError - If `expected` is `undefined`
     *
     * @example
     * ```ts
     * const matcher = AnyPattern.create(Number);
     * ```
     *
     * @since 1.0.0
     */

    static create(expected: ConstructorType): AnyPattern {
        if (expected === undefined) {
            throw new TypeError(
                'any() expects to be passed a constructor function. ' +
                'Please pass one or use anything() to match any object.'
            );
        }

        return new AnyPattern(expected);
    }

    /**
     * A label describing the expected constructor type.
     *
     * @returns A string of the form `Any<ConstructorName>`
     *
     * @since 1.0.0
     */

    get expectedLabel(): string {
        return this.name ?? 'Any<Anonymous>';
    }

    /**
     * Checks that the received value was made by the expected constructor.
     *
     * @param received - The value to test
     * @returns `true` when the value belongs to the expected type
     *
     * @remarks
     * A built-in constructor such as `String` or `Number` also accepts the primitive, which `instanceof` alone rejects.
     * Every other constructor checks through `instanceof`.
     * {@link AbstractPattern.matches} calls this method.
     *
     * @since 3.0.0
     */

    protected test(received: unknown): boolean {
        const check = AnyPattern.TYPE_CHECKS.get(this.expected);

        return check ? check(received) : received instanceof this.expected;
    }
}
