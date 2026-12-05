/**
 * Imports
 */

import { xJetAssertionError } from '@errors/assertion.error';
import { expect as xExpect } from '@components/expect.component';
import { resetAssertions, verifyAssertions } from '@components/assertion.component';
import { assertions, countAssertion, getAssertionCount, hasAssertions } from '@components/assertion.component';

/**
 * Tests
 */

beforeEach(() => {
    resetAssertions();
});

afterAll(() => {
    resetAssertions();
});

describe('countAssertion', () => {
    test('should raise the count by one per call', () => {
        countAssertion();
        countAssertion();

        expect(getAssertionCount()).toBe(2);
    });

    test('should run for every xExpect matcher, including one that fails', () => {
        xExpect(1).toBe(1);
        try {
            xExpect(1).toBe(2);
        } catch {
            // the failure itself is not under test
        }

        expect(getAssertionCount()).toBe(2);
    });
});

describe('assertions', () => {
    test('should pass the check when the count matches', () => {
        assertions(2);
        countAssertion();
        countAssertion();

        expect(() => verifyAssertions()).not.toThrow();
    });

    test('should fail the check with both counts in the message when the count differs', () => {
        assertions(2);
        countAssertion();

        expect(() => verifyAssertions()).toThrow(xJetAssertionError);
        expect(() => verifyAssertions()).toThrow(/Expected .*2.* assertions to be called but received .*1.* assertion call\./);
    });

    test('should fail the check for assertions(0) when a matcher ran', () => {
        assertions(0);
        countAssertion();

        expect(() => verifyAssertions()).toThrow(xJetAssertionError);
    });

    test.each(
        { count: -1 },
        { count: 1.5 },
        { count: Number.NaN }
    )('should reject $count as a count', ({ count }: any) => {
        expect(() => assertions(count)).toThrow(TypeError);
    });

    test('should be reachable as a static method of xExpect', () => {
        expect(xExpect.assertions).toBe(assertions);
        expect(xExpect.hasAssertions).toBe(hasAssertions);
    });
});

describe('hasAssertions', () => {
    test('should fail the check when no matcher ran', () => {
        hasAssertions();

        expect(() => verifyAssertions()).toThrow(/at least .*1.* assertion/);
    });

    test('should pass the check after one matcher', () => {
        hasAssertions();
        countAssertion();

        expect(() => verifyAssertions()).not.toThrow();
    });
});

describe('resetAssertions', () => {
    test('should clear the count and every declaration', () => {
        assertions(3);
        hasAssertions();
        countAssertion();
        resetAssertions();

        expect(getAssertionCount()).toBe(0);
        expect(() => verifyAssertions()).not.toThrow();
    });
});

describe('verifyAssertions', () => {
    test('should pass a test that declared nothing', () => {
        expect(() => verifyAssertions()).not.toThrow();
    });
});
