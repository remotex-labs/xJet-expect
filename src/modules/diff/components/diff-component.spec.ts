/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { DIM } from '@components/color.component';
import { serialize } from '@components/serialize.component';
import { cleanupSemantic } from '@diff/components/semantic.component';
import { diffLinesRaw, diffStringsRaw, DiffTypes } from '@diff/providers/string.provider';
import { diffArgs, diffComponent, diffStrings, getType, normalizeAsymmetric } from '@diff/components/diff.component';

/**
 * Helpers
 */

/**
 * A pattern-shaped object that matches only the string `match`.
 *
 * @remarks
 * It implements `matches` and `expectedLabel` without extending `AbstractPattern`,
 * which is all that `isAsymmetric` looks for, so the diff treats it as a pattern.
 *
 * @since 1.0.0
 */

class DummyPattern {
    matches(received: unknown): boolean {
        // For testing, match if received is exactly 'match'
        return received === 'match';
    }

    get expectedLabel(): string {
        return 'dummy label';
    }
}

/**
 * Tests
 */

beforeAll(() => {
    xJet.mock(DIM, str => `DIM(${ str })`);
    xJet.mock(cleanupSemantic);
});


describe('getType', () => {
    test('should return "null" for null values', () => {
        expect(getType(null)).toBe('null');
    });

    test('should return primitive types correctly', () => {
        expect(getType(42)).toBe('number');
        expect(getType('hello')).toBe('string');
        expect(getType(true)).toBe('true');
        expect(getType(false)).toBe('false');
        expect(getType(undefined)).toBe('undefined');
    });

    test('should return constructor name for objects', () => {
        expect(getType([])).toBe('Array');
        expect(getType(new Map())).toBe('Map');
        expect(getType(new Set())).toBe('Set');
        expect(getType(new Date())).toBe('Date');
    });

    test('should return "Object" for regular objects', () => {
        expect(getType({})).toBe('Object');
    });

    test('should return "Object" for objects without constructor', () => {
        const obj = Object.create(null);
        expect(getType(obj)).toBe('Object');
    });
});

describe('diffStrings', () => {
    beforeEach(() => {
        xJet.clearAllMocks();
    });

    test('should handle identical strings', () => {
        const a = 'line one\nline two';
        const b = 'line one\nline two';
        const result: string[] = [];

        const output = diffStrings(a, b, result);

        expect(output).toContain(xterm.cyan('\n@@ -1,2 +1,2 @@\n'));
        expect(DIM).toHaveBeenCalledTimes(2);
        expect(DIM).toHaveBeenCalledWith('  line one');
        expect(DIM).toHaveBeenCalledWith('  line two');
        expect(output).toContain(xterm.cyan('\n@@ -1,2 +1,2 @@\n'));
    });

    test('should format differences between strings', () => {
        const a = 'line one\nline two\nline three';
        const b = 'line one\nchanged line\nline three';
        const result: string[] = [];

        // Mock the diff result for the changed line
        xJet.mock(diffStringsRaw).mockImplementation((lineA, lineB) => {
            if (lineA === 'line two' && lineB === 'changed line') {
                return [
                    [ DiffTypes.DELETE, 'line ' ],
                    [ DiffTypes.EQUAL, '' ],
                    [ DiffTypes.INSERT, 'changed ' ],
                    [ DiffTypes.EQUAL, 'line' ]
                ];
            }

            return [[ DiffTypes.EQUAL, lineA ]];
        });

        const output = diffStrings(a, b, result);

        expect(output).toContain(xterm.cyan('\n@@ -1,3 +1,3 @@\n'));
        expect(DIM).toHaveBeenCalledWith('  line one');
        expect(DIM).toHaveBeenCalledWith('  line three');
        expect(output).toContain(xterm.oliveGreen(`- ${ xterm.inverse('line ') }line`));
        expect(output).toContain(xterm.lightCoral(`+ ${ xterm.inverse('changed ') }line`));
    });

    test('should apply semantic cleanup when clean=true', () => {
        const a = 'line';
        const b = 'modified';
        const result: string[] = [];

        xJet.mock(diffStringsRaw).mockReturnValue([
            [ DiffTypes.DELETE, 'line' ],
            [ DiffTypes.INSERT, 'modified' ]
        ]);

        diffStrings(a, b, result, true);

        expect(cleanupSemantic).toHaveBeenCalled();
    });

    test('should not apply semantic cleanup when clean=false', () => {
        const a = 'line';
        const b = 'modified';
        const result: string[] = [];

        xJet.mock(diffStringsRaw).mockReturnValue([
            [ DiffTypes.DELETE, 'line' ],
            [ DiffTypes.INSERT, 'modified' ]
        ]);

        diffStrings(a, b, result, false);


        expect(cleanupSemantic).not.toHaveBeenCalled();
    });

    test('should handle empty lines', () => {
        const a = 'line one\n\nline three';
        const b = 'line one\nline two\nline three';
        const result: string[] = [];

        xJet.mock(diffStringsRaw).mockReturnValue([
            [ DiffTypes.EQUAL, '' ],
            [ DiffTypes.INSERT, 'line two' ]
        ]);

        const output = diffStrings(a, b, result);

        expect(output).toContain(xterm.oliveGreen('- '));
        expect(output).toContain(xterm.lightCoral(`+ ${ xterm.inverse('line two') }`));
    });

    test('should handle different length inputs', () => {
        const a = 'line one\nline two';
        const b = 'line one\nline two\nline three';
        const result: string[] = [];

        xJet.mock(diffStringsRaw).mockReturnValue([[ DiffTypes.EQUAL, 'line three' ]]);

        const output = diffStrings(a, b, result);

        // The third line should be shown as added
        expect(output).toContain(xterm.lightCoral('+ line three'));
    });

    test('should return joined result array as string', () => {
        const a = 'line one';
        const b = 'line two';
        const result: string[] = [];

        xJet.mock(diffStringsRaw).mockReturnValue([
            [ DiffTypes.DELETE, 'line one' ],
            [ DiffTypes.INSERT, 'line two' ]
        ]);

        const output = diffStrings(a, b, result);

        // Verify the output is the joined array
        expect(output).toBe(result.join('\n'));
    });
});

