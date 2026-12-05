/**
 * Import will remove at compile time
 */

import type { OptionsTypeErrorInterface } from '@errors/interfaces/type-error.interface';

/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { xJetTypeError } from '@errors/type.error';
import { serialize } from '@components/serialize.component';
import { composeStatement } from '@components/format.component';

/**
 * Tests
 */

describe('xJetTypeError', () => {
    beforeEach(() => {
        xJet.clearAllMocks();
    });

    test('constructs message with both expected and received type/value', () => {
        xJet.mock(composeStatement).mockReturnValue('formatted statement');
        xJet.mock(serialize)
            .mockReturnValueOnce([ 'expected serialized' ])
            .mockReturnValueOnce([ 'received serialized' ]);

        const options: OptionsTypeErrorInterface = {
            assertionChain: [ 'toBeType' ],
            message: 'type mismatch',
            expected: { type: 'string', value: 'foo' },
            received: { type: 'number', value: 42 }
        };

        const error = new xJetTypeError(options);

        expect(composeStatement).toHaveBeenCalledWith(options);

        // Expected calls
        expect(serialize).toHaveBeenNthCalledWith(1, options.expected!.value);

        // Received calls
        expect(serialize).toHaveBeenNthCalledWith(2, options.received!.value);

        // Message assertions
        expect(error.message).toContain('formatted statement');
        expect(error.message).toContain('Matcher error: type mismatch');
        expect(error.message).toContain('Expected has type:  string');
        expect(error.message).toContain(`Expected has value: ${ xterm.oliveGreen('expected serialized') }`);
        expect(error.message).toContain('Received has type:  number');
        expect(error.message).toContain(`Received has value: ${ xterm.lightCoral('received serialized') }`);
    });

    test('constructs message with only expected', () => {
        xJet.mock(composeStatement).mockReturnValue('stmt');
        xJet.mock(serialize).mockReturnValue([ 'expected only' ]);

        const options: OptionsTypeErrorInterface = {
            assertionChain: [ 'toBeType' ],
            message: 'expected only case',
            expected: { value: true }
        };

        const error = new xJetTypeError(options);

        expect(error.message).toContain('stmt');
        expect(error.message).toContain('Matcher error: expected only case');
        expect(error.message).toContain(`Expected has value: ${ xterm.oliveGreen('expected only') }`);
        expect(error.message).not.toContain('Received has');
    });

    test('constructs message with only received', () => {
        xJet.mock(composeStatement).mockReturnValue('stmt');
        xJet.mock(serialize).mockReturnValue([ 'received only' ]);

        const options: OptionsTypeErrorInterface = {
            assertionChain: [ 'toBeType' ],
            message: 'received only case',
            received: { value: null }
        };

        const error = new xJetTypeError(options);

        expect(error.message).toContain('stmt');
        expect(error.message).toContain('Matcher error: received only case');
        expect(error.message).toContain(`Received has value: ${ xterm.lightCoral('received only') }`);
        expect(error.message).not.toContain('Expected has');
    });
});
