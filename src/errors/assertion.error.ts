/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { DIM } from '@components/color.component';
import { xJetBaseError } from '@errors/base.error';

/**
 * The error that {@link verifyAssertions} throws when a test ran a different number of assertions than it declared.
 *
 * @remarks
 * A test declares the count with `expect.assertions(n)` or `expect.hasAssertions()`.
 * The message names the declaration and compares the expected count with the number of matchers that ran,
 * so a callback that never fired shows up as a missing assertion instead of a silent pass.
 *
 * @example
 * ```ts
 * new xJetAssertionError('assertions', 2, 1).message;
 * // expect.assertions(2)
 * //
 * // Expected 2 assertions to be called but received 1 assertion call.
 * ```
 *
 * @see verifyAssertions
 * @since 3.0.0
 */

export class xJetAssertionError extends xJetBaseError {
    /**
     * Creates the error for a declaration and the number of assertions that ran.
     *
     * @param declaration - The declaration that failed, `assertions` or `hasAssertions`
     * @param expected - The declared count, or `undefined` for `hasAssertions`
     * @param received - The number of matchers that ran during the test
     *
     * @remarks
     * For `hasAssertions`, the message asks for at least one assertion instead of an exact count.
     *
     * @example
     * ```ts
     * new xJetAssertionError('hasAssertions', undefined, 0).name; // 'xJetAssertionError'
     * ```
     *
     * @since 3.0.0
     */

    constructor(declaration: 'assertions' | 'hasAssertions', expected: number | undefined, received: number) {
        const statement = DIM('expect.') + declaration + DIM('(') + (expected === undefined ? '' : xterm.oliveGreen(String(expected))) + DIM(')');
        const expectedText = expected === undefined
            ? `at least ${ xterm.oliveGreen('1') } assertion`
            : `${ xterm.oliveGreen(String(expected)) } ${ expected === 1 ? 'assertion' : 'assertions' }`;

        const receivedText = `${ xterm.lightCoral(String(received)) } ${ received === 1 ? 'assertion call' : 'assertion calls' }`;
        super(`${ statement }\n\nExpected ${ expectedText } to be called but received ${ receivedText }.`, 'xJetAssertionError');
    }
}
