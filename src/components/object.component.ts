/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { AbstractPattern } from '@patterns/abstract.pattern';
import type { CompareStateInterface } from '@components/interfaces/object-component.interface';

/**
 * Checks if a given value is an instance of the specified constructor.
 *
 * @param constructor - The constructor function to check against
 * @param value - The value to test
 *
 * @returns True if the value is not null or undefined and its constructor matches the specified constructor; otherwise false
 *
 * @example
 * ```ts
 * class MyClass {}
 * const instance = new MyClass();
 * console.log(isA(MyClass, instance)); // true
 * console.log(isA(Array, instance));   // false
 * ```
 *
 * @since 1.0.0
 */

export function isA(constructor: unknown, value: unknown): boolean {
    return value !== null && value !== undefined && (value.constructor === constructor || typeof value === 'function');
}

/**
 * Checks if the specified key exists as an own property on the given object.
 *
 * @param obj - The object to check for the key
 * @param key - The property key (string or symbol) to look for
 *
 * @returns True if the object has the specified own property key; otherwise false
 *
 * @example
 * ```ts
 * const obj = { foo: 123 };
 * console.log(hasKey(obj, 'foo'));   // true
 * console.log(hasKey(obj, 'bar'));   // false
 * ```
 *
 * @since 1.0.0
 */

export function hasKey(obj: unknown, key: string | symbol): boolean {
    if (obj == null || (typeof obj !== 'object' && typeof obj !== 'function'))
        return false;

    return key in obj || Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * Determines whether the given object implements the `AbstractPattern` interface.
 *
 * @param obj - The object to test
 *
 * @returns A type guard indicating whether the object has a `matches` method
 *
 * @remarks
 * This function checks if the object is truthy and has a `matches` method,
 * which is expected for objects implementing `AbstractPattern`.
 *
 * @example
 * ```ts
 * if (isAsymmetric(someObj)) {
 *   someObj.matches(value);
 * }
 * ```
 *
 * @see AbstractPattern - The interface that defines the `matches` method
 *
 * @since 1.0.0
 */

export function isAsymmetric(obj: unknown): obj is AbstractPattern {
    return !!obj && hasKey(obj, 'expectedLabel') && isA(Function, (obj as AbstractPattern).matches);
}

/**
 * Attempts an asymmetric match between two values if either implements `AbstractPattern`.
 *
 * @param a - The first value to test for asymmetric matching
 * @param b - The second value to test for asymmetric matching
 *
 * @returns `true` if `a` matches `b`, `false` if it does not match,
 * `undefined` if neither value implements asymmetric matching or if both do (defer)
 *
 * @remarks
 * This function uses the `isAsymmetric` type guard to detect if either value implements
 * the `AbstractPattern` interface. If both are asymmetric, the comparison is deferred by returning `undefined`.
 * If only one is asymmetric, it performs the match accordingly.
 *
 * @example
 * ```ts
 * const pattern = { matches: (v: any) => v > 10 };
 * console.log(asymmetricMatch(pattern, 15)); // true
 * ```
 *
 * @see isAsymmetric - Helper to detect asymmetric matchers
 * @see AbstractPattern - Interface defining the `matches` method
 *
 * @since 1.0.0
 */

export function asymmetricMatch(a: unknown, b: unknown): boolean | undefined {
    const asymmetricA = isAsymmetric(a);
    const asymmetricB = isAsymmetric(b);

    if (asymmetricA && asymmetricB) {
        return undefined; // Defer comparison; neither dominates
    }

    if (asymmetricA) return a.matches(b);
    if (asymmetricB) return b.matches(a);

    return undefined;
}

/**
 * Lists the keys that a deep comparison checks on an object.
 *
 * @param object - The object to read
 * @returns The own enumerable string keys, followed by the own enumerable symbol keys
 *
 * @remarks
 * Symbol keys count like string keys, so `{ [id]: 1 }` differs from `{ [id]: 2 }`.
 *
 * @since 3.0.0
 */

function comparedKeys(object: object): Array<string | symbol> {
    const keys: Array<string | symbol> = Object.keys(object);
    for (const symbol of Object.getOwnPropertySymbols(object)) {
        if (Object.prototype.propertyIsEnumerable.call(object, symbol)) keys.push(symbol);
    }

    return keys;
}

/**
 * Compares two arrays, or two objects key by key.
 *
 * @param a - The first array or object
 * @param b - The second array or object
 * @param state - The comparison options and the objects on the current path
 * @returns `true` when every item or key of `a` matches the same item or key of `b`
 *
 * @remarks
 * Two arrays must always hold the same number of items, and each item compares by the same rules.
 * With `strictCheck` alone, as in `toEqual`, a key holding `undefined` equals a missing key on the other side,
 * and a missing key still lets a pattern on the other side decide.
 * With `strictTypes` as well, as in `toStrictEqual`, both objects must hold exactly the same keys,
 * and an array with a hole never equals an array holding `undefined` at that index.
 * Without `strictCheck`, `b` may carry extra keys, which is how {@link equals} supports partial matching.
 * Each value goes back through {@link compare}, so nested asymmetric matchers apply at any depth.
 *
 * @since 3.0.0
 */

function deepEquals(a: object, b: object, state: CompareStateInterface): boolean {
    if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) return false;

        for (let i = 0; i < a.length; i++) {
            if (state.strictTypes && (i in a) !== (i in b)) return false;
            if (!compare(a[i], b[i], state)) return false;
        }

        return true;
    }

    const aRecord = a as Record<string | symbol, unknown>;
    const bRecord = b as Record<string | symbol, unknown>;

    if (state.strictCheck && !state.strictTypes) {
        const read = (record: Record<string | symbol, unknown>, key: string | symbol): unknown =>
            Object.hasOwn(record, key) ? record[key] : undefined;

        for (const key of new Set([ ...comparedKeys(a), ...comparedKeys(b) ])) {
            if (!compare(read(aRecord, key), read(bRecord, key), state)) return false;
        }

        return true;
    }

    const aKeys = comparedKeys(a);
    if (state.strictCheck && aKeys.length !== comparedKeys(b).length) return false;

    for (const key of aKeys) {
        if (!hasKey(b, key) || !compare(aRecord[key], bRecord[key], state)) return false;
    }

    return true;
}

