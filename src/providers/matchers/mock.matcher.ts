/**
 * Import will remove at compile time
 */

import type { MatcherService } from '@services/matcher.service';
import type { MockInvocationResultInterface, MockStateInterface } from '@matchers/interfaces/mock-matcher.interface';

/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { equals } from '@components/object.component';
import { ensurePositiveNumber } from '@handlers/number.handler';
import { handleFailure, serializeOneLine } from '@handlers/matchers.handler';
import { serializeHighlightedCalls, serializeReturnList } from '@handlers/mock.handler';
import { ensureMock, serializeCallArgs, serializeCallList } from '@handlers/mock.handler';

/**
 * Collects the values that a mock returned, skipping the calls that threw.
 *
 * @param results - The recorded results of every call to the mock
 * @returns The returned values, in call order
 *
 * @remarks
 * The return matchers print this list in their failure messages.
 * A call that threw has no value to compare, so it leaves no entry,
 * and an index into this list can therefore differ from the index of the call.
 *
 * @since 3.0.0
 */

function collectReturns(results: ReadonlyArray<MockInvocationResultInterface<unknown>>): Array<unknown> {
    const returns: Array<unknown> = [];
    for (const result of results) {
        if (result.type === 'return') returns.push(result.value);
    }

    return returns;
}