describe('diffComponent', () => {
    beforeEach(() => {
        xJet.clearAllMocks();
    });

    test('should display type differences when types are different', () => {
        xJet.mock(serialize).mockReturnValue([]);
        xJet.mock(diffLinesRaw).mockReturnValue([]);
        const output = diffComponent(42, 'string value');

        expect(output).toContain(`Expected type: ${ xterm.oliveGreen('number') }`);
        expect(output).toContain(`Received type: ${ xterm.lightCoral('string') }`);
    });

    test('should use specialized string comparison for string values', () => {
        const a = 'string one';
        const b = 'string two';

        // We don't need to directly test diffStrings here, as it has its own tests
        // Instead, we'll verify the output of diffComponent for string values
        const result = diffComponent(a, b);

        // Verification will depend on how diffStrings processes the values
        // and we should see the result in the output
        expect(result).toContain('@@ -1,');
        // Further verification can be done depending on what diffStrings produces
    });

    test('should handle non-string values by serializing them', () => {
        const a = { name: 'test', value: 123 };
        const b = { name: 'test', value: 456 };
        const serializedA = [ 'Object {', '  name: "test",', '  value: 123', '}' ];
        const serializedB = [ 'Object {', '  name: "test",', '  value: 456', '}' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, 'Object {' ],
            [ DiffTypes.EQUAL, '  name: "test",' ],
            [ DiffTypes.DELETE, '  value: 123' ],
            [ DiffTypes.INSERT, '  value: 456' ],
            [ DiffTypes.EQUAL, '}' ]
        ]);

        const output = diffComponent(a, b);

        expect(serialize).toHaveBeenCalledTimes(2);
        expect(serialize).toHaveBeenCalledWith(a);
        expect(serialize).toHaveBeenCalledWith(b);
        expect(diffLinesRaw).toHaveBeenCalledWith(serializedA, serializedB);
        expect(output).toContain(xterm.cyan('\n@@ -1,4 +1,4 @@\n'));
        expect(DIM).toHaveBeenCalledWith('  Object {');
        expect(DIM).toHaveBeenCalledWith('    name: "test",');
        expect(output).toContain(xterm.oliveGreen('-   value: 123'));
        expect(output).toContain(xterm.lightCoral('+   value: 456'));
        expect(DIM).toHaveBeenCalledWith('  }');
    });

    test('should pass clean parameter to string comparison', () => {
        const a = 'string one';
        const b = 'string two';

        diffComponent(a, b);
        diffComponent(a, b, false);
        expect(cleanupSemantic).toHaveBeenCalledTimes(1);
    });

    test('should format non-string diff output with proper coloring', () => {
        const a = [ 1, 2, 3 ];
        const b = [ 1, 2, 4 ];
        const serializedA = [ 'Array [', '  1,', '  2,', '  3', ']' ];
        const serializedB = [ 'Array [', '  1,', '  2,', '  4', ']' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, 'Array [' ],
            [ DiffTypes.EQUAL, '  1,' ],
            [ DiffTypes.EQUAL, '  2,' ],
            [ DiffTypes.DELETE, '  3' ],
            [ DiffTypes.INSERT, '  4' ],
            [ DiffTypes.EQUAL, ']' ]
        ]);

        const output = diffComponent(a, b);

        expect(DIM).toHaveBeenCalledWith('  Array [');
        expect(DIM).toHaveBeenCalledWith('    1,');
        expect(DIM).toHaveBeenCalledWith('    2,');
        expect(output).toContain(xterm.oliveGreen('-   3'));
        expect(output).toContain(xterm.lightCoral('+   4'));
        expect(DIM).toHaveBeenCalledWith('  ]');
    });

    test('should handle same-type but complex differences', () => {
        const a = { nested: { value: 1 } };
        const b = { nested: { value: 2 } };
        const serializedA = [ 'Object {', '  nested: Object {', '    value: 1', '  }', '}' ];
        const serializedB = [ 'Object {', '  nested: Object {', '    value: 2', '  }', '}' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, 'Object {' ],
            [ DiffTypes.EQUAL, '  nested: Object {' ],
            [ DiffTypes.DELETE, '    value: 1' ],
            [ DiffTypes.INSERT, '    value: 2' ],
            [ DiffTypes.EQUAL, '  }' ],
            [ DiffTypes.EQUAL, '}' ]
        ]);

        const output = diffComponent(a, b);

        // Verify type difference header is not added
        expect(output).not.toContain('Expected type:');

        // Verify diff formatting is applied correctly
        expect(DIM).toHaveBeenCalledWith('  Object {');
        expect(DIM).toHaveBeenCalledWith('    nested: Object {');
        expect(output).toContain(xterm.oliveGreen('-     value: 1'));
        expect(output).toContain(xterm.lightCoral('+     value: 2'));
    });

    test('should return correct output for empty strings', () => {
        const a = '';
        const b = '';

        const result = diffComponent(a, b);

        expect(result).toContain(xterm.cyan('\n@@ -1,1 +1,1 @@\n'));
    });

    test('should handle null and undefined values', () => {
        const output = diffComponent(null, undefined);

        expect(output).toContain(`Expected type: ${ xterm.oliveGreen('null') }`);
        expect(output).toContain(`Received type: ${ xterm.lightCoral('undefined') }`);
    });

    test('should handle boolean values', () => {
        const a = true;
        const b = false;
        const serializedA = [ 'true' ];
        const serializedB = [ 'false' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.DELETE, 'true' ],
            [ DiffTypes.INSERT, 'false' ]
        ]);

        const output = diffComponent(a, b);

        expect(output).toContain(xterm.oliveGreen('- true'));
        expect(output).toContain(xterm.lightCoral('+ false'));
    });

    test('should handle Date objects', () => {
        const a = new Date('2023-01-01');
        const b = new Date('2023-02-01');
        const serializedA = [ 'Date "2023-01-01T00:00:00.000Z"' ];
        const serializedB = [ 'Date "2023-02-01T00:00:00.000Z"' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.DELETE, 'Date "2023-01-01T00:00:00.000Z"' ],
            [ DiffTypes.INSERT, 'Date "2023-02-01T00:00:00.000Z"' ]
        ]);

        const output = diffComponent(a, b);

        expect(output).toContain(xterm.oliveGreen('- Date "2023-01-01T00:00:00.000Z"'));
        expect(output).toContain(xterm.lightCoral('+ Date "2023-02-01T00:00:00.000Z"'));
    });

    test('should correctly format multi-line string differences', () => {
        const a = 'line 1\nline 2\nline 3';
        const b = 'line 1\nmodified line\nline 3';

        // The behavior here depends on the underlying diffStrings implementation
        // which is already tested separately
        const result = diffComponent(a, b);

        expect(result).toContain('@@ -1,');
        // We can't make more specific assertions without knowing the exact implementation details
    });

    test('should handle arrays with nested objects', () => {
        const a = [{ id: 1, name: 'item1' }];
        const b = [{ id: 1, name: 'modified' }];
        const serializedA = [ 'Array [', '  Object {', '    id: 1,', '    name: "item1"', '  }', ']' ];
        const serializedB = [ 'Array [', '  Object {', '    id: 1,', '    name: "modified"', '  }', ']' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, 'Array [' ],
            [ DiffTypes.EQUAL, '  Object {' ],
            [ DiffTypes.EQUAL, '    id: 1,' ],
            [ DiffTypes.DELETE, '    name: "item1"' ],
            [ DiffTypes.INSERT, '    name: "modified"' ],
            [ DiffTypes.EQUAL, '  }' ],
            [ DiffTypes.EQUAL, ']' ]
        ]);

        const output = diffComponent(a, b);

        expect(output).toContain(xterm.oliveGreen('-     name: "item1"'));
        expect(output).toContain(xterm.lightCoral('+     name: "modified"'));
    });

    test('should return correctly formatted output when adding new properties', () => {
        const a = { id: 1 };
        const b = { id: 1, name: 'new property' };
        const serializedA = [ 'Object {', '  id: 1', '}' ];
        const serializedB = [ 'Object {', '  id: 1,', '  name: "new property"', '}' ];

        xJet.mock(serialize)
            .mockReturnValueOnce(serializedA)
            .mockReturnValueOnce(serializedB);

        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, 'Object {' ],
            [ DiffTypes.DELETE, '  id: 1' ],
            [ DiffTypes.INSERT, '  id: 1,' ],
            [ DiffTypes.INSERT, '  name: "new property"' ],
            [ DiffTypes.EQUAL, '}' ]
        ]);

        const output = diffComponent(a, b);

        expect(output).toContain(xterm.oliveGreen('-   id: 1'));
        expect(output).toContain(xterm.lightCoral('+   id: 1,'));
        expect(output).toContain(xterm.lightCoral('+   name: "new property"'));
    });
});

