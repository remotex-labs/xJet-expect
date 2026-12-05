# Assertion Count

`expect.assertions(n)` and `expect.hasAssertions()` make a test fail when its matchers never ran. They catch the
test that passes because a callback, a `then`, or a `catch` never fired.

```ts
test('should report every chunk', () => {
    expect.assertions(2);

    stream.on('data', (chunk) => expect(chunk).toBeDefined());
    stream.write('a');
    stream.write('b');
});
```

## assertions

Declares the **exact** number of matcher calls the test must make. Every matcher counts once, whether it passes or
fails, and a matcher after `.resolves` or `.rejects` counts when the call starts.

```ts
test('should reject with the parse error', async () => {
    expect.assertions(1);

    try {
        await parse('{');
    } catch (error) {
        expect(error).toBeInstanceOf(SyntaxError);
    }
});
```

Without the declaration, this test would pass when `parse` resolved, since the `catch` block would never run.

## hasAssertions

Declares that the test must make **at least one** matcher call. Use it when the count depends on the data.

```ts
test('should give every row an id', () => {
    expect.hasAssertions();

    for (const row of loadRows()) {
        expect(row.id).toEqual(expect.any(Number));
    }
});
```

An empty `loadRows()` result now fails the test instead of passing it with zero checks.

## The failure

The check runs after the test body finishes and throws an `xJetAssertionError`:

```text
expect.assertions(2)

Expected 2 assertions to be called but received 1 assertion call.
```

::: info 🧩 Runner support
The count is kept by `@remotex-labs/xjet-expect`, and the test runner checks it. A runner calls `resetAssertions()`
before each test and `verifyAssertions()` after it. Both are exported from the package, together with
`getAssertionCount()` for reporters. See [xJet](https://remotex-labs.github.io/xJet/) for the runner.
:::

```ts
import { resetAssertions, verifyAssertions } from '@remotex-labs/xjet-expect';

resetAssertions();
await runTest();
verifyAssertions(); // throws xJetAssertionError when the declared count differs
```

## See also

- [Modifiers](/guide/modifiers) - `.resolves` and `.rejects`
- [Function & Error matchers](/matchers/functions) - `toThrow` for code that must throw
