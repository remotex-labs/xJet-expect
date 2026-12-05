/**
 * Import will remove at compile time
 */

import type { MatcherService } from '@services/matcher.service';
import type { ConstructorType, FunctionType } from '@interfaces/functions.interface';

/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { xJetTypeError } from '@errors/type.error';
import { equals } from '@components/object.component';
import { DIM, MARK } from '@components/color.component';
import { getType } from '@diff/components/diff.component';
import { serialize } from '@components/serialize.component';
import { handleFailure, serializeOneLine } from '@handlers/matchers.handler';
import { ensureNotNullish, ensureType, handleDiffFailure } from '@handlers/matchers.handler';

/**
 * Ensures that the received value is a string or an iterable.
 *
 * @param expectedLabels - The argument labels for the failure statement
 *
 * @throws xJetTypeError - When the received value is neither a string nor iterable
 *
 * @remarks
 * `toContain` and `toContainEqual` search any iterable, such as an array, a `Set`, a typed array, or a `Buffer`,
 * as Jest does.
 *
 * @since 3.0.0
 */

function ensureIterable(this: MatcherService, expectedLabels: Array<string>): void {
    const received = this.received as { [Symbol.iterator]?: unknown } | null | undefined;
    if (typeof received === 'string' || (received != null && typeof received[Symbol.iterator] === 'function')) return;

    ensureType.call(this, received, [ 'string', 'iterable' ], 'Received', expectedLabels);
}

/**
 * Checks whether a value has a property, on itself or on its prototype chain.
 *
 * @param value - The value to read, which may be a primitive
 * @param key - The property name
 * @returns `true` when the value or one of its prototypes owns the key
 *
 * @remarks
 * A primitive reads through its wrapper object, so `''` has a `length`,
 * and an inherited property counts, so a typed array has a `length` and a plain object has `toString`, as in Jest.
 * `null` and `undefined` have no properties.
 *
 * @since 3.0.0
 */

function hasProperty(value: unknown, key: string): boolean {
    return value != null && key in Object(value);
}

