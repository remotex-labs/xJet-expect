/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';
import { xJetTypeError } from '@errors/type.error';
import { xJetExpectError } from '@errors/expect.error';
import { toHaveBeenCalled, toHaveBeenCalledTimes, toHaveBeenCalledWith } from '@matchers/mock.matcher';
import { toHaveBeenLastCalledWith, toHaveBeenNthCalledWith, toHaveLastReturnedWith } from '@matchers/mock.matcher';
import { toHaveNthReturnedWith, toHaveReturned, toHaveReturnedTimes, toHaveReturnedWith } from '@matchers/mock.matcher';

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

describe('toHaveBeenCalled', () => {
    test('passes when mock has been called at least once', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).not.toThrow();
    });

    test('fails when mock has not been called', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has not been called', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).not.toThrow();
    });

    test('fails with .not when mock has been called', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).toThrow(xJetExpectError);
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false // Not a mock
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalled.call(matcherService)).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        // Arrange
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalled.call(matcherService));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected calls: >= ${ xterm.oliveGreen('1') }`);
        expect(error.message).toContain(`Received calls:    ${ xterm.lightCoral('0') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        // Arrange
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalled.call(matcherService));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected calls: ${ xterm.oliveGreen('0') }`);
        expect(error.message).toContain(`Received calls: ${ xterm.lightCoral('2') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalled',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalled.call(matcherService));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveBeenCalled');
        expect(error.matcherResult?.received).toBe(mockState);
    });
});

describe('toHaveBeenCalledTimes', () => {
    test('passes when mock has been called exactly expected times', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).not.toThrow();
    });

    test('fails when mock has been called different number of times than expected', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has been called different number of times than expected', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).not.toThrow();
    });

    test('fails with .not when mock has been called exactly expected times', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).toThrow(xJetExpectError);
    });

    test('works with zero calls', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 0)).not.toThrow();
    });

    test('works with bigint expected value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, BigInt(2))).not.toThrow();
    });

    test('throws when expected is negative', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, -1)).toThrow();
    });

    test('throws when expected is not a number or bigint', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, '2' as any)).toThrow();
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledTimes.call(matcherService, 2)).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalledTimes.call(matcherService, 2));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected calls: ${ xterm.oliveGreen('2') }`);
        expect(error.message).toContain(`Received calls: ${ xterm.lightCoral('1') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalledTimes.call(matcherService, 2));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected calls: != ${ xterm.oliveGreen('2') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledTimes',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalledTimes.call(matcherService, 2));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveBeenCalledTimes');
        expect(error.matcherResult?.received).toBe(mockState);
        expect(error.matcherResult?.expected).toBe(2);
    });
});

describe('toHaveBeenCalledWith', () => {
    test('passes when mock has been called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2', 'arg3' ], [ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails when mock has not been called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2', 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has not been called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2', 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails with .not when mock has been called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('handles empty arguments correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[], [ 'arg1' ], [ 'arg2', 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService)).not.toThrow();
    });

    test('matches call with complex objects', () => {
        const obj1 = { a: 1, b: 2 };
        const obj2 = { c: 3, d: 4 };

        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ obj1, obj2 ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, obj1, obj2)).not.toThrow();
    });

    test('correctly handles multiple matching calls', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ], [ 'arg1' ], [ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails when argument count differs', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1' ], [ 'expected1', 'expected2', 'extra' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'arg1')).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'arg1')).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'arg1')).toThrow();
    });

    test('works with zero calls', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenCalledWith.call(matcherService, 'arg1')).toThrow(xJetExpectError);
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'different1' ], [ 'different2', 'different3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('Expected:');
        expect(error.message).toContain('Received:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('2') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('Expected: not');
        expect(error.message).toContain('Received:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('1') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'different' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenCalledWith.call(matcherService, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveBeenCalledWith');
        expect(error.matcherResult?.received).toBe(mockState);
    });
});

