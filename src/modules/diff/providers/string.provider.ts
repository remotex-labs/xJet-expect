/**
 * Import will remove at compile time
 */

import type { ContextInterface, DiffSegmentType } from '@diff/providers/interfaces/string-provider.interface';
import type { FoundSubsequenceType, IsMatchType } from '@diff/providers/interfaces/string-provider.interface';

/**
 * Enumeration of diff operation types representing delete, equal, and insert operations.
 *
 * @remarks
 * These values correspond to the standard diff operation convention:
 * - DELETE (-1): Content exists in the first sequence but not in the second.
 * - EQUAL (0): Content exists identically in both sequences.
 * - INSERT (1): Content exists in the second sequence but not in the first.
 *
 * @example
 * ```ts
 * const operation = DiffTypes.DELETE; // -1
 * const diffSegment = [DiffTypes.EQUAL, "shared text"]; // [0, "shared text"]
 * ```
 *
 * @since 1.0.0
 */

export const enum DiffTypes {
    DELETE = -1,
    EQUAL = 0,
    INSERT = 1,
}

/**
 * Counts the number of matching characters from the end positions of two sequences.
 *
 * @returns The count of matching characters in backward direction
 *
 * @remarks
 * This function works backwards from the end boundaries of both sequences
 * to find common suffix text. It is used to optimize the diff algorithm
 * by identifying and handling common suffixes separately.
 *
 * @example
 * ```ts
 * const context = {
 *   aStart: 0, aEnd: text1.length,
 *   bStart: 0, bEnd: text2.length,
 *   isMatch: (i, j) => text1[i] === text2[j]
 * };
 * const suffixLength = countCommonBackward.call(context);
 * ```
 *
 * @since 1.0.0
 */

function countCommonForward(this: ContextInterface): number {
    let count = 0;
    while (
        this.aStart + count < this.aEnd &&
        this.bStart + count < this.bEnd &&
        this.isMatch(this.aStart + count, this.bStart + count)
    ) {
        count++;
    }

    return count;
}

/**
 * Counts the number of matching characters from the end positions of two sequences.
 *
 * @returns The count of matching characters in backward direction
 *
 * @remarks
 * This function works backwards from the end boundaries of both sequences
 * to find common suffix text. It continues counting as long as characters match,
 * and the indices remain within the valid sequence bounds.
 *
 * @example
 * ```ts
 * const context = {
 *   aStart: 0, aEnd: text1.length,
 *   bStart: 0, bEnd: text2.length,
 *   isMatch: (i, j) => text1[i] === text2[j]
 * };
 * const suffixLength = countCommonBackward.call(context);
 * ```
 *
 * @since 1.0.0
 */

function countCommonBackward(this: ContextInterface): number {
    let count = 0;
    while (
        this.aEnd - 1 - count >= this.aStart &&
        this.bEnd - 1 - count >= this.bStart &&
        this.isMatch(this.aEnd - 1 - count, this.bEnd - 1 - count)
    ) {
        count++;
    }

    return count;
}

/**
 * The largest number of trace entries that one diff keeps before it gives up on finding a minimal path.
 *
 * @remarks
 * The forward pass stores `2d + 1` entries for every edit distance `d`, so the trace grows with the square of `d`.
 * Four million entries allow an edit distance of about 2,000 and stay near 32 MB.
 * Past that limit, the changed middle region is reported as one deletion and one insertion,
 * which keeps two large and unrelated inputs from exhausting the heap.
 *
 * @since 3.0.0
 */

const MAX_TRACE_SIZE = 4_000_000;

/**
 * Walks the trace of {@link findMiddleSnake} back from the end point and reports every common run.
 *
 * @param trace - The furthest x reached on each diagonal, one compact row per edit distance
 * @param dFinal - The edit distance at which the forward pass reached the end point
 *
 * @remarks
 * Row `d` holds diagonal `k` at index `k + d`, so it needs `2d + 1` entries instead of one entry per diagonal of the input.
 * Each step picks the diagonal that the forward pass came from,
 * reports the diagonal moves as single common items, and reports the edit itself as an empty run.
 * The runs are collected backward and then reported in order, as `foundSubsequence` expects.
 *
 * @since 3.0.0
 */

function backtrackFlat(this: ContextInterface, trace: Array<Array<number>>, dFinal: number): void {
    let x = this.aEnd - this.aStart;
    let y = this.bEnd - this.bStart;
    const steps: Array<[ number, number, number ]> = [];

    for (let d = dFinal; d > 0; d--) {
        const previous = trace[d - 1];
        const offset = d - 1;
        const k = x - y;
        const prevK = k === -d || (k !== d && previous[k - 1 + offset] < previous[k + 1 + offset]) ? k + 1 : k - 1;
        const prevX = previous[prevK + offset];
        const prevY = prevX - prevK;

        while (x > prevX && y > prevY) {
            --x;
            --y;
            steps.push([ 1, this.aStart + x, this.bStart + y ]);
        }

        steps.push([ 0, this.aStart + prevX, this.bStart + prevY ]);
        x = prevX;
        y = prevY;
    }

    for (let i = steps.length - 1; i >= 0; i--) {
        this.foundSubsequence(...steps[i]);
    }
}