describe('normalizeAsymmetric', () => {
    test('returns same references if a === b', () => {
        const obj = {};
        expect(normalizeAsymmetric(obj, obj)).toEqual([ obj, obj ]);
    });

    test('returns [a,b] if either is not object', () => {
        expect(normalizeAsymmetric(1, {})).toEqual([ 1, {}]);
        expect(normalizeAsymmetric({}, 2)).toEqual([{}, 2 ]);
        expect(normalizeAsymmetric(null, {})).toEqual([ null, {}]);
        expect(normalizeAsymmetric({}, undefined)).toEqual([{}, undefined ]);
    });

    test('returns [a,b] if asymmetricMatch returns undefined', () => {
        const a = {};
        const b = {};
        // Because a and b are plain objects and not asymmetric, asymmetricMatch returns undefined internally
        expect(normalizeAsymmetric(a, b)).toEqual([ a, b ]);
    });

    test('returns [b,b] if a is asymmetric and matches b', () => {
        const a = new DummyPattern();
        const b = 'match'; // `a.matches(b)` returns true

        const [ na, nb ] = normalizeAsymmetric(a, b);
        expect(na).toBe(b);
        expect(nb).toBe(b);
    });

    test('returns [a,a] if b is asymmetric and matches a', () => {
        const b = new DummyPattern();
        const a = 'match'; // `b.matches(a)` returns true

        const [ na, nb ] = normalizeAsymmetric(a, b);
        expect(na).toBe(a);
        expect(nb).toBe(a);
    });

    test('does not normalize if asymmetric match returns undefined', () => {
        const a = new DummyPattern();
        const b = 'no match'; // `a.matches(b)` returns false

        expect(normalizeAsymmetric(a, b)).toEqual([ a, b ]);
    });

    test('recurses into arrays and normalizes elements', () => {
        const a = [ new DummyPattern(), 'match', 5 ];
        const b = [ 'match', 'match', 5 ];

        const [ na, nb ] = <[ typeof a, typeof b]> normalizeAsymmetric(a, b);

        expect(na[0]).toBe(nb[0]); // Because asymmetric normalizes to matched value 'b' element
        expect(na[1]).toBe('match');
        expect(nb[1]).toBe('match');
        expect(na[2]).toBe(5);
        expect(nb[2]).toBe(5);
    });

    test('recurses into objects and normalizes properties', () => {
        const a = { x: new DummyPattern(), y: 'match', z: 5 };
        const b = { x: 'match', y: 'match', z: 5 };

        const [ na, nb ] = <[ typeof a, typeof b]>normalizeAsymmetric(a, b);

        expect(na.x).toBe(nb.x);
        expect(na.y).toBe('match');
        expect(nb.y).toBe('match');
        expect(na.z).toBe(5);
        expect(nb.z).toBe(5);
    });
});