describe('toHaveBeenLastCalledWith', () => {
    test('passes when mock has been last called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2', 'arg3' ], [ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails when mock has been last called with different arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ], [ 'different1', 'different2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has been last called with different arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ], [ 'different1', 'different2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails with .not when mock has been last called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'different1', 'different2' ], [ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('handles empty arguments correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2', 'arg3' ], []],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService)).not.toThrow();
    });

    test('matches last call with complex objects', () => {
        const obj1 = { a: 1, b: 2 };
        const obj2 = { c: 3, d: 4 };

        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2', 'arg3' ], [ obj1, obj2 ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, obj1, obj2)).not.toThrow();
    });

    test('fails when argument count in last call differs', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ], [ 'expected1', 'expected2', 'extra' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('fails when no calls have been made', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'arg1')).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'arg1')).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenLastCalledWith.call(matcherService, 'arg1')).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ], [ 'different1', 'different2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('Expected:');
        expect(error.message).toContain('Received:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('2') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'different1', 'different2' ], [ 'expected1', 'expected2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenLastCalledWith.call(matcherService, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('Expected: not');
        expect(error.message).toContain('Received:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('2') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'expected1', 'expected2' ], [ 'different1', 'different2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenLastCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const expectedArgs = [ 'expected1', 'expected2' ];

        const error = thrownBy(() => toHaveBeenLastCalledWith.call(matcherService, ...expectedArgs));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveBeenLastCalledWith');
        expect(error.matcherResult?.received).toBe(mockState);
        expect(error.matcherResult?.expected).toEqual([ 'expected1', 'expected2' ]);
    });
});

describe('toHaveBeenNthCalledWith', () => {
    test('passes when mock has been nth called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'expected1', 'expected2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails when mock has been nth called with different arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'different1', 'different2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has been nth called with different arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'different1', 'different2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2')).not.toThrow();
    });

    test('fails with .not when mock has been nth called with expected arguments', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'expected1', 'expected2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('handles empty arguments correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2)).not.toThrow();
    });

    test('matches nth call with complex objects', () => {
        const obj1 = { a: 1, b: 2 };
        const obj2 = { c: 3, d: 4 };

        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ obj1, obj2 ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2, obj1, obj2)).not.toThrow();
    });

    test('fails when argument count in nth call differs', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'expected1', 'expected2', 'extra' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('fails when nthCall is greater than the number of calls', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 3, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('fails when no calls have been made', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 1, 'expected1', 'expected2')).toThrow(xJetExpectError);
    });

    test('throws when nthCall is negative', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, -1, 'expected1', 'expected2')).toThrow();
    });

    test('throws when nthCall is zero', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 0, 'expected1', 'expected2')).toThrow();
    });

    test('throws when nthCall is not a number', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, '1' as any, 'expected1', 'expected2')).toThrow();
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 1, 'arg1')).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 1, 'arg1')).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveBeenNthCalledWith.call(matcherService, 1, 'arg1')).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'different1', 'different2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('nthCall: 2');
        expect(error.message).toContain('Expected:');
        expect(error.message).toContain('Received:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('3') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'expected1', 'expected2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('nthCall: 2');
        expect(error.message).toContain('Expected: not');
        expect(error.message).toContain('Received:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('3') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'different1', 'different2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveBeenNthCalledWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveBeenNthCalledWith.call(matcherService, 2, 'expected1', 'expected2'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveBeenNthCalledWith');
        expect(error.matcherResult?.received).toBe(mockState);
    });
});

