# Asymmetric Matchers

Asymmetric matchers verify that a value meets a *condition* instead of equalling an exact value. They are
indispensable when only part of a value matters, or when data is dynamic - timestamps, generated ids, or
floating-point results.

They are accessed off `expect` and dropped in wherever a concrete value would go.

| Matcher                      | Matches                                        |
|------------------------------|------------------------------------------------|
| `expect.any(Ctor)`           | Any value produced by the constructor `Ctor`   |
| `expect.anything()`          | Any value except `null` and `undefined`        |
| `expect.closeTo(n, p?)`      | A number within precision `p` of `n`           |
| `expect.arrayOf(pattern)`    | An array whose every element matches `pattern` |
| `expect.arrayContaining(xs)` | An array containing all of `xs`, in any order  |
| `expect.objectContaining(o)` | An object with at least the properties of `o`  |
| `expect.stringContaining(s)` | A string containing the substring `s`          |
| `expect.stringMatching(re)`  | A string matching the `RegExp` `re`            |

## Basic usage

Drop an asymmetric matcher anywhere a value would normally go:

```ts
test('user data has expected structure', () => {
    const user = fetchUser(123);

    expect(user).toEqual({
        id: 123,
        name: expect.any(String),
        createdAt: expect.any(Date),
        status: 'active'
    });
});
```

## Where they can be used

They work in any matcher that compares values - equality, mock arguments, thrown errors, and array membership:

```ts
// Equality
expect({ name: 'Alice' }).toEqual({ name: expect.any(String) });

// Mock call arguments
expect(mockFunction).toHaveBeenCalledWith(expect.objectContaining({ id: 123 }));

// Thrown errors
expect(() => validateEmail('')).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }));

// Array membership
expect([ 'apple', 'banana' ]).toContainEqual(expect.stringMatching(/^a/));

// Partial object matching
expect(response).toMatchObject({ users: expect.arrayContaining([ { role: 'admin' } ]) });
```

::: tip
Each matcher page marks the matchers that accept asymmetric values with a **Supports asymmetric matchers** callout.
:::

## any

`expect.any(constructor)` - matches any value created by the given constructor, including custom classes.

```ts
test('value type checking', () => {
    expect({ name: 'Alice' }).toEqual({ name: expect.any(String) });
    expect(Math.round(2)).toEqual(expect.any(Number));

    class User {}
    expect(new User()).toEqual(expect.any(User));
});
```

## anything

`expect.anything()` - matches any value that is not `null` or `undefined`.

```ts
test('verifies value exists', () => {
    const response = { data: 'something', timestamp: 1700000000000 };

    expect(response).toEqual({
        data: expect.anything(),
        timestamp: expect.anything()
    });
});
```

## closeTo

`expect.closeTo(value, precision?)` - matches a number within a tolerance of the target, for use inside larger
structures. Use [`toBeCloseTo`](/matchers/numbers#tobecloseto) for a bare number.

```ts
test('approximate value inside an object', () => {
    const point = { x: 0.1 + 0.2, y: 1 };

    expect(point).toEqual({ x: expect.closeTo(0.3, 5), y: 1 });
});
```

## arrayOf

`expect.arrayOf(pattern)` - matches an array in which **every** element matches the pattern.

```ts
expect([ 'apple', 'banana', 'cherry' ]).toEqual(expect.arrayOf(expect.any(String)));
```

## arrayContaining

`expect.arrayContaining(items)` - matches an array that contains all the given items, in any order.

```ts
test('array includes required elements', () => {
    const fruits = [ 'apple', 'banana', 'orange', 'grape' ];
    expect(fruits).toEqual(expect.arrayContaining([ 'banana', 'apple' ]));
});
```

## objectContaining

`expect.objectContaining(object)` - matches an object that has at least the given properties with matching
values. Extra properties are ignored, and it nests.

```ts
test('object structure validation', () => {
    const user = {
        id: 1,
        name: 'John',
        preferences: { theme: 'dark', notifications: true }
    };

    expect(user).toEqual(expect.objectContaining({
        name: 'John',
        preferences: expect.objectContaining({ theme: 'dark' })
    }));
});
```

## stringContaining

`expect.stringContaining(substring)` - matches a string that contains the substring.

```ts
expect('Operation completed successfully').toEqual(expect.stringContaining('completed'));
```

## stringMatching

`expect.stringMatching(pattern)` - matches a string against a regular expression.

```ts
test('string format validation', () => {
    const user = { email: 'admin@company.org', role: 'ADMIN' };

    expect(user).toEqual({
        email: expect.stringMatching(/.+@company\.org$/),
        role: expect.stringMatching(/^[A-Z]+$/)
    });
});
```

## Negating with .not

`expect.not` negates every matcher above except `any` and `anything` - the value passes when it does **not**
match.

::: info Values that never match
As in Jest, `expect.not.closeTo` never matches a value that is not a number,
and `expect.not.objectContaining` never matches an array or a primitive.
They only negate the check for a value of the right kind.
:::

```ts
test('using negated matchers', () => {
    const data = { temperature: 25.2, status: 'warning', tags: [ 'important', 'urgent' ] };

    expect(data.temperature).toEqual(expect.not.closeTo(0, 1));
    expect(data.status).toEqual(expect.not.stringMatching(/^error/));
    expect(data.tags).toEqual(expect.not.arrayContaining([ 'low-priority' ]));
    expect(data).toEqual(expect.not.objectContaining({ status: 'ok' }));
});
```

## See also

- [Equality matchers](/matchers/equality)
- [Objects & Arrays](/matchers/objects)
- [Modifiers](/guide/modifiers)