/**
 * Finds a shortest edit path through the current range with the greedy forward pass of the Myers algorithm.
 *
 * @remarks
 * Each edit distance `d` extends every diagonal `k` in `[-d, d]` as far as the items match,
 * and stores the reached x in a compact row of `2d + 1` entries for {@link backtrackFlat}.
 * The pass stops at the first `d` that reaches the end of both ranges, which makes the path minimal.
 *
 * When the trace would grow past {@link MAX_TRACE_SIZE}, the pass returns without reporting anything,
 * and the caller treats the whole range as changed.
 *
 * @since 1.0.0
 */

function findMiddleSnake(this: ContextInterface): void {
    const n = this.aEnd - this.aStart;
    const m = this.bEnd - this.bStart;
    const max = n + m;
    const v = new Array<number>(2 * max + 1).fill(0);
    const trace: Array<Array<number>> = [];
    let traceSize = 0;

    for (let d = 0; d <= max; d++) {
        traceSize += 2 * d + 1;
        if (traceSize > MAX_TRACE_SIZE) return;

        const row = new Array<number>(2 * d + 1);
        trace.push(row);

        for (let k = -d; k <= d; k += 2) {
            let x = k === -d || (k !== d && v[k - 1 + max] < v[k + 1 + max])
                ? v[k + 1 + max]
                : v[k - 1 + max] + 1;

            let y = x - k;
            while (x < n && y < m && this.isMatch(this.aStart + x, this.bStart + y)) {
                x++;
                y++;
            }

            v[k + max] = x;
            row[k + d] = x;
            if (x >= n && y >= m) return backtrackFlat.call(this, trace, d);
        }
    }
}

/**
 * Performs a diff operation between two sequences by implementing an optimized Myers algorithm.
 *
 * @remarks
 * This function efficiently computes the differences between two sequences by:
 * 1. First identifying common prefix and suffix elements to reduce the problem size
 * 2. Handling the special case where sequences are fully equal
 * 3. Adjusting sequence boundaries to exclude common prefix/suffix
 * 4. Applying the Myers diff algorithm via findMiddleSnake to find the shortest edit path
 * 5. Reporting common subsequences through the context's foundSubsequence method
 *
 * This optimization significantly improves performance for sequences with common
 * prefixes or suffixes, which is a common case in many text diff scenarios.
 *
 * @example
 * ```ts
 * const context = {
 *   aStart: 0, aEnd: textA.length,
 *   bStart: 0, bEnd: textB.length,
 *   isMatch: (i, j) => textA[i] === textB[j],
 *   foundSubsequence: (n, aIdx, bIdx) => { \/* handle subsequence *\/ }
 * };
 * diffSequence.call(context);
 * ```
 *
 * @since 1.0.0
 */

export function diffSequence(this: ContextInterface): void {
    const prefixLen = countCommonForward.call(this);
    const isFullyEqual = this.aStart + prefixLen >= this.aEnd && this.bStart + prefixLen >= this.bEnd;
    if (prefixLen > 0) {
        this.foundSubsequence(prefixLen, this.aStart, this.bStart);

        if (isFullyEqual) {
            return;
        }
    }

    this.aStart += prefixLen;
    this.bStart += prefixLen;

    const suffixLen = countCommonBackward.call(this);
    this.aEnd -= suffixLen;
    this.bEnd -= suffixLen;
    if (this.aStart < this.aEnd || this.bStart < this.bEnd) {
        findMiddleSnake.call(this);
    }

    if (suffixLen > 0) {
        this.foundSubsequence(suffixLen, this.aEnd, this.bEnd);
    }
}

/**
 * Creates and executes a diff operation between two sequences of elements.
 *
 * @param aLength - Length of the first sequence
 * @param bLength - Length of the second sequence
 * @param isMatch - Function that determines if elements at specified positions match
 * @param foundSubsequence - Callback function that processes found common subsequences
 *
 * @remarks
 * This function serves as a convenient wrapper around the core diff algorithm.
 * It constructs a context object with the provided parameters and invokes the
 * diff sequence calculation. The results are reported through the foundSubsequence
 * callback as common subsequences are identified.
 *
 * The comparison is performed using the provided isMatch function, allowing
 * for custom equality logic between sequence elements.
 *
 * @example
 * ```ts
 * createDiff(
 *   textA.length,
 *   textB.length,
 *   (iA, iB) => textA[iA] === textB[iB],
 *   (nCommon, aCommon, bCommon) => {
 *     // Process the found common subsequence
 *   }
 * );
 * ```
 *
 * @see diffSequence
 * @see ContextInterface
 *
 * @since 1.0.0
 */

export function createDiff(
    aLength: number, bLength: number, isMatch: IsMatchType, foundSubsequence: FoundSubsequenceType
): void {
    const context: ContextInterface = {
        aStart: 0,
        bStart: 0,
        aEnd: aLength,
        bEnd: bLength,
        isMatch,
        foundSubsequence
    };

    diffSequence.call(context);
}