describe('toHaveReturned', () => {
    test('passes when mock has returned at least once', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).not.toThrow();
    });

    test('fails when mock has not returned', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'throw', value: new Error('error2') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has not returned', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'throw', value: new Error('error2') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).not.toThrow();
    });

    test('fails with .not when mock has returned', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).toThrow(xJetExpectError);
    });

    test('works with mixed return and throw results', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'return', value: 'result2' },
                    { type: 'throw', value: new Error('error3') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).not.toThrow();
    });

    test('handles undefined return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: [{ type: 'return', value: undefined }]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).not.toThrow();
    });

    test('handles null return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1 ],
                results: [{ type: 'return', value: null }]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).not.toThrow();
    });

    test('handles no results correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).toThrow(xJetExpectError);
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturned.call(matcherService)).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'throw', value: new Error('error2') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveReturned.call(matcherService));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: >= ${ xterm.oliveGreen('1') }`);
        expect(error.message).toContain(`Received returns:    ${ xterm.lightCoral('0') }`);
        expect(error.message).toContain(`Calls:               ${ xterm.lightCoral('2') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveReturned.call(matcherService));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: ${ xterm.oliveGreen('0') }`);
        expect(error.message).toContain(`Received returns: ${ xterm.lightCoral('2') }`);
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('2') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'throw', value: new Error('error2') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturned',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveReturned.call(matcherService));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveReturned');
        expect(error.matcherResult?.received).toBe(mockState);
    });
});

describe('toHaveReturnedTimes', () => {
    test('passes when mock has returned exactly the expected number of times', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).not.toThrow();
    });

    test('fails when mock has returned a different number of times', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 3)).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has returned a different number of times', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 3)).not.toThrow();
    });

    test('fails with .not when mock has returned exactly the expected number of times', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).toThrow(xJetExpectError);
    });

    test('handles zero return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'throw', value: new Error('error2') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 0)).not.toThrow();
    });

    test('handles undefined return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: undefined },
                    { type: 'return', value: undefined }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).not.toThrow();
    });

    test('handles null return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: null },
                    { type: 'return', value: null }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).not.toThrow();
    });

    test('handles no results correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 0)).not.toThrow();
    });

    test('throws when expected is negative', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, -1)).toThrow();
    });

    test('throws when expected is not a number', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, '2' as any)).toThrow();
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveReturnedTimes.call(matcherService, 2)).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveReturnedTimes.call(matcherService, 3));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: ${ xterm.oliveGreen('3') }`);
        expect(error.message).toContain(`Received returns: ${ xterm.lightCoral('2') }`);
        expect(error.message).toContain(`Calls:            ${ xterm.lightCoral('3') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveReturnedTimes.call(matcherService, 2));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: != ${ xterm.oliveGreen('2') }`);
        expect(error.message).toContain(`Calls:               ${ xterm.lightCoral('3') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveReturnedTimes',
            assertionChain: [ 'test' ]
        } as any;

        const expected = 3;

        const error = thrownBy(() => toHaveReturnedTimes.call(matcherService, expected));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveReturnedTimes');
        expect(error.matcherResult?.received).toBe(mockState);
        expect(error.matcherResult?.expected).toBe(expected);
    });
});

describe('toHaveLastReturnedWith', () => {
    test('passes when mock has last returned with expected value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'expected-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).not.toThrow();
    });

    test('fails when mock has last returned with different value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'different-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has last returned with different value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'different-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).not.toThrow();
    });

    test('fails with .not when mock has last returned with expected value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'expected-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow(xJetExpectError);
    });

    test('fails when mock has not returned at all', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'throw', value: new Error('error1') },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'throw', value: new Error('error3') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow(xJetExpectError);
    });

    test('fails when last call was a throw', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'throw', value: new Error('error3') }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow(xJetExpectError);
    });

    test('handles undefined return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'return', value: undefined }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, undefined)).not.toThrow();
    });

    test('handles null return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'return', value: null }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, null)).not.toThrow();
    });

    test('matches last return with complex objects', () => {
        const obj = { a: 1, b: { c: 2 } };

        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'return', value: obj }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, { a: 1, b: { c: 2 } })).not.toThrow();
    });

    test('handles no results correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow(xJetExpectError);
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveLastReturnedWith.call(matcherService, 'expected-result')).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'return', value: 'different-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveLastReturnedWith.call(matcherService, 'expected-result'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: ${ xterm.oliveGreen('"expected-result"') }`);
        expect(error.message).toContain('Received returns:');
        expect(error.message).toContain(`Returns: ${ xterm.lightCoral('3') }`);
        expect(error.message).toContain(`Calls:   ${ xterm.lightCoral('3') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'return', value: 'expected-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveLastReturnedWith.call(matcherService, 'expected-result'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: not ${ xterm.oliveGreen('"expected-result"') }`);
        expect(error.message).toContain('Received returns:');
        expect(error.message).toContain(`Calls: ${ xterm.lightCoral('3') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' },
                    { type: 'return', value: 'different-result' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveLastReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        const expected = 'expected-result';

        const error = thrownBy(() => toHaveLastReturnedWith.call(matcherService, expected));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveLastReturnedWith');
        expect(error.matcherResult?.received).toBe(mockState);
        expect(error.matcherResult?.expected).toBe(expected);
    });
});

describe('toHaveNthReturnedWith', () => {
    test('passes when mock has nth returned with expected value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'expected-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 3, 'expected-result')).not.toThrow();
    });

    test('fails when mock has nth returned with different value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'different-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 2, 'expected-result')).toThrow(xJetExpectError);
    });

    test('passes with .not when mock has nth returned with different value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'different-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 2, 'expected-result')).not.toThrow();
    });

    test('fails with .not when mock has nth returned with expected value', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'expected-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 3, 'expected-result')).toThrow(xJetExpectError);
    });

    test('fails when nth return does not exist', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 5, 'expected-result')).toThrow(xJetExpectError);
    });

    test('fails when nth call was a throw', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 2, 'expected-result')).toThrow(xJetExpectError);
    });

    test('handles undefined return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: undefined },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 2, undefined)).not.toThrow();
    });

    test('handles null return values correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: null },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 2, null)).not.toThrow();
    });

    test('matches nth return with complex objects', () => {
        const obj = { a: 1, b: { c: 2 } };

        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: obj },
                    { type: 'return', value: 'result3' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 2, { a: 1, b: { c: 2 } })).not.toThrow();
    });

    test('handles no results correctly', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: []
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 1, 'expected-result')).toThrow(xJetExpectError);
    });

    test('throws when nthCall is negative', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, -1, 'expected-result')).toThrow();
    });

    test('throws when nthCall is zero', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 0, 'expected-result')).toThrow();
    });

    test('throws when nthCall is not a number', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'return', value: 'result2' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, '1' as any, 'expected-result')).toThrow();
    });

    test('throws when received is not a mock', () => {
        const notAMock = {
            name: 'notAMock',
            xJetMock: false
        };

        const matcherService = {
            received: notAMock,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 1, 'expected-result')).toThrow();
    });

    test('throws when received is undefined', () => {
        const matcherService = {
            received: undefined,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 1, 'expected-result')).toThrow();
    });

    test('throws when received is null', () => {
        const matcherService = {
            received: null,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        expect(() => toHaveNthReturnedWith.call(matcherService, 1, 'expected-result')).toThrow();
    });

    test('includes correct information in failure message - positive case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'different-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveNthReturnedWith.call(matcherService, 2, 'expected-result'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('nthCall: 2');
        expect(error.message).toContain(`Expected returns: ${ xterm.oliveGreen('"expected-result"') }`);
        expect(error.message).toContain('Received returns:');
        expect(error.message).toContain(`Returns: ${ xterm.lightCoral('3') }`);
        expect(error.message).toContain(`Calls:   ${ xterm.lightCoral('4') }`);
    });

    test('includes correct information in failure message - negative case', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'expected-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: true,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        const error = thrownBy(() => toHaveNthReturnedWith.call(matcherService, 3, 'expected-result'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain('nthCall: 3');
        expect(error.message).toContain(`Expected returns: not ${ xterm.oliveGreen('"expected-result"') }`);
        expect(error.message).toContain('Received returns:');
        expect(error.message).toContain(`Returns: ${ xterm.lightCoral('3') }`);
        expect(error.message).toContain(`Calls:   ${ xterm.lightCoral('4') }`);
    });

    test('error includes correct matcherResult details', () => {
        const mockState = {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[ 'arg1' ], [ 'arg2' ], [ 'arg3' ], [ 'arg4' ]],
                contexts: [],
                instances: [],
                invocationCallOrder: [ 1, 2, 3, 4 ],
                results: [
                    { type: 'return', value: 'result1' },
                    { type: 'throw', value: new Error('error2') },
                    { type: 'return', value: 'different-result' },
                    { type: 'return', value: 'result4' }
                ]
            }
        };

        const matcherService = {
            received: mockState,
            notModifier: false,
            matcherName: 'toHaveNthReturnedWith',
            assertionChain: [ 'test' ]
        } as any;

        const nthCall = 2;
        const expected = 'expected-result';

        const error = thrownBy(() => toHaveNthReturnedWith.call(matcherService, nthCall, expected));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.matcherResult).toBeDefined();
        expect(error.matcherResult?.pass).toBe(false);
        expect(error.matcherResult?.name).toBe('toHaveNthReturnedWith');
        expect(error.matcherResult?.received).toBe(mockState);
        expect(error.matcherResult?.expected).toBe(expected);
    });
});

describe('toHaveReturnedWith', () => {
    const createMockState = (results: Array<{ type: string; value: unknown }>) => ({
        name: 'mockFn',
        xJetMock: true,
        mock: { calls: results.map(() => []), contexts: [], instances: [], invocationCallOrder: [], results }
    });

    const createService = (results: Array<{ type: string; value: unknown }>, notModifier = false) => <any> {
        notModifier,
        received: createMockState(results),
        assertionChain: [ 'toHaveReturnedWith' ]
    };

    test('should pass when any call returned the expected value', () => {
        const service = createService([
            { type: 'return', value: 1 },
            { type: 'return', value: { id: 2 } }
        ]);

        expect(() => toHaveReturnedWith.call(service, { id: 2 })).not.toThrow();
    });

    test('should pass with an asymmetric matcher', () => {
        const service = createService([{ type: 'return', value: { id: 2, name: 'a' } }]);

        expect(() => toHaveReturnedWith.call(service, expect.objectContaining({ id: 2 }))).not.toThrow();
    });

    test('should never match the value of a call that threw', () => {
        const service = createService([{ type: 'throw', value: 'boom' }]);
        const error = thrownBy(() => toHaveReturnedWith.call(service, 'boom'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Returns: ${ xterm.lightCoral('0') }`);
        expect(error.message).toContain(`Calls:   ${ xterm.lightCoral('1') }`);
    });

    test('should fail with .not when a call returned the expected value', () => {
        const service = createService([{ type: 'return', value: 'a' }], true);
        const error = thrownBy(() => toHaveReturnedWith.call(service, 'a'));

        expect(error).toBeInstanceOf(xJetExpectError);
        expect(error.message).toContain(`Expected returns: not ${ xterm.oliveGreen('"a"') }`);
    });

    test('should throw a type error when the received value is not a mock', () => {
        const service = <any> { received: () => 1, notModifier: false, assertionChain: [ 'toHaveReturnedWith' ] };

        expect(() => toHaveReturnedWith.call(service, 1)).toThrow(xJetTypeError);
    });
});

