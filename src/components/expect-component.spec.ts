/**
 * Imports
 */

import { xJetExpectError } from '@errors/expect.error';
import { Matchers } from '@providers/matchers.provider';
import { MatcherService } from '@services/matcher.service';
import { expect as xExpect } from '@components/expect.component';

/**
 * Tests
 */

describe('coreExpect function', () => {
    test('throws if more than one argument is passed', () => {
        expect(() => (xExpect as any)(1, 2)).toThrow(
            'Expect takes at most one argument. Received 2 arguments instead.'
        );
    });

    test('returns a MatcherService instance augmented with matcher methods', () => {
        const received = 42;
        const result = xExpect(received);

        // Should be an instance of MatcherService
        expect(result).toBeInstanceOf(MatcherService);

        // Should have all matcher methods dynamically added
        Object.keys(Matchers).forEach((matcherName) => {
            expect(typeof (result as any)[matcherName]).toBe('function');
        });
    });

    test('matcher method calls invoke with correct arguments', () => {
        const received = 'test';
        const matcherName = Object.keys(Matchers)[0];
        const matcherFn = (Matchers as any)[matcherName];

        // Spy on invoke method of MatcherService
        const result = xExpect(received);
        const invokeSpy = xJet.spyOn(result as any, 'invoke');
        invokeSpy.mockImplementation(xJet.fn());

        // Call the matcher method dynamically added
        (result as any)[matcherName]('arg1', 'arg2');

        expect(invokeSpy).toHaveBeenCalledWith(matcherName, matcherFn, [ 'arg1', 'arg2' ]);
    });
});

describe('xExpect', () => {
    test('should expose toThrowError as the same matcher as toThrow', () => {
        expect(Matchers.toThrowError).toBe(Matchers.toThrow);
        expect(() => xExpect(() => {
            throw new Error('boom');
        }).toThrowError('boom')).not.toThrow();
    });

    test('should match a thrown error by its code through an asymmetric matcher', () => {
        const error = Object.assign(new Error('missing'), { code: 'ENOENT' });
        const thrower = (): never => {
            throw error;
        };

        expect(() => xExpect(thrower).toThrow(xExpect.objectContaining({ code: 'ENOENT' }))).not.toThrow();
        expect(() => xExpect(thrower).toThrow(xExpect.objectContaining({ code: 'EACCES' }))).toThrow();
    });

    test('should apply asymmetric matchers nested inside the arguments of a call', () => {
        const mock = xJet.fn();
        mock('id', { user: { name: 'a', tags: [ 'x', 'y' ] } });

        const nested = { user: xExpect.objectContaining({ tags: xExpect.arrayContaining([ 'y' ]) }) };

        expect(() => xExpect(mock).toHaveBeenCalledWith(xExpect.any(String), nested)).not.toThrow();
        expect(() => xExpect(mock).toHaveBeenLastCalledWith('id', nested)).not.toThrow();
        expect(() => xExpect(mock).toHaveBeenNthCalledWith(1, 'id', xExpect.anything())).not.toThrow();
        expect(() => xExpect(mock).toHaveBeenCalledWith('id', { user: xExpect.objectContaining({ name: 'b' }) }))
            .toThrow();
    });

    test('should negate objectContaining under not', () => {
        expect(() => xExpect({ a: 2 }).toEqual(xExpect.not.objectContaining({ a: 1 }))).not.toThrow();
        expect(() => xExpect({ a: 1 }).toEqual(xExpect.not.objectContaining({ a: 1 }))).toThrow();
    });
});

describe('the false passes that expect used to report', () => {
    class Point {
        x = 1;
    }

    test.each(
        { case: 'two Maps with different values', a: new Map([[ 'k', 1 ]]), b: new Map([[ 'k', 2 ]]) },
        { case: 'two Sets with different members', a: new Set([ 1 ]), b: new Set([ 2 ]) },
        { case: 'two Errors with different messages', a: new Error('a'), b: new Error('b') },
        { case: 'an object and an array', a: {}, b: [] },
        { case: 'an object and a Date', a: {}, b: new Date(0) },
        { case: 'two boxed numbers', a: new Number(1), b: new Number(2) },
        { case: 'two ArrayBuffers of different sizes', a: new ArrayBuffer(2), b: new ArrayBuffer(3) },
        { case: 'two objects with different symbol values', a: { [Symbol.for('id')]: 1 }, b: { [Symbol.for('id')]: 2 } }
    )('should fail toEqual for $case', ({ a, b }: any) => {
        expect(() => xExpect(a).toEqual(b)).toThrow();
        expect(() => xExpect(a).not.toEqual(b)).not.toThrow();
    });

    test('should keep the Jest results for undefined properties and prototypes', () => {
        expect(() => xExpect({ a: 1, b: undefined }).toEqual({ a: 1 })).not.toThrow();
        expect(() => xExpect({ a: 1, b: undefined }).toStrictEqual({ a: 1 })).toThrow();
        expect(() => xExpect(new Point()).toEqual({ x: 1 })).not.toThrow();
        expect(() => xExpect(new Point()).toStrictEqual({ x: 1 })).toThrow();
    });

    test('should report a failure instead of crashing on an invalid Date, a sparse array, and two cycles', () => {
        const cycle = (value: number): object => {
            const object: Record<string, unknown> = { value };
            object.self = object;

            return object;
        };

         
        for (const [ a, b ] of [[ new Date('x'), new Date(0) ], [[ , 1 ], [ 2, 1 ]], [ cycle(1), cycle(2) ]]) {
            expect(() => xExpect(a).toEqual(b)).toThrow(xJetExpectError);
            expect(() => xExpect(a).toBe(b)).toThrow(xJetExpectError);
        }
    });
});
