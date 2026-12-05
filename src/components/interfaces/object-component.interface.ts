/**
 * The options and the cycle tracking that one deep comparison carries through every level.
 *
 * @remarks
 * `equals` and `strictEquals` create one state per call and pass it down,
 * so a nested value is compared with the same rules as the top level.
 * The two stacks hold the pairs of objects on the current path and let a cycle compare as equal
 * when both sides return to the same pair, instead of recursing forever.
 *
 * @example
 * ```ts
 * const state: CompareStateInterface = { strictCheck: true, strictTypes: false, aStack: [], bStack: [] };
 * ```
 *
 * @since 3.0.0
 */

export interface CompareStateInterface {
    /**
     * Whether both sides must hold the same keys, items, and sizes.
     *
     * @remarks
     * `false` allows a partial match, where the second value may carry keys or items that the first lacks.
     *
     * @example
     * ```ts
     * state.strictCheck; // true
     * ```
     *
     * @since 3.0.0
     */

    strictCheck: boolean;

    /**
     * Whether every pair of objects must share a prototype, and arrays their holes and `undefined` properties.
     *
     * @example
     * ```ts
     * state.strictTypes; // false
     * ```
     *
     * @since 3.0.0
     */

    strictTypes: boolean;

    /**
     * The objects of the first value on the current path.
     *
     * @example
     * ```ts
     * state.aStack; // [ outer, inner ]
     * ```
     *
     * @since 3.0.0
     */

    aStack: Array<object>;

    /**
     * The objects of the second value on the current path, at the same positions as in {@link CompareStateInterface.aStack}.
     *
     * @example
     * ```ts
     * state.bStack; // [ outer, inner ]
     * ```
     *
     * @since 3.0.0
     */

    bStack: Array<object>;
}
