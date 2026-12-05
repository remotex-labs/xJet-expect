/**
 * Import will remove at compile time
 */

import type { MatcherService } from '@services/matcher.service';

/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { xJetTypeError } from '@errors/type.error';
import { xJetExpectError } from '@errors/expect.error';
import { handleDiffFailure, handleFailure, serializeOneLine } from '@handlers/matchers.handler';
import { ensureNotNullish, ensureType, handleComparisonFailure } from '@handlers/matchers.handler';

/**
 * Helpers
 */

/**
 * Runs a callback and returns the value that it threw.
 *
 * @param callback - The code that must throw
 * @returns The thrown value
 *
 * @remarks
 * Fails the test when the callback returns normally,
 * so the assertions on the thrown value can never pass by accident.
 *
 * @since 3.0.0
 */

function thrownBy(callback: () => unknown): any {
    try {
        callback();
    } catch (error) {
        return error;
    }

    throw new Error('Expected the callback to throw');
}

/**
 * Tests
 */

describe('Matcher handlers', () => {
    function createMatcherService(
        received: unknown, notModifier = false, assertionChain = [ 'matcher' ], matcherName: string = ''
    ): MatcherService {
        return {
            received,
            matcherName,
            notModifier,
            assertionChain
        } as unknown as MatcherService;
    }

    describe('handleFailure', () => {
        test('throws xJetExpectError when shouldThrow true (pass=false, notModifier=false)', () => {
            const ms = createMatcherService('foo', false, undefined, 'testMatcher');
            const options = {
                pass: false,
                expected: 'bar',
                handleInfo(this: MatcherService, info: string[]) {
                    info.push('Info message');
                },
                handleNot(this: MatcherService, info: string[]) {
                    info.push('Not message');
                }
            };

            expect(() => handleFailure.call(ms, options)).toThrow(xJetExpectError);
            const error = thrownBy(() => handleFailure.call(ms, options));

            expect(error).toBeInstanceOf(xJetExpectError);
            expect(error.message).toContain('Info message');
            expect(error.matcherResult?.pass).toBe(false);
            expect(error.matcherResult?.name).toBe('testMatcher');
            expect(error.matcherResult?.expected).toBe('bar');
        });

        test('throws xJetExpectError when shouldThrow true (pass=true, notModifier=true)', () => {
            const ms = createMatcherService('foo', true);
            const options = {
                pass: true,
                name: 'testMatcher',
                expected: 'bar',
                handleInfo(this: MatcherService, info: string[]) {
                    info.push('Info message');
                },
                handleNot(this: MatcherService, info: string[]) {
                    info.push('Not message');
                }
            };

            expect(() => handleFailure.call(ms, options)).toThrow(xJetExpectError);
            const error = thrownBy(() => handleFailure.call(ms, options));

            expect(error).toBeInstanceOf(xJetExpectError);
            expect(error.message).toContain('Not message');
        });

        test('does NOT throw when shouldThrow false (pass=true, notModifier=false)', () => {
            const ms = createMatcherService('foo', false);
            const options = {
                pass: true,
                name: 'testMatcher'
            };

            expect(() => handleFailure.call(ms, options)).not.toThrow();
        });

        test('does NOT throw when shouldThrow false (pass=false, notModifier=true)', () => {
            const ms = createMatcherService('foo', true);
            const options = {
                pass: false,
                name: 'testMatcher'
            };

            expect(() => handleFailure.call(ms, options)).not.toThrow();
        });
    });

    describe('handleDiffFailure', () => {
        test('throws with diff and note when shouldThrow true', () => {
            const ms = createMatcherService('receivedVal', false);
            const options = {
                pass: false,
                name: 'diffMatcher',
                expected: 'expectedVal',
                note: 'Note about failure'
            };

            expect(() => handleDiffFailure.call(ms, options)).toThrow(xJetExpectError);

            const error = thrownBy(() => handleDiffFailure.call(ms, options));

            expect(error).toBeInstanceOf(xJetExpectError);
            expect(error.message).toContain('Note about failure');
            expect(error.message).toContain(xterm.oliveGreen(`- ${ xterm.inverse('expect') }edVal`));
            expect(error.message).toContain(xterm.lightCoral(`+ ${ xterm.inverse('receiv') }edVal`));
        });

        test('does NOT throw when shouldThrow false', () => {
            const ms = createMatcherService('receivedVal', true);
            const options = {
                pass: false,
                name: 'diffMatcher',
                expected: 'expectedVal'
            };

            expect(() => handleDiffFailure.call(ms, options)).not.toThrow();
        });
    });

    describe('handleComparisonFailure', () => {
        test('throws with formatted operator info when shouldThrow true', () => {
            const ms = createMatcherService(5, false);
            const options = {
                pass: false,
                name: 'compMatcher',
                expected: 10
            };
            const operator = '===';

            expect(() => handleComparisonFailure.call(ms, options, operator)).toThrow(
                xJetExpectError
            );

            const error = thrownBy(() => handleComparisonFailure.call(ms, options, operator));

            expect(error).toBeInstanceOf(xJetExpectError);
            expect(error.message).toContain('Expected: ===');
            expect(error.message).toContain('Received:');
        });

        test('does NOT throw when shouldThrow false', () => {
            const ms = createMatcherService(5, true);
            const options = {
                pass: false,
                name: 'compMatcher',
                expected: 10
            };
            const operator = '===';

            expect(() =>
                handleComparisonFailure.call(ms, options, operator)
            ).not.toThrow();
        });
    });

    describe('ensureType', () => {
        const context = createMatcherService(123, false);

        test('does not throw if type matches allowed types', () => {
            expect(() => ensureType.call(context, 123, [ 'number' ], 'Expected')).not.toThrow();
            expect(() => ensureType.call(context, 'test', [ 'string' ], 'Received')).not.toThrow();
            expect(() => ensureType.call(context, BigInt(10), [ 'bigint' ], 'Expected')).not.toThrow();
        });

        test('throws xJetTypeError if type does not match allowed types', () => {
            expect(() =>
                ensureType.call(context, 123, [ 'string' ], 'Expected')
            ).toThrow(xJetTypeError);

            expect(() =>
                ensureType.call(context, true, [ 'string', 'number' ], 'Received')
            ).toThrow(xJetTypeError);
        });

        test('throws with correct message and error properties', () => {
            const error = thrownBy(() => ensureType.call(context, true, [ 'string' ], 'Received'));

            expect(error).toBeInstanceOf(xJetTypeError);
            expect(error.message).toContain(xterm.lightCoral('Received'));
            expect(error.message).toContain('string');
        });
    });

    describe('ensureNotNullish', () => {
        const context = createMatcherService(123, false);

        test('does not throw for non-nullish values', () => {
            expect(() => ensureNotNullish.call(context, 0, 'Expected')).not.toThrow();
            expect(() => ensureNotNullish.call(context, false, 'Received')).not.toThrow();
            expect(() => ensureNotNullish.call(context, '', 'Expected')).not.toThrow();
            expect(() => ensureNotNullish.call(context, {}, 'Received')).not.toThrow();
        });

        test('throws xJetTypeError if value is null or undefined', () => {
            expect(() => ensureNotNullish.call(context, null, 'Expected')).toThrow(xJetTypeError);
            expect(() => ensureNotNullish.call(context, undefined, 'Received')).toThrow(xJetTypeError);
        });

        test('throws with correct message and error properties', () => {
            const error = thrownBy(() => ensureNotNullish.call(context, null, 'Expected'));

            expect(error).toBeInstanceOf(xJetTypeError);
            expect(error.message).toContain(xterm.oliveGreen('Expected'));
            expect(error.message).toContain('null');
        });
    });

    describe('serializeOneLine', () => {
        test('serializes simple values', () => {
            expect(serializeOneLine(123)).toContain('123');
            expect(serializeOneLine('abc')).toContain('abc');
            expect(serializeOneLine(true)).toContain('true');
        });

        test('serializes objects and arrays as a single-line string', () => {
            const obj = { a: 1, b: [ 2, 3 ] };
            const serialized = serializeOneLine(obj);
            expect(typeof serialized).toBe('string');
            expect(serialized).toMatch(/a/);
            expect(serialized).toMatch(/1/);
            expect(serialized).toMatch(/2/);
            expect(serialized).toMatch(/3/);
        });
    });
});