/**
 * Compares two Maps entry by entry.
 *
 * @param a - The first Map
 * @param b - The second Map
 * @param state - The comparison options and the objects on the current path
 * @returns `true` when both Maps have the same size and every entry of `a` has an equal entry in `b`
 *
 * @remarks
 * A key that `b` holds by identity is checked first.
 * An object key falls back to a deep search, so two Maps keyed by equal objects compare as equal.
 * The order of the entries does not matter.
 *
 * @since 3.0.0
 */

function mapEquals(a: Map<unknown, unknown>, b: Map<unknown, unknown>, state: CompareStateInterface): boolean {
    if (a.size !== b.size) return false;

    outer: for (const [ key, value ] of a) {
        if (b.has(key) && compare(value, b.get(key), state)) continue;
        for (const [ otherKey, otherValue ] of b) {
            if (compare(key, otherKey, state) && compare(value, otherValue, state)) continue outer;
        }

        return false;
    }

    return true;
}

/**
 * Compares two Sets member by member.
 *
 * @param a - The first Set
 * @param b - The second Set
 * @param state - The comparison options and the objects on the current path
 * @returns `true` when both Sets have the same size and every member of `a` has an equal member in `b`
 *
 * @remarks
 * A member that `b` holds by identity is found directly, and any other member falls back to a deep search.
 * The order of the members does not matter.
 *
 * @since 3.0.0
 */

function setEquals(a: Set<unknown>, b: Set<unknown>, state: CompareStateInterface): boolean {
    if (a.size !== b.size) return false;

    outer: for (const item of a) {
        if (b.has(item)) continue;
        for (const other of b) {
            if (compare(item, other, state)) continue outer;
        }

        return false;
    }

    return true;
}

/**
 * Compares the bytes of two binary views.
 *
 * @param a - The bytes of the first value
 * @param b - The bytes of the second value
 * @returns `true` when both hold the same bytes in the same order
 *
 * @remarks
 * An `ArrayBuffer` and a `DataView` have no enumerable keys,
 * so without this check any two of them would compare as equal.
 *
 * @since 3.0.0
 */

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }

    return true;
}