/**
 * Asserts that a mock function has been called at least once.
 *
 * @remarks
 * This matcher validates that the mock function represented by `this.received`
 * has been invoked one or more times. It uses {@link handleFailure} to report
 * a descriptive failure message if the assertion does not pass.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn();
 * expect(mockFn).toHaveBeenCalled(); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * expect(mockFn).toHaveBeenCalled(); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveBeenCalled(this: MatcherService<MockStateInterface>): void {
    ensureMock.call(this);
    const calls = this.received.mock.calls;
    const count = this.received.mock.calls.length;

    handleFailure.call(this, {
        pass: count > 0,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`Expected calls: ${ xterm.oliveGreen('0') }`);
            info.push(`Received calls: ${ xterm.lightCoral(count.toString()) }\n`);
            info.push(serializeCallList([], calls));
        },
        handleInfo(info) {
            info.push(`Expected calls: >= ${ xterm.oliveGreen('1') }`);
            info.push(`Received calls:    ${ xterm.lightCoral(count.toString()) }\n`);
        }
    });
}

/**
 * Asserts that a mock function has been called a specific number of times.
 *
 * @param expected - The exact number of times the mock function is expected to have been called.
 *
 * @remarks
 * This matcher validates that the mock function represented by `this.received`
 * has been invoked exactly `expected` times. It performs the following checks:
 * 1. Ensures that `this.received` is a mock function via {@link ensureMock}.
 * 2. Ensures that `expected` is a positive number using {@link ensurePositiveNumber}.
 * 3. Compares the actual call count to `expected` and reports via {@link handleFailure}.
 *
 * @throws {@link xJetTypeError} If `expected` is not a positive number.
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn();
 * expect(mockFn).toHaveBeenCalledTimes(1); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * expect(mockFn).toHaveBeenCalledTimes(2); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveBeenCalledTimes(this: MatcherService<MockStateInterface>, expected: number | bigint): void {
    const expectedLabels = [ 'expected' ];

    ensureMock.call(this, expectedLabels);
    ensurePositiveNumber.call(this, expected, 'expected', expectedLabels);

    const count = this.received.mock.calls.length;
    handleFailure.call(this, {
        expected,
        pass: count == expected,
        expectedLabels,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`Expected calls: != ${ xterm.oliveGreen(expected.toString()) }`);
        },
        handleInfo(info) {
            info.push(`Expected calls: ${ xterm.oliveGreen(expected.toString()) }`);
            info.push(`Received calls: ${ xterm.lightCoral(count.toString()) }\n`);
        }
    });
}

/**
 * Asserts that a mock function has been called with specific arguments at least once.
 *
 * @param args - The expected arguments to check against the mock function calls.
 *
 * @remarks
 * This matcher validates that the mock function represented by `this.received`
 * has been invoked at least once with arguments exactly matching `args`. It performs the following:
 * 1. Ensures that `this.received` is a mock function via {@link ensureMock}.
 * 2. Compares each call to the expected arguments using {@link equals}.
 * 3. Records the indices of calls that match the expected arguments.
 * 4. Reports assertion results and detailed call differences using {@link handleFailure},
 *    {@link serializeCallArgs}, {@link serializeCallList}, and {@link serializeHighlightedCalls}.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn(1, 'test');
 * expect(mockFn).toHaveBeenCalledWith(1, 'test'); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn(2, 'test');
 * expect(mockFn).toHaveBeenCalledWith(1, 'test'); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveBeenCalledWith(this: MatcherService<MockStateInterface>, ...args: Array<unknown>): void {
    const expectedLabels = [ '...args' ];
    ensureMock.call(this, expectedLabels);

    const calls = this.received.mock.calls;
    const count = this.received.mock.calls.length;
    const indices: Array<number> = [];

    calls.forEach((call, index) => {
        if (call.length === args.length && equals(args, call)) {
            indices.push(index + 1);
        }
    });

    const pass = indices.length > 0;
    handleFailure.call(this, {
        pass,
        expectedLabels,
        expected: args,
        receivedLabeled: this.received.name,
        handleNot(this: MatcherService, info: Array<string>): void {
            info.push(`Expected: not ${ serializeCallArgs(args) }`);
            info.push(`Received:\n\n${ serializeHighlightedCalls(args, calls, indices) }\n`);
            info.push(`Calls: ${ xterm.lightCoral(count.toString()) }`);
        },
        handleInfo(this: MatcherService, info: Array<string>): void {
            info.push(`Expected: ${ serializeCallArgs(args) }`);
            info.push(`Received: \n\n${ serializeCallList(args, calls) }\n`);
            info.push(`Calls: ${ xterm.lightCoral(count.toString()) }`);
        }
    });
}

/**
 * Asserts that one call of a mock received the expected arguments.
 *
 * @param args - The expected arguments of that call
 * @param position - The 1-based position of the call, or `undefined` for the last call
 * @param expectedLabels - The argument labels for the failure statement
 *
 * @remarks
 * `toHaveBeenLastCalledWith` and `toHaveBeenNthCalledWith` differ only in the call they check,
 * so both build the same message here, with the checked call highlighted in the list.
 * A position outside the recorded calls fails, including `0`.
 *
 * @since 3.0.0
 */

function assertCallAt(
    this: MatcherService<MockStateInterface>, args: Array<unknown>, position: number | undefined, expectedLabels: Array<string>
): void {
    const calls = this.received.mock.calls;
    const index = position ?? calls.length;
    const call = calls[index - 1];

    const describe = (info: Array<string>, not: string): void => {
        if (position !== undefined) info.push(`nthCall: ${ position }`);
        info.push(`Expected: ${ not }${ serializeCallArgs(args) }`);
        info.push(`Received: \n\n${ serializeCallList(args, calls, index) }\n`);
        info.push(`Calls: ${ xterm.lightCoral(calls.length.toString()) }`);
    };

    handleFailure.call(this, {
        expectedLabels,
        expected: args,
        pass: call !== undefined && equals(args, call),
        receivedLabeled: this.received.name,
        handleNot: info => describe(info, 'not '),
        handleInfo: info => describe(info, '')
    });
}

