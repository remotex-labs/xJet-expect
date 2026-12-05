/**
 * Imports
 */

import { Patterns } from '@providers/patterns.provider';

/**
 * Tests
 */

describe('Patterns', () => {
    test.each(
        { name: 'closeTo', args: [ 1, 2 ], received: 1 },
        { name: 'arrayOf', args: [ 1 ], received: [ 1, 1 ] },
        { name: 'stringMatching', args: [ /a/ ], received: 'abc' },
        { name: 'arrayContaining', args: [[ 1 ]], received: [ 1, 2 ] },
        { name: 'objectContaining', args: [{ a: 1 }], received: { a: 1, b: 2 } },
        { name: 'stringContaining', args: [ 'b' ], received: 'abc' }
    )('should match with $name and reject with not.$name', ({ name, args, received }: any) => {
        const positive = (<any> Patterns)[name](...args);
        const negative = (<any> Patterns.not)[name](...args);

        expect(positive.matches(received)).toBe(true);
        expect(negative.matches(received)).toBe(false);
    });

    test('should accept an object that lacks the keys of not.objectContaining', () => {
        expect({ a: 2 }).toEqual(Patterns.not.objectContaining({ a: 1 }));
    });
});