/**
 * Compares the values that keep their content outside of their enumerable keys.
 *
 * @param tag - The `Object.prototype.toString` tag that both values share
 * @param a - The first value
 * @param b - The second value
 * @returns The result for a value that this function decides, or `undefined` to continue with the keys
 *
 * @remarks
 * A Date compares by time, so two invalid Dates are not equal, as in Jest.
 * A RegExp compares by source and flags, and a boxed primitive by its primitive value.
 * Binary data compares byte by byte, and a URL by its `href`.
 * An Error must match by `message`, as in Jest, and then continues to its enumerable keys.
 * `toStrictEqual` also compares the prototypes, so a `TypeError` still differs from an `Error` there.
 *
 * @since 3.0.0
 */

function compareSpecial(tag: string, a: object, b: object): boolean | undefined {
    switch (tag) {
        case '[object Date]': {
            const aTime = (a as Date).getTime();
            const bTime = (b as Date).getTime();

            return aTime === bTime;
        }
        case '[object RegExp]':
            return (a as RegExp).source === (b as RegExp).source && (a as RegExp).flags === (b as RegExp).flags;
        case '[object Number]':
        case '[object String]':
        case '[object Boolean]':
            return Object.is(a.valueOf(), b.valueOf());
        case '[object ArrayBuffer]':
            return bytesEqual(new Uint8Array(a as ArrayBuffer), new Uint8Array(b as ArrayBuffer));
        case '[object DataView]': {
            const aView = a as DataView;
            const bView = b as DataView;

            return bytesEqual(
                new Uint8Array(aView.buffer, aView.byteOffset, aView.byteLength),
                new Uint8Array(bView.buffer, bView.byteOffset, bView.byteLength)
            );
        }
        case '[object Error]':
            if ((a as Error).message !== (b as Error).message) return false;
            break;
    }

    if (globalThis.URL && a instanceof globalThis.URL && b instanceof globalThis.URL) return a.href === b.href;

    return undefined;
}

/**
 * Checks whether a partial match compares a value key by key, whatever the kind of the other value.
 *
 * @param value - The expected value of a partial match
 * @returns `true` for an object that is not an array, an Error, a Date, a Map, or a Set
 *
 * @remarks
 * `toMatchObject` treats such an object as a list of required keys, as Jest does,
 * so an expected object without keys matches any received object.
 *
 * @since 3.0.0
 */

function isSubsetObject(value: object): boolean {
    return !Array.isArray(value) && !(value instanceof Error) && !(value instanceof Date)
        && !(value instanceof Map) && !(value instanceof Set);
}

/**
 * Compares two values with the options that {@link equals} and {@link strictEquals} share.
 *
 * @param a - The first value
 * @param b - The second value
 * @param state - The comparison options and the objects on the current path
 * @returns `true` when the two values are equal under the given options
 *
 * @remarks
 * An asymmetric matcher on either side decides the result before any other check,
 * so `expect.not.stringContaining('x')` also matches `null`.
 * Two objects must share their `Object.prototype.toString` tag,
 * so a plain object never equals an array, a Date, a Map, or a typed array of another kind.
 * A partial match skips that check for an expected plain object, which only lists the keys it requires.
 * {@link compareSpecial} handles the values that keep their content outside of their keys,
 * and Maps, Sets, arrays, and objects compare by content.
 *
 * A pair of objects already on the current path compares as equal when both sides point back to the same pair,
 * which ends the recursion on circular structures.
 *
 * @since 3.0.0
 */