/**
 * Asserts that a mock function was last called with the specified arguments.
 *
 * @param args - The expected arguments to check against the last mock function call.
 *
 * @remarks
 * Compares the arguments of the last call with `args` through {@link equals}, so asymmetric matchers work at any depth.
 * A mock that was never called fails.
 * The failure message lists the calls with the last one highlighted, through {@link assertCallAt}.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn(1, 'first');
 * mockFn(2, 'last');
 * expect(mockFn).toHaveBeenLastCalledWith(2, 'last'); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn(1, 'first');
 * mockFn(2, 'last');
 * expect(mockFn).toHaveBeenLastCalledWith(1, 'first'); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveBeenLastCalledWith(this: MatcherService<MockStateInterface>, ...args: Array<unknown>): void {
    const expectedLabels = [ '...args' ];
    ensureMock.call(this, expectedLabels);
    assertCallAt.call(this, args, undefined, expectedLabels);
}

/**
 * Asserts that a mock function was called with the specified arguments on its N-th invocation.
 *
 * @param nthCall - The 1-based index of the call to check.
 * @param args - The expected arguments to check for the N-th call.
 *
 * @remarks
 * Compares the arguments of call number `nthCall` with `args` through {@link equals}.
 * `nthCall` is 1-based, so `0` and any number past the recorded calls fail.
 * The failure message lists the calls with the checked one highlighted, through {@link assertCallAt}.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 * @throws If `nthCall` is not a positive number, {@link ensurePositiveNumber} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn('first');
 * mockFn('second');
 * expect(mockFn).toHaveBeenNthCalledWith(2, 'second'); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn('first');
 * mockFn('second');
 * expect(mockFn).toHaveBeenNthCalledWith(1, 'second'); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveBeenNthCalledWith(this: MatcherService<MockStateInterface>, nthCall: number, ...args: Array<unknown>): void {
    const expectedLabels = [ 'nthCall', '...args' ];
    ensureMock.call(this, expectedLabels);
    ensurePositiveNumber.call(this, nthCall, 'nthCall', expectedLabels);
    assertCallAt.call(this, args, nthCall, expectedLabels);
}

/**
 * Asserts that a mock function has returned at least once.
 *
 * @remarks
 * This matcher performs the following steps:
 * 1. Validates that `this.received` is a mock function using {@link ensureMock}.
 * 2. Iterates over the mock's results to count how many invocations returned a value.
 * 3. Collects all returned values for reporting.
 * 4. Delegates assertion reporting to {@link handleFailure}, including a summary of returned values
 *    and total calls using {@link serializeReturnList}.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn();
 * expect(mockFn).toHaveReturned(); // Passes if the function returned at least once
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * expect(mockFn).toHaveReturned(); // Fails if the function was never called or never returned
 * ```
 *
 * @since 1.0.0
 */

export function toHaveReturned(this: MatcherService<MockStateInterface>): void {
    ensureMock.call(this);
    const count = this.received.mock.calls.length;
    const results = collectReturns(this.received.mock.results);
    const resultsCount = results.length;

    handleFailure.call(this, {
        pass: resultsCount > 0,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`Expected returns: ${ xterm.oliveGreen('0') }`);
            info.push(`Received returns: ${ xterm.lightCoral(resultsCount.toString()) }\n`);
            info.push(serializeReturnList(undefined, results));
            info.push(`\nCalls: ${ xterm.lightCoral(count.toString()) }`);
        },
        handleInfo(info) {
            info.push(`Expected returns: >= ${ xterm.oliveGreen('1') }`);
            info.push(`Received returns:    ${ xterm.lightCoral(resultsCount.toString()) }`);
            info.push(`Calls:               ${ xterm.lightCoral(count.toString()) }`);
        }
    });
}

/**
 * Asserts that at least one call to a mock function returned the expected value.
 *
 * @param expected - The value or asymmetric matcher that one of the returns must equal
 *
 * @throws xJetTypeError - When the received value is not a mock or spy
 *
 * @remarks
 * Compares every value that the mock returned with `expected` through {@link equals},
 * and passes on the first match.
 * A call that threw never matches.
 * Use `toHaveLastReturnedWith` or `toHaveNthReturnedWith` when the order of the calls matters.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn((n: number) => n * 2);
 * mockFn(1);
 * mockFn(2);
 *
 * expect(mockFn).toHaveReturnedWith(4); // passes
 * expect(mockFn).toHaveReturnedWith(6); // fails
 * ```
 *
 * @since 3.0.0
 */