/**
 * Asserts that the received object contains the specified property path,
 * and optionally that the value at that path equals the expected value.
 *
 * @param path - Dot-separated string or array of strings representing the property path.
 * @param expectedValue - Optional expected value at the given path.
 *
 * @throws xJetTypeError - Throws if the received value is null/undefined, or if path is not string/array.
 *
 * @remarks
 * This matcher supports nested properties using dot notation or an array of keys.
 * When the call passes `expectedValue` at all, the value at the path must deeply equal it.
 * That includes a falsy value such as `0` and an explicit `undefined`.
 *
 * @example
 * ```ts
 * expect({ a: { b: 42 } }).toHaveProperty('a.b', 42); // Passes
 * expect({ a: {} }).toHaveProperty(['a', 'b']); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveProperty(this: MatcherService<object>, path: string | Array<string>, expectedValue?: unknown): void {
    const expectedLabels = [ 'path', 'value' ];
    ensureNotNullish.call(this, this.received, 'Received', expectedLabels);
    ensureType.call(this, path, [ 'string', 'Array' ], 'Expected path', expectedLabels);

    let pass = true;
    let current = this.received;
    const pathFound: Array<string> = [];
    const pathArray = typeof path === 'string' ? path.split('.').filter(Boolean) : path;

    for (const segment of pathArray) {
        if (!hasProperty(current, String(segment))) {
            pass = false;
            break;
        }

        pathFound.push(segment);
        current = current[segment as keyof object];
    }

    const hasValue = arguments.length > 1;
    if (pass && hasValue) pass = equals(current, expectedValue);

    handleFailure.call(this, {
        pass,
        expectedLabels,
        handleNot(info) {
            info.push(`Expected: not ${ xterm.oliveGreen(serializeOneLine(pathArray)) }\n`);

            if (hasValue) {
                info.push(`Expected value: ${ xterm.oliveGreen(serializeOneLine(expectedValue)) }`);
            } else {
                info.push(`Received value:     ${ xterm.lightCoral(serializeOneLine(current)) }`);
            }
        },
        handleInfo(info) {
            info.push(`Expected path: ${ xterm.oliveGreen(serializeOneLine(pathArray)) }`);
            if (pathFound.length !== pathArray.length)
                info.push(`Received path: ${ xterm.lightCoral(serializeOneLine(pathFound)) }`);

            info.push('');
            if (hasValue) {
                info.push(`Expected value: ${ xterm.oliveGreen(serializeOneLine(expectedValue)) }`);
            }

            info.push(`Received value: ${ xterm.lightCoral(serializeOneLine(current)) }`);
        }
    });
}

/**
 * Asserts that the received value is an instance of the provided constructor.
 *
 * @param instance - Constructor function or class to match against.
 *
 * @throws xJetTypeError - Throws if `instance` is not a function.
 *
 * @remarks
 * Useful for validating that a value is created from a specific class or constructor.
 * Works with built-in classes as well as custom constructors.
 *
 * @example
 * ```ts
 * expect(new Date()).toBeInstanceOf(Date); // Passes
 * expect({}).toBeInstanceOf(Array); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toBeInstanceOf(this: MatcherService, instance: FunctionType | ConstructorType): void {
    const expectedLabels = [ 'expected' ];
    ensureType.call(this, instance, [ 'function' ], 'Expected', expectedLabels);

    const received = this.received;
    const pass = received instanceof instance;

    handleFailure.call(this, {
        pass,
        expectedLabels,
        handleNot(info) {
            info.push(`Expected constructor: not ${ xterm.oliveGreen(instance.name) }\n`);
        },
        handleInfo(info) {
            info.push(`Expected constructor: ${ xterm.oliveGreen(instance.name) }`);

            if (received !== null && typeof received === 'object' && Object.getPrototypeOf(received) !== null && 'constructor' in received) {
                info.push(`Received constructor: ${ xterm.lightCoral((received as object).constructor.name) }`);
            } else {
                info.push('\nReceived value has no prototype');
                info.push(`Received value: ${ xterm.lightCoral(serializeOneLine(received)) }`);
            }
        }
    });
}

/**
 * Asserts that the received string or array contains the expected value.
 *
 * @param expected - The value or substring to search for.
 *
 * @throws xJetTypeError - Throws if received is a string and expected is not a string,
 *                         or if received is not string/array.
 *
 * @remarks
 * For arrays, this matcher uses reference equality.
 * For strings, it checks for substring inclusion.
 * Use `toContainEqual` for deep equality in arrays.
 *
 * @example
 * ```ts
 * expect([1, 2, 3]).toContain(2); // Passes
 * expect('hello world').toContain('world'); // Passes
 * ```
 *
 * @since 3.0.0
 */