function compare(a: unknown, b: unknown, state: CompareStateInterface): boolean {
    if (Object.is(a, b)) return true;

    const asymmetricResult = asymmetricMatch(a, b);
    if (asymmetricResult !== undefined) return asymmetricResult;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;

    const tag = Object.prototype.toString.call(a);
    const subset = !state.strictCheck && isSubsetObject(a);
    if (!subset && tag !== Object.prototype.toString.call(b)) return false;
    if (state.strictTypes && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;

    const special = subset ? undefined : compareSpecial(tag, a, b);
    if (special !== undefined) return special;

    const depth = state.aStack.lastIndexOf(a);
    if (depth !== -1) return state.bStack[depth] === b;

    state.aStack.push(a);
    state.bStack.push(b);

    let result: boolean;
    if (subset) result = deepEquals(a, b, state);
    else if (a instanceof Map && b instanceof Map) result = mapEquals(a, b, state);
    else if (a instanceof Set && b instanceof Set) result = setEquals(a, b, state);
    else result = deepEquals(a, b, state);

    state.aStack.pop();
    state.bStack.pop();

    return result;
}

/**
 * Determines whether two values are deeply equal.
 *
 * @param a - The first value to compare
 * @param b - The second value to compare
 * @param strictCheck - Whether both sides must hold the same keys, `true` by default
 * @returns `true` if the values are equal, otherwise `false`
 *
 * @remarks
 * The comparison follows the `toEqual` rules of Jest:
 * - Primitives compare with `Object.is`, so `NaN` equals `NaN` and `+0` differs from `-0`.
 * - Two objects must be of the same kind, so a plain object never equals an array, a Date, or a Map.
 * - A Map compares its entries and a Set its members, in any order.
 * - An Error compares by `message`, a boxed primitive by its value, and binary data byte by byte.
 * - A key holding `undefined` equals a missing key, and symbol keys count like string keys.
 * - The prototype of an object is ignored, so a class instance equals a plain object with the same keys.
 *
 * An asymmetric matcher on either side, at any depth, decides the match for its position.
 * Circular structures compare without recursing forever.
 *
 * Pass `false` as `strictCheck` for the partial match of `toMatchObject`,
 * where an expected plain object only lists the keys that `b` must have.
 * Use {@link strictEquals} when the prototype and `undefined` properties matter.
 *
 * @example
 * ```ts
 * equals(1, 1);                                // true
 * equals({ x: 1 }, { x: 1, y: undefined });    // true
 * equals(new Set([ 1, 2 ]), new Set([ 2, 1 ])); // true
 * equals({}, []);                              // false
 * equals({ x: 1 }, { x: 1, y: 2 }, false);     // true
 * equals([ 1, 2 ], [ 1, 2, 3 ], false);        // false
 * ```
 *
 * @see strictEquals
 * @since 1.0.0
 */

export function equals(a: unknown, b: unknown, strictCheck = true): boolean {
    return compare(a, b, { strictCheck, strictTypes: false, aStack: [], bStack: [] });
}

/**
 * Determines whether two values are deeply equal and share the same types at every level.
 *
 * @param a - The first value to compare
 * @param b - The second value to compare
 * @returns `true` if the values are equal and every nested object has the same prototype, otherwise `false`
 *
 * @remarks
 * Applies every rule of {@link equals} with a full key match, and adds three more:
 * - Every pair of objects must share a prototype, so a class instance never equals a plain object.
 * - Both sides must hold the same keys, so a key holding `undefined` differs from a missing key.
 * - Arrays must have holes at the same indexes, so `[ , 1 ]` never equals `[ undefined, 1 ]`.
 *
 * This is the comparison behind `toStrictEqual`.
 *
 * @example
 * ```ts
 * class Point { x = 1; }
 *
 * equals(new Point(), { x: 1 });       // true
 * strictEquals(new Point(), { x: 1 }); // false
 * ```
 *
 * @see equals
 * @since 3.0.0
 */

export function strictEquals(a: unknown, b: unknown): boolean {
    return compare(a, b, { strictCheck: true, strictTypes: true, aStack: [], bStack: [] });
}

/**
 * Serializes an {@link Error} object into a generic key-value object.
 *
 * @template T - The type of values in the returned record (defaults to `unknown`).
 * @param error - The error instance to serialize.
 * @returns A record containing all own enumerable properties of the error,
 *          including `name`, `message`, and `stack`.
 *
 * @remarks
 * This function ensures that all enumerable properties of the error are preserved,
 * while always including the standard `name`, `message`, and `stack` properties.
 * It is useful for structured logging, transmitting errors across process boundaries,
 * or converting errors to a format suitable for JSON serialization.
 *
 * @example
 * ```ts
 * try {
 *   throw new Error("Something went wrong");
 * } catch (err) {
 *   const serialized = serializesError<string>(err);
 *   console.log(serialized.name); // "Error"
 *   console.log(serialized.message); // "Something went wrong"
 * }
 * ```
 *
 * @since 2.1.0
 */

export function serializesError<T = unknown>(error: Error): Record<string, T> {
    const json: Record<string, unknown> = {};

    // Copy all own (non-inherited) enumerable properties
    for (const key of Object.keys(error)) {
        const value = error[key as keyof Error];
        if(value) json[key] = value;
    }

    // Ensure `name`, `message`, and `stack` are included
    json.name = error.name;
    json.stack = error.stack;
    json.message = error.message;

    return <Record<string, T>> json;
}
