/**
 * Imports
 */

import { URL } from 'url';
import { AbstractPattern } from '@patterns/abstract.pattern';
import { asymmetricMatch, equals, hasKey, isA, serializesError, strictEquals } from '@components/object.component';

/**
 * Helpers
 */

/**
 * An asymmetric matcher that matches one exact value.
 *
 * @remarks
 * It lets the `equals` specs check that a pattern on either side decides the match,
 * without depending on one of the built-in patterns.
 * It overrides `matches` directly, the way a subclass written before 3.0.0 does.
 *
 * @since 1.0.0
 */

class MockAsymmetricMatcher extends AbstractPattern {
    expectedLabel = 'MockAsymmetricMatcher';

    constructor(private expectedValue: unknown) {
        super('MockAsymmetricMatcher');
    }

    matches(actual: unknown): boolean {
        return actual === this.expectedValue;
    }
}

/**
 * Tests
 */

describe('isA function', () => {
    test('should return true when value is of the specified constructor', () => {
        expect(isA(String, 'test')).toBe(true);
        expect(isA(Number, 123)).toBe(true);
        expect(isA(Boolean, true)).toBe(true);
        expect(isA(Date, new Date())).toBe(true);
        expect(isA(RegExp, /test/)).toBe(true);
        expect(isA(Array, [ 1, 2, 3 ])).toBe(true);
        expect(isA(Object, { key: 'value' })).toBe(true);
    });

    test('should return false when value is not of the specified constructor', () => {
        expect(isA(Number, 'test')).toBe(false);
        expect(isA(String, 123)).toBe(false);
        expect(isA(Date, '2023-01-01')).toBe(false);
        expect(isA(RegExp, 'test')).toBe(false);
    });

    test('should return false for null and undefined values', () => {
        expect(isA(String, null)).toBe(false);
        expect(isA(Number, undefined)).toBe(false);
    });

    test('should handle primitive wrapper objects correctly', () => {
        expect(isA(String, 'test')).toBe(true);
        expect(isA(Number, 123)).toBe(true);
        expect(isA(Boolean, true)).toBe(true);
    });

    test('should handle custom classes correctly', () => {
        class Person {
            constructor(public name: string) {
            }
        }

        const person = new Person('John');
        expect(isA(Person, person)).toBe(true);
        expect(isA(Object, person)).toBe(false);
    });

    test('should handle inheritance correctly', () => {
        class Animal {
        }

        class Dog extends Animal {
        }

        const dog = new Dog();
        expect(isA(Dog, dog)).toBe(true);
        // This returns false because dog.constructor is Dog, not Animal
        expect(isA(Animal, dog)).toBe(false);
    });

    test('should return true for xJet.fn mock functions when checking for Function', () => {
        const mockFn = xJet.fn(() => true);
        expect(isA(Function, mockFn)).toBe(true);
    });

    test('should return true for regular functions when checking for Function', () => {
        function regularFn() {
            return true;
        }

        expect(isA(Function, regularFn)).toBe(true);
    });

    test('should return false for non-functions when checking for Function', () => {
        expect(isA(Function, {})).toBe(false);
        expect(isA(Function, 123)).toBe(false);
        expect(isA(Function, null)).toBe(false);
        expect(isA(Function, undefined)).toBe(false);
    });
});

describe('hasKey function', () => {
    test('should return true for own properties', () => {
        const obj = { a: 1, b: 2, c: undefined };

        expect(hasKey(obj, 'a')).toBe(true);
        expect(hasKey(obj, 'b')).toBe(true);
        expect(hasKey(obj, 'c')).toBe(true);
    });

    test('should return false for non-existent properties', () => {
        const obj = { a: 1, b: 2 };

        expect(hasKey(obj, 'c')).toBe(false);
        expect(hasKey(obj, 'toString')).toBe(true); // Inherited property
    });

    test('should work with array indices', () => {
        const arr = [ 1, 2, 3 ];

        expect(hasKey(arr, '0')).toBe(true);
        expect(hasKey(arr, '2')).toBe(true);
        expect(hasKey(arr, '3')).toBe(false);
    });

    test('should handle Symbol keys', () => {
        const sym = Symbol('testSymbol');
        const obj = { [sym]: 'symbol value' };

        expect(hasKey(obj, sym)).toBe(true);
        expect(hasKey(obj, Symbol('otherSymbol'))).toBe(false);
    });

    test('should work with objects that have null prototype', () => {
        const obj = Object.create(null);
        obj.a = 1;

        expect(hasKey(obj, 'a')).toBe(true);
        expect(hasKey(obj, 'b')).toBe(false);
    });

    test('should handle edge cases correctly', () => {
        expect(hasKey(null, 'a')).toBe(false); // Should not throw error on null
        expect(hasKey(undefined, 'a')).toBe(false); // Should not throw error on undefined

        const primitives = [ 42, 'string', true, Symbol('test') ];
        primitives.forEach(primitive => {
            expect(hasKey(primitive, 'toString')).toBe(false); // Inherited, not own
            expect(hasKey(primitive, 'nonexistent')).toBe(false);
        });
    });

    test('should return true for getter properties on prototype', () => {
        class Person {
            get name() {
                return 'John';
            }
        }

        const p = new Person();

        expect(hasKey(p, 'name')).toBe(true);
    });
});

