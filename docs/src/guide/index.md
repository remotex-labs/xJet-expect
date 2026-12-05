---
outline: deep
---

# Getting Started

**xJet-Expect** is the assertion library for the [xJet](https://github.com/remotex-labs/xJet) test runner. It
provides a fluent, Jest-compatible matcher API - `expect(value).toBe(...)` - with deep equality, asymmetric
matchers, mock introspection, and colorized failure diffs, all written in TypeScript.

## Installation

::: code-group

```bash [npm]
npm install --save-dev @remotex-labs/xjet-expect
```

```bash [pnpm]
pnpm add -D @remotex-labs/xjet-expect
```

```bash [yarn]
yarn add --dev @remotex-labs/xjet-expect
```

:::

xJet-Expect requires Node.js 22 or later.

## Your first assertion

```ts
test('two plus two', () => {
    expect(2 + 2).toBe(4);
});
```

When this runs under the xJet test runner, the assertion passes silently. If `2 + 2` were anything but `4`, xJet
would print a diff of the expected and received values and fail the test.

::: tip Globals provided by the runner
Inside the xJet runner, `test`, `describe`, `expect`, and the `xJet` mock namespace are available globally - no
imports needed. The global `expect` is the one this package exports. Import it explicitly only when you use it
outside a test file:

```ts
import { expect } from '@remotex-labs/xjet-expect';
```

:::

## The assertion model

Every assertion follows the same shape: wrap the value under test in `expect(...)`, then chain a *matcher* that
states what you expect.

```ts
expect(received).toEqual(expected);
//      ^actual    ^matcher ^expected
```

A *matcher* is the check itself (`toBe`, `toEqual`, `toContain`, ...). A *modifier* sits in front of a matcher to
adapt it - `.not` inverts it, and `.resolves` / `.rejects` unwrap a Promise first.

```ts
expect(value).not.toBeNull();
await expect(promise).resolves.toBe('ok');
```

## Matchers by category

Matchers are grouped by the kind of value they operate on. Each category has its own page with a quick-reference
table and worked examples.

| Category                              | Covers                                            |
|---------------------------------------|---------------------------------------------------|
| [Equality](/matchers/equality)        | Identity, deep equality, presence, and truthiness |
| [Numbers](/matchers/numbers)          | Comparisons and floating-point tolerance          |
| [Strings](/matchers/strings)          | Length, substrings, and patterns                  |
| [Objects & Arrays](/matchers/objects) | Properties, type, and partial structure           |
| [Functions](/matchers/functions)      | Asserting that a call throws                      |
| [Mocks & Spies](/matchers/mocks)      | Calls, arguments, and return values               |

Three features cut across every category:

- [**Modifiers**](/guide/modifiers) - `.not`, `.resolves`, and `.rejects`.
- [**Asymmetric matchers**](/guide/asymmetric) - match a *shape* (`expect.any()`, `expect.objectContaining()`)
  instead of an exact value.
- [**Assertion count**](/guide/assertion-count) - `expect.assertions(n)` and `expect.hasAssertions()` fail a
  test whose matchers never ran.

## Reading a failure

When an assertion fails, xJet prints the statement that failed and a diff. Lines marked `-` are what was
**expected**, and lines marked `+` are what was **received**. In the terminal, expected values print in green and
received values in red.

```ts
expect(received).toEqual(expected) // deep equality

@@ -1,4 +1,4 @@

  Object {
    count: 2, // [!code --]
    count: 3, // [!code ++]
    name: "test"
  }
```

::: info 🎨 Colors
Failure messages are colored with [xAnsi](https://remotex-labs.github.io/xAnsi/) and follow `globalThis.NO_COLOR`,
not the `NO_COLOR` environment variable. The xJet runner sets the global for you. When you use `expect` outside the
runner, set it yourself to get plain text:

```ts
globalThis.NO_COLOR = process.env.NO_COLOR ? true : undefined;
```

:::

## Next steps

- Learn the [modifiers](/guide/modifiers) that adapt any matcher.
- Match flexible shapes with [asymmetric matchers](/guide/asymmetric).
- Browse the matcher reference, starting with [Equality](/matchers/equality).