export function toContain(this: MatcherService<Iterable<unknown> | string>, expected: unknown): void {
    const expectedLabels = [ 'expected' ];
    ensureIterable.call(this, expectedLabels);

    const received = this.received;
    const receivedType = getType(received);

    if (typeof received === 'string' && typeof expected !== 'string') {
        throw new xJetTypeError({
            expectedLabels,
            message: `${ xterm.oliveGreen('expected') } value must be a string if ${ xterm.lightCoral('received') } value is a string`,
            expected: { value: expected, type: getType(expected) },
            received: { value: received, type: receivedType },
            assertionChain: this.assertionChain
        });
    }

    const index = typeof received === 'string' ? received.indexOf(<string> expected) : Array.from(received).indexOf(expected);
    const pass = index !== -1;

    handleFailure.call(this, {
        pass,
        expectedLabels,
        comment: 'indexOf',
        handleNot(info) {
            if (receivedType === 'string') {
                info.push(`Expected substring: not ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
                info.push(`Received string:        ${ xterm.lightCoral(serializeOneLine(received)).replace(
                    String(expected), xterm.inverse(String(expected))
                ) }`);
            } else {
                info.push(`Expected value: not ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
                info.push(`Received array:     ${ xterm.lightCoral(serializeOneLine(received)).replace(
                    serializeOneLine(expected), xterm.inverse(serializeOneLine(expected))
                ) }`);
            }
        },
        handleInfo(info) {
            if (receivedType === 'string') {
                info.push(`Expected substring: ${ xterm.oliveGreen(serialize(expected, '').join('\n')) }`);
                info.push(`Received string:    ${ xterm.lightCoral(serialize(received, '').join('\n')) }`);
            } else {
                const x = [ ...received ].findIndex(item =>
                    equals(item, expected)
                );

                if (x !== -1) {
                    info.push(
                        DIM(
                            'Looks like you wanted to test for object/array equality with the stricter `toContain` matcher.\n' +
                            `You probably need to use \`${ MARK('toContainEqual') }\` instead.\n`
                        )
                    );
                }

                info.push(`Expected value: ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
                info.push(`Received array: ${ xterm.lightCoral(serializeOneLine(received)) }`);
            }
        }
    });
}

/**
 * Asserts that the received array contains an element deeply equal to the expected value.
 *
 * @param expected - The value to search for using deep equality.
 *
 * @throws xJetTypeError - Throws if received is not an array.
 *
 * @remarks
 * Use this matcher when you need deep equality comparison (e.g., objects or arrays inside an array).
 * For primitive arrays or substring checks, use `toContain`.
 *
 * @example
 * ```ts
 * expect([{ a: 1 }, { b: 2 }]).toContainEqual({ a: 1 }); // Passes
 * ```
 *
 * @since 3.0.0
 */

export function toContainEqual(this: MatcherService<Iterable<unknown> | string>, expected: unknown): void {
    const expectedLabels = [ 'expected' ];
    ensureIterable.call(this, expectedLabels);

    const received = this.received;

    const index = Array.from(received).findIndex(item => equals(item, expected));

    const pass = index !== -1;
    handleFailure.call(this, {
        pass,
        expectedLabels,
        comment: 'deep equality',
        handleNot(info) {
            info.push(`Expected value: not ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            info.push(`Received array:     ${ xterm.lightCoral(serializeOneLine(received)).replace(
                serializeOneLine(expected), xterm.inverse(serializeOneLine(expected))
            ) }`);
        },
        handleInfo(info) {
            if (typeof received === 'string' && typeof expected === 'string' && received.includes(expected)) {
                info.push(
                    DIM(
                        'Looks like you wanted to test for string equality with the stricter `toContainEqual` matcher. ' +
                        'You probably need to use `toContain` instead.\n'
                    )
                );
            }

            info.push(`Expected: ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            info.push(`Received: ${ xterm.lightCoral(serializeOneLine(received)) }`);
        }
    });
}

/**
 * Asserts that the received object matches the expected object.
 * Performs a deep equality comparison for all keys in the expected object.
 *
 * @param expected - The expected object to match against.
 *
 * @throws xJetTypeError - Throws if received or expected is not an object.
 *
 * @remarks
 * Only the keys present in `expected` are checked. Extra keys in the received object are ignored.
 * Useful for partial object matching.
 *
 * @example
 * ```ts
 * expect({ a: 1, b: 2 }).toMatchObject({ a: 1 }); // Passes
 * expect({ a: 1 }).toMatchObject({ a: 1, b: 2 }); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toMatchObject(this: MatcherService<object>, expected: object): void {
    const expectedLabels = [ 'expected' ];
    ensureNotNullish.call(this, this.received, 'Received', expectedLabels);
    ensureType.call(this, this.received, [ 'object' ], 'Received', expectedLabels);
    ensureNotNullish.call(this, expected, 'Expected', expectedLabels);
    ensureType.call(this, expected, [ 'object' ], 'Expected', expectedLabels);

    const received = this.received;
    const pass = equals(expected, received, false);

    handleDiffFailure.call(this, {
        pass,
        expected,
        expectedLabels
    });
}
