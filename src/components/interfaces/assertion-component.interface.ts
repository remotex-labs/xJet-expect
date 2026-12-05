/**
 * The assertion count and declarations of the test that is running.
 *
 * @remarks
 * `countAssertion` raises `count`, while `assertions` and `hasAssertions` set the declarations.
 * `resetAssertions` returns every field to its initial value before the next test.
 *
 * @example
 * ```ts
 * const state: AssertionStateInterface = { count: 0, required: false };
 * ```
 *
 * @since 3.0.0
 */

export interface AssertionStateInterface {
    /**
     * The number of matchers that ran since the last reset.
     *
     * @example
     * ```ts
     * state.count; // 2
     * ```
     *
     * @since 3.0.0
     */

    count: number;

    /**
     * The exact count that `expect.assertions(n)` declared.
     *
     * @remarks
     * Stays `undefined` when the test declared no exact count.
     *
     * @example
     * ```ts
     * state.expected; // 3
     * ```
     *
     * @since 3.0.0
     */

    expected?: number;

    /**
     * Whether `expect.hasAssertions()` requires at least one assertion.
     *
     * @example
     * ```ts
     * state.required; // true
     * ```
     *
     * @since 3.0.0
     */

    required: boolean;
}