describe('asymmetricMatch function', () => {
    test('should return true when asymmetric matcher matches value', () => {
        const matcher = new MockAsymmetricMatcher(42);
        expect(asymmetricMatch(matcher, 42)).toBe(true);
        expect(asymmetricMatch(42, matcher)).toBe(true);
    });

    test('should return false when asymmetric matcher does not match value', () => {
        const matcher = new MockAsymmetricMatcher(42);
        expect(asymmetricMatch(matcher, 43)).toBe(false);
        expect(asymmetricMatch(43, matcher)).toBe(false);
    });

    test('should return undefined when neither value is an asymmetric matcher', () => {
        expect(asymmetricMatch(42, 42)).toBeUndefined();
        expect(asymmetricMatch({}, [])).toBeUndefined();
    });

    test('should return undefined when both values are asymmetric matchers', () => {
        const matcher1 = new MockAsymmetricMatcher(42);
        const matcher2 = new MockAsymmetricMatcher(43);
        expect(asymmetricMatch(matcher1, matcher2)).toBeUndefined();
    });
});

describe('equals function', () => {
    test('should handle primitive types', () => {
        expect(equals(42, 42)).toBe(true);
        expect(equals('hello', 'hello')).toBe(true);
        expect(equals(true, true)).toBe(true);
        expect(equals(42, 43)).toBe(false);
        expect(equals('hello', 'world')).toBe(false);
    });

    test('should handle null and undefined', () => {
        expect(equals(null, null)).toBe(true);
        expect(equals(undefined, undefined)).toBe(true);
        expect(equals(null, undefined)).toBe(false);
    });

    test('should handle dates', () => {
        const date1 = new Date('2023-01-01');
        const date2 = new Date('2023-01-01');
        const date3 = new Date('2023-01-02');

        expect(equals(date1, date2)).toBe(true);
        expect(equals(date1, date3)).toBe(false);
    });

    test('should handle regular expressions', () => {
        expect(equals(/test/g, /test/g)).toBe(true);
        expect(equals(/test/g, /test/i)).toBe(false);
        expect(equals(/test/g, /other/g)).toBe(false);
    });

    test('should handle URLs', () => {
        (<any> globalThis).URL = URL;
        const url1 = new URL('https://example.com/path');
        const url2 = new URL('https://example.com/path');
        const url3 = new URL('https://example.com/other');

        expect(equals(url1, url2)).toBe(true);
        expect(equals(url1, url3)).toBe(false);
    });

    test('should handle arrays', () => {
        expect(equals([ 1, 2, 3 ], [ 1, 2, 3 ])).toBe(true);
        expect(equals([ 1, 2, 3 ], [ 3, 2, 1 ])).toBe(false);
        expect(equals([ 1, 2, 3 ], [ 1, 2 ])).toBe(false);
        expect(equals([ 1, [ 2, 3 ]], [ 1, [ 2, 3 ]])).toBe(true);
    });

    test('should handle objects', () => {
        expect(equals({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(true);
        expect(equals({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
        expect(equals({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false);
        expect(equals({ a: 1, b: { c: 3 } }, { a: 1, b: { c: 3 } })).toBe(true);
    });

    test('should require arrays of the same length, even in a partial match', () => {
        const elementA = [ 1, 2, 3 ];
        const elementB = [ 1, 2 ];

        expect(equals(elementA, elementB)).toBe(false);
        expect(equals(elementB, elementA)).toBe(false);
        expect(equals(elementB, elementA, false)).toBe(false);
        expect(equals([{ a: 1 }], [{ a: 1, b: 2 }], false)).toBe(true);
    });

    test('should handle strict mode', () => {
        const matcher = new MockAsymmetricMatcher(42);

        // Without strict mode
        expect(equals(matcher, 42)).toBe(true);
        expect(equals(42, matcher)).toBe(true);
        expect(equals(matcher, 43)).toBe(false);

        // With strict mode
        expect(equals(matcher, 42, true)).toBe(true);
    });

    test('should handle different constructors', () => {
        class A {
            value = 1;
        }

        class B {
            value = 2;
        }

        expect(equals(new A(), new A())).toBe(true);
        expect(equals(new A(), new B())).toBe(false);
    });
});

describe('serializesError', () => {
    test('should include name, message, and stack of an Error', () => {
        const error = new Error('Test error');
        const result = serializesError(error);

        expect(result.name).toBe('Error');
        expect(result.message).toBe('Test error');
        expect(result.stack).toBeDefined();
    });

    test('should include custom enumerable properties', () => {
        const error: any = new Error('Custom error');
        error.code = 500;
        error.details = { reason: 'Something went wrong' };

        const result = serializesError(error);

        expect(result.code).toBe(500);
        expect(result.details).toEqual({ reason: 'Something went wrong' });
        expect(result.name).toBe('Error');
        expect(result.message).toBe('Custom error');
    });

    test('should not include non-enumerable properties', () => {
        const error = new Error('Non-enumerable test');
        Object.defineProperty(error, 'hidden', {
            value: 'secret',
            enumerable: false
        });

        const result = serializesError(error);
        expect(result.hidden).toBeUndefined();
        expect(result.name).toBe('Error');
        expect(result.message).toBe('Non-enumerable test');
    });

    test('should work with subclassed Errors', () => {
        class MyError extends Error {
            extra = 'extra info';
            constructor(message: string) {
                super(message);
                this.name = 'MyError';
            }
        }

        const error = new MyError('Subclassed error');
        const result = serializesError(error);

        expect(result.name).toBe('MyError');
        expect(result.message).toBe('Subclassed error');
        expect(result.extra).toBe('extra info');
    });

    test('should preserve type parameter T', () => {
        const error: any = new Error('Typed error');
        error.code = 123;

        const result = serializesError<number>(error);
        expect(typeof result.code).toBe('number');
    });
});

describe('strictEquals', () => {
    class Point {
        x = 1;
    }

    test('should accept values that equals accepts and that share their types', () => {
        expect(strictEquals({ a: [ 1, { b: 2 }] }, { a: [ 1, { b: 2 }] })).toBe(true);
        expect(strictEquals(new Point(), new Point())).toBe(true);
    });

    test('should reject a class instance against a plain object with the same keys', () => {
        expect(equals(new Point(), { x: 1 })).toBe(true);
        expect(strictEquals(new Point(), { x: 1 })).toBe(false);
        expect(strictEquals({ p: new Point() }, { p: { x: 1 } })).toBe(false);
    });

    test('should reject an array hole against an undefined item', () => {
        expect(strictEquals([ , 1 ], [ undefined, 1 ])).toBe(false);
    });

    test('should reject an undefined property against a missing one', () => {
        expect(strictEquals({ a: 1, b: undefined }, { a: 1 })).toBe(false);
    });
});

describe('the asymmetric matchers that equals honors', () => {
    test('should let a negated matcher decide against null', () => {
        const pattern = { expectedLabel: 'not', matches: (value: unknown) => value === null };

        expect(equals(null, pattern)).toBe(true);
        expect(equals(pattern, null)).toBe(true);
    });
});

describe('the values that equals compares by content', () => {
    test('should compare Map entries, in any order', () => {
        expect(equals(new Map([[ 'a', 1 ], [ 'b', 2 ]]), new Map([[ 'b', 2 ], [ 'a', 1 ]]))).toBe(true);
        expect(equals(new Map([[ 'k', 1 ]]), new Map([[ 'k', 2 ]]))).toBe(false);
        expect(equals(new Map([[ 'k', 1 ]]), new Map([[ 'k', 1 ], [ 'j', 1 ]]))).toBe(false);
    });

    test('should compare Map keys that are objects deeply', () => {
        expect(equals(new Map([[{ id: 1 }, 'a' ]]), new Map([[{ id: 1 }, 'a' ]]))).toBe(true);
        expect(equals(new Map([[{ id: 1 }, 'a' ]]), new Map([[{ id: 2 }, 'a' ]]))).toBe(false);
    });

    test('should compare Set members, in any order', () => {
        expect(equals(new Set([ 1, 2 ]), new Set([ 2, 1 ]))).toBe(true);
        expect(equals(new Set([ 1 ]), new Set([ 2 ]))).toBe(false);
        expect(equals(new Set([{ a: 1 }]), new Set([{ a: 1 }]))).toBe(true);
        expect(equals(new Set([{ a: 1 }]), new Set([{ a: 2 }]))).toBe(false);
    });

    test('should compare Errors by message', () => {
        expect(equals(new Error('a'), new Error('a'))).toBe(true);
        expect(equals(new Error('a'), new Error('b'))).toBe(false);
        expect(equals(new TypeError('a'), new Error('a'))).toBe(true);
        expect(strictEquals(new TypeError('a'), new Error('a'))).toBe(false);
    });

    test('should compare boxed primitives by value', () => {
        expect(equals(new Number(1), new Number(1))).toBe(true);
        expect(equals(new Number(1), new Number(2))).toBe(false);
        expect(equals(new String('a'), new String('b'))).toBe(false);
        expect(equals(new Boolean(true), new Boolean(false))).toBe(false);
    });

    test('should compare binary data byte by byte', () => {
        expect(equals(new ArrayBuffer(2), new ArrayBuffer(2))).toBe(true);
        expect(equals(new ArrayBuffer(2), new ArrayBuffer(3))).toBe(false);
        expect(equals(new Uint8Array([ 1, 2 ]).buffer, new Uint8Array([ 1, 3 ]).buffer)).toBe(false);
        expect(equals(new DataView(new Uint8Array([ 1 ]).buffer), new DataView(new Uint8Array([ 2 ]).buffer))).toBe(false);
    });

    test('should compare enumerable symbol keys', () => {
        const id = Symbol('id');

        expect(equals({ [id]: 1 }, { [id]: 1 })).toBe(true);
        expect(equals({ [id]: 1 }, { [id]: 2 })).toBe(false);
    });

    test('should treat two invalid Dates as different, as Jest does', () => {
        expect(equals(new Date('x'), new Date('y'))).toBe(false);
    });
});

describe('the kinds of value that equals keeps apart', () => {
    test.each(
        { case: 'an object and an array', a: {}, b: [] },
        { case: 'an object and a Date', a: {}, b: new Date(0) },
        { case: 'an object and a Map', a: {}, b: new Map() },
        { case: 'a Uint8Array and an Int8Array', a: new Uint8Array([ 1 ]), b: new Int8Array([ 1 ]) }
    )('should not equate $case', ({ a, b }: any) => {
        expect(equals(a, b)).toBe(false);
        expect(equals(b, a)).toBe(false);
    });
});

describe('the undefined properties that equals ignores', () => {
    test('should equate an undefined property with a missing one', () => {
        expect(equals({ a: 1, b: undefined }, { a: 1 })).toBe(true);
        expect(equals({ a: 1 }, { a: 1, b: undefined })).toBe(true);
    });

    test('should keep them apart in strictEquals', () => {
        expect(strictEquals({ a: 1, b: undefined }, { a: 1 })).toBe(false);
    });

    test('should let a pattern decide against a missing key', () => {
        const pattern = { expectedLabel: 'isUndefined', matches: (value: unknown) => value === undefined };

        expect(equals({}, { v: pattern })).toBe(true);
    });
});

describe('the circular values that equals compares', () => {
    const cycle = (value: number): Record<string, unknown> => {
        const object: Record<string, unknown> = { value };
        object.self = object;

        return object;
    };

    test('should equate two cycles of the same shape without overflowing the stack', () => {
        expect(equals(cycle(1), cycle(1))).toBe(true);
    });

    test('should tell two different cycles apart', () => {
        expect(equals(cycle(1), cycle(2))).toBe(false);
    });
});

describe('the partial match of equals', () => {
    test('should treat an expected plain object as a list of required keys', () => {
        expect(equals({}, /re/, false)).toBe(true);
        expect(equals({ source: 're' }, /re/, false)).toBe(true);
        expect(equals({ a: 1 }, { a: 1, b: 2 }, false)).toBe(true);
    });

    test('should still compare an expected array, Date, Map, or Set in full', () => {
        expect(equals([ 1 ], [ 1, 2 ], false)).toBe(false);
        expect(equals(new Date(0), new Date(1), false)).toBe(false);
        expect(equals(new Set([ 1 ]), new Set([ 1, 2 ]), false)).toBe(false);
    });
});
