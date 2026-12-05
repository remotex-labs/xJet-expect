/**
 * Imports
 */

import { AnyPattern } from '@patterns/any.pattern';
import { ArrayOfPattern } from '@patterns/array-of.pattern';
import { CloseToPattern } from '@patterns/close-to.pattern';
import { AnythingPattern } from '@patterns/anything.pattern';
import { StringMatchingPattern } from '@patterns/string-matching.pattern';
import { ArrayContainingPattern } from '@patterns/array-containing.pattern';
import { ObjectContainingPattern } from '@patterns/object-containing.pattern';
import { StringContainingPattern } from '@patterns/string-containing.pattern';

/**
 * The asymmetric matcher factories that `expect` exposes as static methods.
 *
 * @remarks
 * Each factory returns a pattern that any equality check accepts in place of a value, at any depth.
 * The `not` group holds the same factories with the match inverted.
 * `any` and `anything` have no inverse, since `not.anything()` could only match `null` and `undefined`.
 *
 * @example
 * ```ts
 * expect({ id: 1, tags: [ 'a' ] }).toEqual({
 *     id: Patterns.any(Number),
 *     tags: Patterns.arrayContaining([ 'a' ])
 * });
 *
 * expect({ id: 2 }).toEqual(Patterns.not.objectContaining({ id: 1 })); // passes
 * ```
 *
 * @since 1.0.0
 */

export const Patterns = {
    any: AnyPattern.create,
    anything: AnythingPattern.create,
    closeTo: CloseToPattern.create.bind(null, false),
    arrayOf: ArrayOfPattern.create.bind(null, false),
    stringMatching: StringMatchingPattern.create.bind(null, false),
    arrayContaining: ArrayContainingPattern.create.bind(null, false),
    objectContaining: ObjectContainingPattern.create.bind(null, false),
    stringContaining: StringContainingPattern.create.bind(null, false),
    not: {
        closeTo: CloseToPattern.create.bind(null, true),
        arrayOf: ArrayOfPattern.create.bind(null, true),
        stringMatching: StringMatchingPattern.create.bind(null, true),
        arrayContaining: ArrayContainingPattern.create.bind(null, true),
        objectContaining: ObjectContainingPattern.create.bind(null, true),
        stringContaining: StringContainingPattern.create.bind(null, true)
    }
} as const;
