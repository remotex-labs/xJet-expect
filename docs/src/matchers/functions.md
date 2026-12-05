# Function & Error Matchers

`toThrow` asserts that calling a function throws. Pass the function itself - not its result - so the matcher can
invoke it and catch the error.

## toThrow

Checks that a function throws when called, optionally matching the thrown error.

```ts
expect(fn).toThrow(expected?);
```

::: tip Supports asymmetric matchers
`expected` accepts [asymmetric matchers](/guide/asymmetric) such as `expect.objectContaining()`.
:::

`expected` is optional and selects how the thrown error is matched:

| `expected`  | Matches when                                     |
|-------------|--------------------------------------------------|
| *(omitted)* | The function throws anything                     |
| Constructor | The error is an instance of that class           |
| String      | The substring appears in the error message       |
| RegExp      | The pattern tests true against the error message |
| Object      | The thrown value has the same `message`          |

`toThrowError` is the same matcher under its Jest name, so specs ported from Jest keep working.

::: warning Pass a function, not a value
`toThrow` needs to call the code itself. Wrap the call in an arrow function - `expect(() => parse(x)).toThrow()`.
Writing `expect(parse(x))` throws *before* the matcher runs.
:::

### Any error

```ts
expect(() => { throw new Error('oops'); }).toThrow();
expect(() => 'ok').not.toThrow();
```

### By error type

```ts
expect(() => { throw new TypeError('invalid type'); }).toThrow(TypeError);
expect(() => { throw new Error('oops'); }).not.toThrow(SyntaxError);

class ValidationError extends Error {}
expect(() => { throw new ValidationError('invalid data'); }).toThrow(ValidationError);
```

### By message

```ts
expect(() => { throw new Error('invalid password'); }).toThrow('password');
expect(() => { throw new Error('File not found'); }).toThrow('not found');
```

### By pattern

```ts
expect(() => { throw new Error('Code: 404, Not Found'); }).toThrow(/Code: \d+/);
```

### By shape

```ts
// An object compares only its message, as in Jest
expect(() => {
    throw new TypeError('Invalid credentials');
}).toThrow(new Error('Invalid credentials'));

// Check other properties with an asymmetric matcher
expect(() => {
    throw { code: 'AUTH_FAILED', message: 'Invalid credentials' };
}).toThrow(expect.objectContaining({ code: 'AUTH_FAILED' }));

// Error matched partially with an asymmetric matcher
expect(() => {
    throw new Error('Permission denied');
}).toThrow(expect.objectContaining({
    name: 'Error',
    message: 'Permission denied',
    stack: expect.any(String)
}));
```

## With Promises

Combine `toThrow` with the [`.rejects`](/guide/modifiers#rejects) modifier to assert on a rejected Promise.

```ts
await expect(Promise.reject(new Error('Failed'))).rejects.toThrow('Failed');
await expect(Promise.reject(new TypeError('Type error'))).rejects.toThrow(TypeError);
```

## Common patterns

```ts
test('validateEmail throws for invalid emails', () => {
    expect(() => validateEmail('')).toThrow('Email cannot be empty');
    expect(() => validateEmail('invalid')).toThrow('Invalid email format');
    expect(() => validateEmail('user@example.com')).not.toThrow();
});

test('database operations throw specific errors', () => {
    class DatabaseError extends Error {
        constructor(message: string, public code: string) {
            super(message);
            this.name = 'DatabaseError';
        }
    }

    const connect = (): never => {
        throw new DatabaseError('Connection failed', 'DB_CONN_ERROR');
    };

    expect(connect).toThrow(DatabaseError);
    expect(connect).toThrow('Connection failed');
    expect(connect).toThrow(expect.objectContaining({ code: 'DB_CONN_ERROR' }));
});
```

## See also

- [Modifiers](/guide/modifiers) - `.rejects` for async throwing
- [Asymmetric matchers](/guide/asymmetric)
- [Mocks & Spies](/matchers/mocks)