describe('the call that nthCall and the last call point at', () => {
    const service = <any> {
        notModifier: false,
        assertionChain: [ 'test' ],
        received: {
            name: 'mockFn',
            xJetMock: true,
            mock: {
                calls: [[], [], []],
                contexts: [],
                instances: [],
                invocationCallOrder: [],
                results: [
                    { type: 'return', value: 'a' },
                    { type: 'throw', value: new Error('b') },
                    { type: 'return', value: 'c' }
                ]
            }
        }
    };

    test('should count a call that threw when it resolves nthCall', () => {
        expect(() => toHaveNthReturnedWith.call(service, 2, 'c')).toThrow(xJetExpectError);
        expect(() => toHaveNthReturnedWith.call(service, 3, 'c')).not.toThrow();
    });

    test('should fail toHaveLastReturnedWith when the last call threw', () => {
        const mock = {
            ...service.received.mock,
            results: [{ type: 'return', value: 'a' }, { type: 'throw', value: new Error('b') }]
        };
        const threwLast = {
            ...service,
            received: { ...service.received, mock }
        };

        expect(() => toHaveLastReturnedWith.call(threwLast, 'a')).toThrow(xJetExpectError);
    });
});

describe('the nthCall that toHaveBeenNthCalledWith accepts', () => {
    test('should fail for call 0 instead of checking the last call', () => {
        const service = <any> {
            notModifier: false,
            assertionChain: [ 'toHaveBeenNthCalledWith' ],
            received: {
                name: 'mockFn',
                xJetMock: true,
                mock: { calls: [[ 'a' ], [ 'b' ]], results: [], contexts: [], instances: [], invocationCallOrder: [] }
            }
        };

        expect(() => toHaveBeenNthCalledWith.call(service, 0, 'b')).toThrow(xJetExpectError);
        expect(() => toHaveBeenNthCalledWith.call(service, 2, 'b')).not.toThrow();
    });
});
