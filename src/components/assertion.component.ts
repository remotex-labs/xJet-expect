/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { AssertionStateInterface } from '@components/interfaces/assertion-component.interface';

/**
 * Imports
 */

import { xJetAssertionError } from '@errors/assertion.error';

/**
 * The assertion count of the test that is running.
 *
 * @remarks
 * Each matcher call adds one to `count` through {@link countAssertion}.
 * The runner clears the state with {@link resetAssertions} before a test and checks it with {@link verifyAssertions} after.
 * One state serves the whole process, since a runner executes one test at a time per context.
 *
 * @since 3.0.0
 */

const assertionState: AssertionStateInterface = { count: 0, required: false };

/**
 * Records that a matcher ran.
 *
 * @remarks
 * `MatcherService` calls this before every matcher, including a matcher that later fails
 * and one chained after `.resolves` or `.rejects`, which counts when the call starts.
 *
 * @example
 * ```ts
 * resetAssertions();
 * countAssertion();
 * countAssertion();
 * verifyAssertions(); // passes, the test declared nothing
 * ```
 *
 * @since 3.0.0
 */

export function countAssertion(): void {
    assertionState.count++;
}

/**
 * Declares the exact number of assertions that the current test must run.
 *
 * @param count - The number of matcher calls to expect, a non-negative integer
 *
 * @throws TypeError - When `count` is not a non-negative integer
 *
 * @remarks
 * Use it in a test that asserts inside a callback, such as an event handler or a `then`,
 * so the test fails when the callback never fires.
 * The check runs in {@link verifyAssertions} after the test body finishes.
 * A later call replaces the earlier count.
 *
 * @example
 * ```ts
 * test('should emit twice', () => {
 *     expect.assertions(2);
 *     emitter.on('data', (value) => expect(value).toBeDefined());
 *     emitter.emit('data', 1);
 *     emitter.emit('data', 2);
 * });
 * ```
 *
 * @see hasAssertions
 * @since 3.0.0
 */

export function assertions(count: number): void {
    if (!Number.isInteger(count) || count < 0) {
        throw new TypeError(`expect.assertions() expects a non-negative integer. Received ${ String(count) }.`);
    }

    assertionState.expected = count;
}

/**
 * Declares that the current test must run at least one assertion.
 *
 * @remarks
 * Use it when the number of assertions depends on the data,
 * such as one assertion per item of a list that must not be empty.
 * The check runs in {@link verifyAssertions} after the test body finishes.
 *
 * @example
 * ```ts
 * test('should validate every row', () => {
 *     expect.hasAssertions();
 *     for (const row of rows) expect(row.id).toBeDefined();
 * });
 * ```
 *
 * @see assertions
 * @since 3.0.0
 */

export function hasAssertions(): void {
    assertionState.required = true;
}

/**
 * Clears the assertion count and every declaration before a test runs.
 *
 * @remarks
 * The runner calls this before each test, so a count never leaks from one test into the next.
 *
 * @example
 * ```ts
 * resetAssertions();
 * getAssertionCount(); // 0
 * ```
 *
 * @since 3.0.0
 */

export function resetAssertions(): void {
    assertionState.count = 0;
    assertionState.required = false;
    assertionState.expected = undefined;
}

/**
 * Returns the number of matchers that ran since the last {@link resetAssertions}.
 *
 * @returns The number of matcher calls in the current test
 *
 * @remarks
 * A reporter can print this count next to the result of a test.
 *
 * @example
 * ```ts
 * resetAssertions();
 * expect(1).toBe(1);
 * getAssertionCount(); // 1
 * ```
 *
 * @since 3.0.0
 */

export function getAssertionCount(): number {
    return assertionState.count;
}

/**
 * Checks the assertion count against the declarations of the test that just finished.
 *
 * @throws xJetAssertionError - When the count differs from `expect.assertions(n)`,
 * or when `expect.hasAssertions()` was declared and no matcher ran
 *
 * @remarks
 * The runner calls this after the test body and its `afterEach` hooks finish.
 * A test without a declaration always passes the check.
 * The exact count wins when a test declares both.
 *
 * @example
 * ```ts
 * resetAssertions();
 * assertions(1);
 * verifyAssertions(); // throws, no matcher ran
 * ```
 *
 * @since 3.0.0
 */

export function verifyAssertions(): void {
    const { count, expected, required } = assertionState;

    if (expected !== undefined) {
        if (count !== expected) throw new xJetAssertionError('assertions', expected, count);

        return;
    }

    if (required && count === 0) throw new xJetAssertionError('hasAssertions', undefined, count);
}