export function toHaveReturnedWith(this: MatcherService<MockStateInterface>, expected: unknown): void {
    const expectedLabels = [ 'expected' ];
    ensureMock.call(this, expectedLabels);

    const count = this.received.mock.calls.length;
    const results = collectReturns(this.received.mock.results);
    const index = results.findIndex(result => equals(expected, result));

    handleFailure.call(this, {
        expected,
        expectedLabels,
        pass: index !== -1,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`Expected returns: not ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            info.push('Received returns:\n');
            info.push(serializeReturnList(expected, results, index + 1));
            info.push(`\nCalls: ${ xterm.lightCoral(count.toString()) }`);
        },
        handleInfo(info) {
            info.push(`Expected returns: ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            if (results.length > 0) {
                info.push('Received returns:\n');
                info.push(serializeReturnList(expected, results));
            }

            info.push(`\nReturns: ${ xterm.lightCoral(results.length.toString()) }`);
            info.push(`Calls:   ${ xterm.lightCoral(count.toString()) }`);
        }
    });
}

/**
 * Asserts that a mock function has returned a specific number of times.
 *
 * @param expected - The expected number of times the mock function should have returned.
 *
 * @remarks
 * This matcher performs the following steps:
 * 1. Validates that `this.received` is a mock function using {@link ensureMock}.
 * 2. Ensures that the `expected` value is a positive number using {@link ensurePositiveNumber}.
 * 3. Counts the number of returned values in the mock's results.
 * 4. Delegates assertion reporting to {@link handleFailure}, including a summary of total calls.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 * @throws If `expected` is not a positive number, {@link ensurePositiveNumber} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn();
 * expect(mockFn).toHaveReturnedTimes(1); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * expect(mockFn).toHaveReturnedTimes(2); // Fails if the function returned fewer or more times
 * ```
 *
 * @since 1.0.0
 */

export function toHaveReturnedTimes(this: MatcherService<MockStateInterface>, expected: number): void {
    const expectedLabels = [ 'expected' ];
    ensureMock.call(this, expectedLabels);
    ensurePositiveNumber.call(this, expected, 'expected', expectedLabels);

    const count = this.received.mock.calls.length;
    const resultsCount = collectReturns(this.received.mock.results).length;

    handleFailure.call(this, {
        expectedLabels,
        pass: resultsCount == expected,
        expected: expected,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`Expected returns: != ${ xterm.oliveGreen(expected.toString()) }`);
            info.push(`Calls:               ${ xterm.lightCoral(count.toString()) }`);
        },
        handleInfo(info) {
            info.push(`Expected returns: ${ xterm.oliveGreen(expected.toString()) }`);
            info.push(`Received returns: ${ xterm.lightCoral(resultsCount.toString()) }`);
            info.push(`Calls:            ${ xterm.lightCoral(count.toString()) }`);
        }
    });
}

/**
 * Asserts that the last call to a mock function returned the expected value.
 *
 * @param expected - The value expected to have been returned by the last invocation of the mock.
 *
 * @remarks
 * Compares the result of the last call with `expected` through {@link equals}.
 * When the last call threw, the matcher fails even if an earlier call returned `expected`.
 * The failure message lists every value that the mock returned.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn(1);
 * mockFn(2);
 * expect(mockFn).toHaveLastReturnedWith(2); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn(1);
 * expect(mockFn).toHaveLastReturnedWith(2); // Fails
 * ```
 *
 * @since 1.0.0
 */

