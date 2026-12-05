/**
 * Import will remove at compile time
 */

import type { DiffSegmentType } from '@diff/providers/interfaces/string-provider.interface';

/**
 * Imports
 */

import { DiffTypes } from '@diff/providers/string.provider';

/**
 * Improves the semantic meaning of a diff result by merging short equal segments into delete/insert
 * operations, making the diff more human-readable.
 *
 * @param diffs - Array of diff segments to process
 *
 * @returns A new array of diff segments with improved semantic meaning
 *
 * @remarks
 * This function handles cases where very short equal segments (1 character or less) are better
 * represented as part of delete/insert operations for improved readability. It maintains longer
 * equal segments (more than 1 character) as separate segments.
 *
 * The algorithm works by:
 * 1. Collecting delete and insert operations in buffers
 * 2. When encountering small equal segments (1 char or less), adding them to both buffers
 * 3. When encountering larger equal segments, flushing the buffers as separate operations
 *
 * @example
 * ```ts
 * const diffs = [
 *   [DiffTypes.DELETE, 'te'],
 *   [DiffTypes.EQUAL, 's'],
 *   [DiffTypes.INSERT, 'a']
 * ];
 * const result = cleanupSemantic(diffs);
 * // Result: [[DiffTypes.DELETE, 'tes'], [DiffTypes.INSERT, 'as']]
 * ```
 *
 * @since 1.0.0
 */

export function cleanupSemantic(diffs: Array<DiffSegmentType>): Array<DiffSegmentType> {
    let deleted = '';
    let inserted = '';
    const result: Array<DiffSegmentType> = [];
    const isEdit = (segment?: DiffSegmentType): boolean =>
        segment !== undefined && (segment[0] === DiffTypes.DELETE || segment[0] === DiffTypes.INSERT);

    const flush = (): void => {
        if (deleted) result.push([ DiffTypes.DELETE, deleted ]);
        if (inserted) result.push([ DiffTypes.INSERT, inserted ]);
        deleted = '';
        inserted = '';
    };

    for (let i = 0; i < diffs.length; i++) {
        const [ type, text ] = diffs[i];
        if (type === DiffTypes.DELETE) {
            deleted += text;
        } else if (type === DiffTypes.INSERT) {
            inserted += text;
        } else if (type === DiffTypes.EQUAL && text.length <= 1 && isEdit(diffs[i - 1]) && isEdit(diffs[i + 1])) {
            deleted += text;
            inserted += text;
        } else {
            flush();
            result.push([ type, text ]);
        }
    }

    flush();

    return result;
}
