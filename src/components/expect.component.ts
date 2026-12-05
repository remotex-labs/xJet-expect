/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { BoundMatchersType } from '@interfaces/matchers.interface';

/**
 * Imports
 */

import { Matchers } from '@providers/matchers.provider';
import { Patterns } from '@providers/patterns.provider';
import { MatcherService } from '@services/matcher.service';
import { assertions, hasAssertions } from '@components/assertion.component';

/**
 * Installs every matcher of {@link Matchers} on the prototype of {@link MatcherService}.
 *
 * @remarks
 * Each installed method forwards its name, the matcher, and its arguments to `MatcherService.invoke`,
 * which applies the `.not`, `.resolves`, and `.rejects` modifiers before the matcher runs.
 * The method takes the name of its matcher, so a stack trace and the assertion chain both show `toEqual`
 * rather than an anonymous wrapper.
 * Adding a matcher to {@link Matchers} is enough to make it available on every `expect` result.
 *
 * @since 1.0.0
 */

for (const key of Object.keys(Matchers) as Array<keyof typeof Matchers>) {
    const proto = <MatcherService & BoundMatchersType> MatcherService.prototype;
    const matcherFn = Matchers[key];

    Object.defineProperty(proto, key, {
        value: function (...args: Array<unknown>) {
            return this.invoke(key, matcherFn, args);
        }
    });

    Object.defineProperty(proto[key], 'name', { value: key });
}

/**
 * Creates the matcher chain for a received value.
 *
 * @param received - The value to assert on
 * @param rest - Extra arguments, which always throw
 * @returns A {@link MatcherService} that carries every matcher of {@link Matchers}
 *
 * @throws Error - When more than one argument is passed
 *
 * @remarks
 * A second argument is almost always a misplaced expected value, such as `expect(a, b).toBe()`,
 * so it fails loudly instead of being ignored.
 *
 * @since 1.0.0
 */

const coreExpect = (received: unknown, ...rest: Array<never>): MatcherService & BoundMatchersType => {
    if (rest.length > 0) {
        throw new Error(`Expect takes at most one argument. Received ${ rest.length + 1 } arguments instead.`);
    }

    return new MatcherService(received) as MatcherService & BoundMatchersType;
};

/**
 * The assertion count declarations that `expect` exposes as static methods.
 *
 * @remarks
 * A test calls `expect.assertions(n)` or `expect.hasAssertions()`,
 * and the runner checks the declaration after the test through `verifyAssertions`.
 *
 * @since 3.0.0
 */

const AssertionCount = { assertions, hasAssertions } as const;

/**
 * The `expect` function, with the asymmetric matchers and the assertion count declarations attached.
 *
 * @remarks
 * Call it with the received value and chain a matcher, optionally after `.not`, `.resolves`, or `.rejects`.
 * The static members build asymmetric matchers, such as `expect.any(Number)`,
 * and declare assertion counts, such as `expect.assertions(2)`.
 * The xJet runner installs this function as the global `expect`.
 *
 * @example
 * ```ts
 * expect(2 + 2).toBe(4);
 * expect({ id: 1, name: 'a' }).toEqual(expect.objectContaining({ id: 1 }));
 * expect([ 1, 2 ]).not.toContain(3);
 * await expect(Promise.resolve('ok')).resolves.toBe('ok');
 * ```
 *
 * @see Patterns
 * @see Matchers
 * @see MatcherService
 *
 * @since 3.0.0
 */

export const expect: typeof coreExpect & typeof Patterns & typeof AssertionCount =
    Object.assign(coreExpect, Patterns, AssertionCount);

/**
 * The name that {@link expect} had from version 2.0.0 to 2.1.x.
 *
 * @deprecated Use {@link expect}. This alias will be removed in 4.0.0.
 *
 * @remarks
 * It is the same function, so code that imports `xExpect` keeps working while it moves to `expect`.
 *
 * @example
 * ```ts
 * xExpect === expect; // true
 * ```
 *
 * @since 3.0.0
 */

export const xExpect: typeof expect = expect;