describe('diffArgs', () => {
    beforeEach(() => {
        xJet.clearAllMocks();
    });

    test('returns the dim style for equal values', () => {
        xJet.mock(serialize).mockReturnValueOnce([ '1' ]).mockReturnValueOnce([ '1' ]);
        xJet.mock(diffLinesRaw).mockReturnValue([[ DiffTypes.EQUAL, '1' ]]);

        const result = diffArgs([ 1 ], [ 1 ]);

        expect(result).toEqual([ 'DIM(1)' ]);
        expect(DIM).toHaveBeenCalledWith('1');
    });

    test('returns the received color for inserted values', () => {
        xJet.mock(serialize).mockReturnValueOnce([ '1' ]).mockReturnValueOnce([ '1', '2' ]);
        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, '1' ],
            [ DiffTypes.INSERT, '2' ]
        ]);

        const result = diffArgs([ 1 ], [ 1, 2 ]);

        expect(result).toEqual([ 'DIM(1)', xterm.lightCoral('2') ]);
    });

    test('preserves trailing commas correctly', () => {
        xJet.mock(serialize).mockReturnValueOnce([ 'a' ]).mockReturnValueOnce([ 'a', 'b' ]);
        xJet.mock(diffLinesRaw).mockReturnValue([
            [ DiffTypes.EQUAL, 'a,' ],
            [ DiffTypes.INSERT, 'b,' ]
        ]);

        const result = diffArgs([ 'a' ], [ 'a', 'b' ]);

        expect(result).toEqual([ 'DIM(a),', `${ xterm.lightCoral('b') },` ]);
        expect(DIM).toHaveBeenCalledWith('a');
    });

    test('returns empty array when no diffs', () => {
        xJet.mock(serialize).mockReturnValueOnce([]).mockReturnValueOnce([]);
        xJet.mock(diffLinesRaw).mockReturnValue([]);

        const result = diffArgs([], []);

        expect(result).toEqual([]);
    });
});