/**
 * Compares two strings and returns an array of diff operations.
 * Implements an optimized version of the Myers diff algorithm.
 *
 * @param a - First string to compare
 * @param b - Second string to compare
 * @returns Array of diff operations, where each operation is a tuple of [type, text]
 *
 * @throws Never throws exceptions but may produce unexpected results with invalid inputs
 *
 * @remarks
 * This function implements a highly optimized version of the Myers diff algorithm.
 * It efficiently finds the shortest edit script between two strings and
 * represents the differences as a series of delete, equal, and insert operations.
 *
 * @example
 * ```ts
 * const diff = diffStringsRaw('abc', 'abxc');
 * // Returns: [[0, 'ab'], [-1, 'c'], [1, 'xc']]
 * ```
 *
 * @see DiffSegmentType
 * @see ContextInterface
 * @since 1.0.0
 */

export function diffStringsRaw(a: string, b: string): Array<DiffSegmentType> {
    let aIndex = 0;
    let bIndex = 0;
    let pendingInsert = '';
    let pendingDelete = '';
    const diffs: Array<DiffSegmentType> = [];

    // Helper to merge with last diff if same type
    function pushDiff(type: DiffTypes, text: string): void {
        const last = diffs[diffs.length - 1];
        if (last && last[0] === type) {
            last[1] += text;
        } else {
            diffs.push([ type, text ]);
        }
    }

    createDiff(a.length, b.length, (iA: number, iB: number): boolean => {
        return a[iA] === b[iB];
    }, (nCommon: number, aCommon: number, bCommon: number): void => {
        if (aIndex !== aCommon) {
            pendingDelete += a.slice(aIndex, aCommon);
        }
        if (bIndex !== bCommon) {
            pendingInsert += b.slice(bIndex, bCommon);
        }

        if (nCommon > 0) {
            // Flush pending delete/insert together before equal
            if (pendingDelete) {
                pushDiff(DiffTypes.DELETE, pendingDelete);
                pendingDelete = '';
            }
            if (pendingInsert) {
                pushDiff(DiffTypes.INSERT, pendingInsert);
                pendingInsert = '';
            }

            // Push equal segment
            pushDiff(DiffTypes.EQUAL, b.slice(bCommon, bCommon + nCommon));
        }

        aIndex = aCommon + nCommon;
        bIndex = bCommon + nCommon;
    });

    // After the last common subsequence, push remaining change items.
    if (aIndex !== a.length) pendingDelete += a.slice(aIndex);
    if (bIndex !== b.length) pendingInsert += b.slice(bIndex);

    // Final flush
    if (pendingDelete) diffs.push([ DiffTypes.DELETE, pendingDelete ]);
    if (pendingInsert) diffs.push([ DiffTypes.INSERT, pendingInsert ]);

    return diffs;
}

/**
 * Compares two arrays of lines and returns the minimal list of line operations.
 *
 * @param a - The lines of the expected value
 * @param b - The lines of the received value
 * @returns The operations, each a tuple of the operation type and the line
 *
 * @remarks
 * Two lines also match when they differ only by a trailing comma.
 * A serialized object puts a comma after every property except the last,
 * so adding a property would otherwise mark the previous last line as changed.
 * A matched pair reports the line that carries the comma.
 *
 * The comma check runs once per line, and the input arrays are never modified.
 *
 * @example
 * ```ts
 * diffLinesRaw([ 'line 1', 'line 2' ], [ 'line 1', 'new line' ]);
 * // [ [ 0, 'line 1' ], [ -1, 'line 2' ], [ 1, 'new line' ] ]
 * ```
 *
 * @since 1.0.0
 */

export function diffLinesRaw(a: Array<string>, b: Array<string>): Array<DiffSegmentType> {
    let aIndex = 0;
    let bIndex = 0;
    const diffs: Array<DiffSegmentType> = [];
    const aComma = a.map(line => line.trimEnd().endsWith(','));
    const bComma = b.map(line => line.trimEnd().endsWith(','));

    const isMatch = (iA: number, iB: number): boolean => {
        if (aComma[iA] === bComma[iB]) return a[iA] === b[iB];

        return aComma[iA] ? a[iA] === `${ b[iB] },` : `${ a[iA] },` === b[iB];
    };

    createDiff(a.length, b.length, isMatch, (nCommon: number, aCommon: number, bCommon: number): void => {
        for (; aIndex !== aCommon; aIndex += 1) diffs.push([ DiffTypes.DELETE, a[aIndex] ]);
        for (; bIndex !== bCommon; bIndex += 1) diffs.push([ DiffTypes.INSERT, b[bIndex] ]);
        for (; nCommon !== 0; nCommon -= 1, aIndex += 1, bIndex += 1) {
            diffs.push([ DiffTypes.EQUAL, aComma[aIndex] && !bComma[bIndex] ? `${ b[bIndex] },` : b[bIndex] ]);
        }
    });

    for (; aIndex !== a.length; aIndex += 1) diffs.push([ DiffTypes.DELETE, a[aIndex] ]);
    for (; bIndex !== b.length; bIndex += 1) diffs.push([ DiffTypes.INSERT, b[bIndex] ]);

    return diffs;
}
