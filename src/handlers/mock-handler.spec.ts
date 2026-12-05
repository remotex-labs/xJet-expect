/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { DIM } from '@components/color.component';
import { xJetTypeError } from '@errors/type.error';
import { diffArgs } from '@diff/components/diff.component';
import { serializeList, serializeReturnList } from '@handlers/mock.handler';
import { ensureMock, serializeCallArgs, serializeCallList, serializeHighlightedCalls } from '@handlers/mock.handler';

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

beforeAll(() => {
    xJet.mock(DIM, str => `DIM(${ str })`);
});

describe('ensureMock', () => {
    beforeEach(() => {
        xJet.clearAllMocks();
    });

    test('does not throw if received has xJetMock and mock', () => {
        const context = {
            received: { xJetMock: true, mock: {} },
            assertionChain: [ 'chain' ]
        } as any;

        expect(() => ensureMock.call(context)).not.toThrow();
    });

    test('throws xJetTypeError if received is missing xJetMock', () => {
        const context = {
            received: { mock: {} },
            assertionChain: [ 'chain' ]
        } as any;

        expect(() => ensureMock.call(context)).toThrow(xJetTypeError);
        expect(() => ensureMock.call(context)).toThrow(`${ xterm.lightCoral('Received') } value must be a mock or spy function`);
    });

    test('throws xJetTypeError if received is missing mock', () => {
        const context = {
            received: { xJetMock: true },
            assertionChain: [ 'chain' ]
        } as any;

        expect(() => ensureMock.call(context)).toThrow(xJetTypeError);
        expect(() => ensureMock.call(context)).toThrow(`${ xterm.lightCoral('Received') } value must be a mock or spy function`);
    });

    test('throws xJetTypeError if received is null or undefined', () => {
        const context = {
            received: null,
            assertionChain: [ 'chain' ]
        } as any;

        expect(() => ensureMock.call(context)).toThrow(xJetTypeError);
        expect(() => ensureMock.call(context)).toThrow(`${ xterm.lightCoral('Received') } value must be a mock or spy function`);
    });

    test('includes expectedLabels in the error object', () => {
        const context = {
            received: {},
            assertionChain: [ 'chain' ]
        } as any;

        const labels = [ 'label1', 'label2' ];

        const error = thrownBy(() => ensureMock.call(context, labels));

        expect(error).toBeInstanceOf(xJetTypeError);
        expect(error.message).toContain(`${ xterm.oliveGreen('label1') }, ${ xterm.oliveGreen('label2') }`);
    });
});

describe('serializeList variants', () => {
    beforeEach(() => {
        xJet.clearAllMocks();
        xJet.mock(diffArgs).mockImplementation(() => [ 'start', 'diffed', 'end' ]);
    });

    test('serializeList returns formatted string with default values', () => {
        const expected = [ 1, 2 ];
        const items = [[ 1, 3 ], [ 1, 2 ], [ 2, 2 ]];
        const result = serializeList(expected, items);

        expect(result.split('\n')).toHaveLength(items.length);
        expect(result).toContain('diffed');
    });

    test('serializeList highlights correct offset', () => {
        const expected = [ 1 ];
        const items = [[ 1 ], [ 2 ], [ 3 ]];
        const result = serializeList(expected, items, 2, '->');

        // The highlighted line should have the symbol
        expect(result.split('\n')[1]).toContain('->');
    });

    test('serializeList returns empty string for empty items', () => {
        expect(serializeList([], [])).toBe('');
    });

    test('serializeHighlightedCalls returns empty string for empty highlights', () => {
        const expected = [ 1 ];
        const calls = [[ 1 ], [ 2 ]];
        expect(serializeHighlightedCalls(expected, calls, [])).toBe('');
    });

    test('serializeHighlightedCalls formats highlighted calls', () => {
        const expected = [ 1 ];
        const calls = [[ 1 ], [ 2 ], [ 3 ]];
        const highlights = [ 1, 3 ];
        const result = serializeHighlightedCalls(expected, calls, highlights);

        expect(result.split('\n')).toHaveLength(highlights.length);
        expect(result).toContain('diffed');
    });

    test('serializeCallList delegates to serializeList with sliceArgs=true', () => {
        const expected = [ 1 ];
        const returns = [[ 1, 2 ], [ 3, 4 ]];
        const result = serializeCallList(expected, returns, 1, '->');

        expect(result).toContain('diffed');
    });

    test('serializeReturnList delegates to serializeList with sliceArgs=false', () => {
        const expected = [ 1, 2 ];
        const calls = [[ 1, 2 ], [ 3, 4 ]];
        const result = serializeReturnList(expected, calls, 1, '->');

        expect(result).toContain('diffed');
    });
});

describe('serializeCallArgs', () => {
    test('should keep a comma inside an argument and drop only the trailing one', () => {
        expect(serializeCallArgs([ 'a,b', 'c' ])).toBe(`${ xterm.oliveGreen('"a,b"') }, ${ xterm.oliveGreen('"c"') }`);
    });
});
