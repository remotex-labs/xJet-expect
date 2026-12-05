/**
 * Imports
 */

import { AbstractPattern } from '@patterns/abstract.pattern';

/**
 * Tests
 */

describe('AbstractPattern', () => {
    class EqualsTwo extends AbstractPattern {
        constructor(isInverse = false) {
            super('EqualsTwo', isInverse);
        }

        get expectedLabel(): string {
            return 'EqualsTwo';
        }

        protected test(received: unknown): boolean {
            return received === 2;
        }
    }

    class LegacyPattern extends AbstractPattern {
        constructor(isInverse = false) {
            super('Legacy', isInverse);
        }

        get expectedLabel(): string {
            return 'Legacy';
        }

        matches(received: unknown): boolean {
            return this.applyInverse(received === 1);
        }
    }

    class Incomplete extends AbstractPattern {
        constructor() {
            super('Incomplete');
        }

        get expectedLabel(): string {
            return 'Incomplete';
        }
    }

    test('should run the test of a subclass and invert it for a not pattern', () => {
        expect(new EqualsTwo().matches(2)).toBe(true);
        expect(new EqualsTwo(true).matches(2)).toBe(false);
    });

    test('should keep a subclass that overrides matches working', () => {
        expect(new LegacyPattern().matches(1)).toBe(true);
        expect(new LegacyPattern(true).matches(1)).toBe(false);
    });

    test('should name the subclass that implements neither test nor matches', () => {
        expect(() => new Incomplete().matches(1)).toThrow('Incomplete must implement test() or matches()');
    });
});