export function toHaveLastReturnedWith(this: MatcherService<MockStateInterface>, expected: unknown): void {
    const expectedLabels = [ 'expected' ];
    ensureMock.call(this, expectedLabels);

    const count = this.received.mock.calls.length;
    const results = collectReturns(this.received.mock.results);
    const resultsCount = results.length;

    const last = this.received.mock.results.at(-1);
    const pass = last?.type === 'return' && equals(expected, last.value);

    handleFailure.call(this, {
        pass,
        expectedLabels,
        expected: expected,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`Expected returns: not ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            info.push('Received returns:\n');
            info.push(serializeReturnList(expected, results, resultsCount));
            info.push(`\nCalls: ${ xterm.lightCoral(count.toString()) }`);
        },
        handleInfo(info) {
            info.push(`Expected returns: ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            if (results.length > 0) {
                info.push('Received returns:\n');
                info.push(serializeReturnList(expected, results, resultsCount));
            }

            info.push(`\nReturns: ${ xterm.lightCoral(resultsCount.toString()) }`);
            info.push(`Calls:   ${ xterm.lightCoral(count.toString()) }`);
        }
    });
}

/**
 * Asserts that a specific invocation of a mock function returned the expected value.
 *
 * @param nthCall - The 1-based index of the call to check.
 * @param expected - The value expected to have been returned by the `nthCall` invocation.
 *
 * @remarks
 * Compares the result of call number `nthCall` with `expected` through {@link equals}.
 * `nthCall` counts every call, including the ones that threw,
 * so a call that threw fails the matcher instead of shifting the count to the next return.
 * The failure message lists every value that the mock returned.
 *
 * @throws If `this.received` is not a mock function, {@link ensureMock} will throw.
 * @throws If `nthCall` is not a positive number, {@link ensurePositiveNumber} will throw.
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn('a');
 * mockFn('b');
 * expect(mockFn).toHaveNthReturnedWith(2, 'b'); // Passes
 * ```
 *
 * @example
 * ```ts
 * const mockFn = xJet.fn();
 * mockFn('a');
 * expect(mockFn).toHaveNthReturnedWith(2, 'b'); // Fails, only one call
 * ```
 *
 * @since 1.0.0
 */

export function toHaveNthReturnedWith(this: MatcherService<MockStateInterface>, nthCall: number, expected: unknown): void {
    const expectedLabels = [ 'nthCall', 'expected' ];
    ensureMock.call(this, expectedLabels);
    ensurePositiveNumber.call(this, nthCall, 'nthCall', expectedLabels);

    const count = this.received.mock.calls.length;
    const results = collectReturns(this.received.mock.results);
    const resultsCount = results.length;

    const nth = this.received.mock.results[nthCall - 1];
    const pass = nth?.type === 'return' && equals(expected, nth.value);
    const highlight = nth?.type === 'return'
        ? collectReturns(this.received.mock.results.slice(0, nthCall)).length
        : undefined;

    handleFailure.call(this, {
        pass,
        expectedLabels,
        expected: expected,
        receivedLabeled: this.received.name,
        handleNot(info) {
            info.push(`nthCall: ${ nthCall }`);
            info.push(`Expected returns: not ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            info.push('Received returns:\n');
            info.push(serializeReturnList(expected, results, highlight));
            info.push(`\nReturns: ${ xterm.lightCoral(resultsCount.toString()) }`);
            info.push(`Calls:   ${ xterm.lightCoral(count.toString()) }`);
        },
        handleInfo(info) {
            info.push(`nthCall: ${ nthCall }`);
            info.push(`Expected returns: ${ xterm.oliveGreen(serializeOneLine(expected)) }`);
            info.push('Received returns:\n');
            info.push(serializeReturnList(expected, results, highlight));

            info.push(`\nReturns: ${ xterm.lightCoral(resultsCount.toString()) }`);
            info.push(`Calls:   ${ xterm.lightCoral(count.toString()) }`);
        }
    });
}