describe('the lines that only one side of a string diff has', () => {
    test('should show an expected line that the received string lacks', () => {
        const output = diffStrings('line1\nline2\nline3', 'line1\nline2', []);

        expect(output).toContain(xterm.oliveGreen('- line3'));
    });

    test('should show a received line that the expected string lacks', () => {
        const output = diffStrings('line1', 'line1\nline2', []);

        expect(output).toContain(xterm.lightCoral('+ line2'));
    });
});

describe('the arrays that normalizeAsymmetric returns', () => {
    test('should keep the length of each array', () => {
        const [ a, b ] = <Array<Array<unknown>>> normalizeAsymmetric([ 1, 2, 3 ], [ 1, 3 ]);

        expect(a).toHaveLength(3);
        expect(b).toHaveLength(2);
    });
});

describe('the values that normalizeAsymmetric leaves intact', () => {
    beforeEach(() => {
        xJet.restoreAllMocks();
    });

    test('should return a circular pair without recursing forever', () => {
        const a: Record<string, unknown> = { v: 1 };
        a.self = a;
        const b: Record<string, unknown> = { v: 2 };
        b.self = b;

        expect(() => normalizeAsymmetric(a, b)).not.toThrow();
    });

    test('should keep a Set and a Map as they are', () => {
        const set = new Set([ 1 ]);
        const map = new Map([[ 'k', 1 ]]);

        expect(normalizeAsymmetric(set, new Set([ 2 ]))[0]).toBe(set);
        expect(normalizeAsymmetric(map, new Map([[ 'k', 2 ]]))[0]).toBe(map);
    });

    test('should print the content of two Sets in their diff', () => {
        const output = diffComponent(new Set([ 1, 3 ]), new Set([ 1, 2 ]));

        expect(output).toContain('Set {');
        expect(output).not.toContain('Object {}');
    });
});
