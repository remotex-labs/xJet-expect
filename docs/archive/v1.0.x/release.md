# Release Notes

::: warning 🗄️ Archived version
These are the notes for an archived version. See the [current release notes](/release) for the supported line.
:::

What shipped in the `v1.0.x` line of `@remotex-labs/xjet-expect`, the initial release line. The export was still
named `expect` here, and v2.0.0 renamed it to `xExpect`.

## v1.0.7

- **Changed**: [`toHaveProperty`](matchers/objects#tohaveproperty) compares the value at the path with deep
  equality, so it accepts asymmetric matchers such as `expect.any(String)`.
- **Fixed**: The `toHaveProperty` failure message labels the found value `Received value` instead of
  `Expected value`.
- **Changed**: `ConstructorType` accepts more constructor shapes.

## v1.0.6

- **Fixed**: [`toMatchObject`](matchers/objects#tomatchobject) matches partially at every depth, so a nested object
  may carry keys that the expected object leaves out.

## v1.0.5

- **Fixed**: The diff stops at a value that matched an asymmetric matcher, so the matched pair shows as equal.
- **Fixed**: A failure message always has a blank line after the `expect(...)` statement.
- **Changed**: Every error class sets its `name` through the base constructor.

## v1.0.4

- **Changed**: The received and expected values use softer colors.
- **Fixed**: Every error class has the right prototype and name, so `instanceof` checks against them pass.

## v1.0.3

- **Changed**: The colors follow `NO_COLOR` through `@remotex-labs/xansi` instead of a local check.

## v1.0.2

- **Fixed**: `equals` works where the `URL` global does not exist.
- **Fixed**: The diff no longer mutates the values that it normalizes.

## v1.0.1

- **Fixed**: `expect` exposes only the matchers. Before, the internal helpers of the matcher modules appeared as
  methods too.
- **Fixed**: Numeric comparison failures record the expected value in the `matcherResult` of the error.

## v1.0.0

The initial release: a Jest-style `expect` for xJet with colorized diffs.

```ts
import { expect } from '@remotex-labs/xjet-expect';

expect({ id: 1, name: 'a' }).toEqual(expect.objectContaining({ id: 1 }));
```

- **Added**: [`expect`](guide/#expect) with the [`.not`, `.resolves`, and `.rejects`](guide/modifiers) modifiers.
- **Added**: Matchers for [equality](matchers/equality), [numbers](matchers/numbers), [strings](matchers/strings),
  [objects and arrays](matchers/objects), [functions and errors](matchers/functions), and
  [mocks and spies](matchers/mocks).
- **Added**: The [asymmetric matchers](guide/asymmetric) `any`, `anything`, `closeTo`, `arrayOf`, `arrayContaining`,
  `objectContaining`, `stringContaining`, and `stringMatching`, most of them also under `expect.not`.
- **Added**: The `equals`, `serialize`, and diff helpers that the matchers use, exported for other tools.

## See also

- [Guide](guide/)
- [Asymmetric matchers](guide/asymmetric)
