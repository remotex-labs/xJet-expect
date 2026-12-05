/**
 * Imports
 */

import { toThrow } from '@matchers/functions.matcher';
import { toHaveLength, toMatch } from '@matchers/string.matcher';
import { toBeCloseTo, toBeGreaterThan } from '@matchers/number.matcher';
import { toBeTruthy, toBeFalsy, toBeDefined } from '@matchers/equality.matcher';
import { toHaveLastReturnedWith, toHaveNthReturnedWith } from '@matchers/mock.matcher';
import { toHaveBeenLastCalledWith, toHaveBeenNthCalledWith } from '@matchers/mock.matcher';
import { toHaveReturned, toHaveReturnedTimes, toHaveReturnedWith } from '@matchers/mock.matcher';
import { toBeGreaterThanOrEqual, toBeLessThan, toBeLessThanOrEqual } from '@matchers/number.matcher';
import { toHaveBeenCalled, toHaveBeenCalledTimes, toHaveBeenCalledWith } from '@matchers/mock.matcher';
import { toBe, toEqual, toStrictEqual, toBeNull, toBeUndefined, toBeNaN } from '@matchers/equality.matcher';
import { toHaveProperty, toBeInstanceOf, toContain, toContainEqual, toMatchObject } from '@matchers/object.matcher';

/**
 * Every matcher that an `expect` result carries, keyed by its method name.
 *
 * @remarks
 * Each value is a plain function that runs with a {@link MatcherService} as `this`.
 * `expect.component` installs every entry on the prototype of the service,
 * and the matcher types of `expect` derive from this object,
 * so a new entry needs no other registration.
 * `toThrowError` points at the same function as `toThrow`, which keeps specs ported from Jest working.
 *
 * @example
 * ```ts
 * Object.keys(Matchers).includes('toStrictEqual'); // true
 * Matchers.toThrowError === Matchers.toThrow;      // true
 * ```
 *
 * @see MatcherService
 * @since 3.0.0
 */

export const Matchers = {
    // functions
    toThrow,
    toThrowError: toThrow,

    // strings
    toMatch,
    toHaveLength,

    // objects
    toContain,
    toMatchObject,
    toHaveProperty,
    toBeInstanceOf,
    toContainEqual,

    // equality
    toBe,
    toEqual,
    toBeNaN,
    toStrictEqual,
    toBeNull,
    toBeFalsy,
    toBeTruthy,
    toBeDefined,
    toBeUndefined,

    // numbers
    toBeCloseTo,
    toBeLessThan,
    toBeGreaterThan,
    toBeLessThanOrEqual,
    toBeGreaterThanOrEqual,

    // mock
    toHaveReturned,
    toHaveBeenCalled,
    toHaveReturnedTimes,
    toHaveReturnedWith,
    toHaveBeenCalledWith,
    toHaveBeenCalledTimes,
    toHaveNthReturnedWith,
    toHaveLastReturnedWith,
    toHaveBeenNthCalledWith,
    toHaveBeenLastCalledWith
} as const;
