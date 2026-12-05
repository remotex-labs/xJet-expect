/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { DIM } from '@components/color.component';
import { composeStatement } from '@components/format.component';

/**
 * Mock dependencies
 */

xJet.mock(DIM).mockImplementation((str: string) => `DIM(${ str })`);

/**
 * Tests
 */

describe('composeStatement', () => {
    afterAll(() => {
        xJet.restoreAllMocks();
    });

    test('throws an error when assertionChain is empty', () => {
        expect(() => composeStatement({ assertionChain: [] })).toThrow(
            'Expected non-empty matcher chain (e.g., ["toEqual"]). Received an empty array.'
        );
    });

    test('builds statement with defaults and no expected labels or comment', () => {
        const result = composeStatement({ assertionChain: [ 'toBe' ] });
        expect(result).toBe(
            `DIM(expect()${ xterm.lightCoral('received') }DIM()).toBe()`
        );
    });

    test('builds statement with multiple expected labels', () => {
        const result = composeStatement({
            assertionChain: [ 'toEqual' ],
            expectedLabels: [ 'expectedValue', 'anotherValue' ]
        });
        expect(result).toBe(
            `DIM(expect()${ xterm.lightCoral('received') }DIM()).toEqual(` +
            `${ xterm.oliveGreen('expectedValue') }, ${ xterm.oliveGreen('anotherValue') })`
        );
    });

    test('includes comment if provided', () => {
        const result = composeStatement({
            assertionChain: [ 'rejects', 'toThrow' ],
            comment: 'should throw error'
        });
        expect(result).toContain(' // should throw error');
    });

    test('uses custom received label', () => {
        const result = composeStatement({
            assertionChain: [ 'toBeTruthy' ],
            receivedLabeled: 'actualValue'
        });
        expect(result).toContain(xterm.lightCoral('actualValue'));
    });
});
