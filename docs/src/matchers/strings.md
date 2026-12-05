# String Matchers

String matchers assert on string content and length. `toHaveLength` also works on arrays, typed arrays, and any
value with a numeric `length`.

| Matcher        | Passes when                                  |
|----------------|----------------------------------------------|
| `toHaveLength` | The value's `length` equals the expected one |
| `toMatch`      | Contains a substring or matches a `RegExp`   |

## toHaveLength

Checks that a value has the expected `length`.

```ts
expect(value).toHaveLength(length);
```

- `length` - the expected length, as a `number` or `bigint`.

```ts
// Strings
expect('hello').toHaveLength(5);
expect('').toHaveLength(0);
expect('hi').not.toHaveLength(3);

// Arrays
expect([ 'a', 'b', 'c' ]).toHaveLength(3);
expect(new Array(10)).toHaveLength(10);

// Any value with a numeric length
expect({ length: 5 }).toHaveLength(5);
```

## toMatch

Checks that a string contains a substring or matches a regular expression.

```ts
expect(value).toMatch(expected);
```

- `expected` - a substring or a `RegExp` to match against.

### With a substring

```ts
expect('hello world').toMatch('world');
expect('hello world').not.toMatch('universe');

// Case-sensitive
expect('Hello World').not.toMatch('hello');
```

### With a regular expression

```ts
expect('hello world').toMatch(/world/);
expect('Hello World').toMatch(/hello/i);
expect('abc123').toMatch(/^[a-z]+\d+$/);
expect('user@example.com').toMatch(/^[\w.-]+@[\w.-]+\.\w+$/);
expect('hello world').not.toMatch(/^goodbye/);
```

::: tip Substrings vs whole-string matches
`toMatch` succeeds on a *partial* match. Anchor the pattern with `^` and `$` when the whole string must conform -
for example when validating a format rather than detecting a fragment.
:::

## Common patterns

```ts
test('username has a valid length', () => {
    const username = 'johndoe';

    expect(username).toHaveLength(7);
    expect(username.length).toBeGreaterThanOrEqual(3);
    expect(username.length).toBeLessThanOrEqual(20);
});

test('validates email format', () => {
    expect('user@example.com').toMatch(/^[\w.-]+@[\w.-]+\.\w+$/);
});
```

## See also

- [Numbers](/matchers/numbers) - comparing `string.length`
- [Asymmetric matchers](/guide/asymmetric) - `expect.stringMatching()` and `expect.stringContaining()`
- [Objects & Arrays](/matchers/objects) - `toContain` for substrings and array membership
