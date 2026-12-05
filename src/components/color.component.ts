/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';

/**
 * Formats text with dimmed styling for less emphasized content.
 *
 * @param text - The text to format with dim styling
 * @returns The text wrapped in ANSI dim codes
 *
 * @remarks
 * Each color here wraps an `xterm` chain in a named function of its own.
 * The `xterm` chains are shared and cached inside `@remotex-labs/xansi`,
 * so a test that mocks one of these exports replaces only this binding and leaves the shared chain intact.
 * The build bundles the part of xAnsi that these colors use, so the published package has no runtime dependencies.
 * The output honors `globalThis.NO_COLOR` through `xterm`, which never reads the `NO_COLOR` environment variable.
 *
 * @example
 * ```ts
 * DIM('expect('); // the text with dim styling
 * ```
 *
 * @since 3.0.0
 */

export function DIM(text: string): string {
    return xterm.dim(text);
}

/**
 * Formats text with light orange highlighting for important values.
 *
 * @param text - The text to format in light orange
 * @returns The text wrapped in ANSI light orange codes
 *
 * @remarks
 * Marks the part of a value that a matcher points at, such as the differing characters of a string.
 *
 * @example
 * ```ts
 * MARK('value'); // the text in light orange
 * ```
 *
 * @since 3.0.0
 */

export function MARK(text: string): string {
    return xterm.lightOrange(text);
}
