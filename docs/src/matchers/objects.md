# Object & Array Matchers

These matchers inspect the properties, type, and structure of objects and arrays.

| Matcher          | Passes when                                           |
|------------------|-------------------------------------------------------|
| `toHaveProperty` | The object has a value at the given path              |
| `toBeInstanceOf` | The value is an instance of the constructor           |
| `toContain`      | An array includes an element, or a string a substring |
| `toContainEqual` | An array includes a deeply-equal element              |
| `toMatchObject`  | The object matches a subset of expected properties    |

## toHaveProperty

Checks that an object has a property at the given path, and optionally that the value there matches.

```ts
expect(object).toHaveProperty(path, value?);
```

::: tip Supports asymmetric matchers
The optional `value` accepts [asymmetric matchers](/guide/asymmetric).
:::

- `path` - a dot-notation string, or an array of keys, describing the property path. An inherited property counts,
  so `''` has a `length` and a typed array has one too.
- `value` *(optional)* - the expected value at that path. Passing it at all turns the check on, so a falsy value
  such as `0`, `''`, or `false`, and an explicit `undefined`, are compared too.

```ts
// Basic checks
expect({ name: 'John' }).toHaveProperty('name');
expect({ user: { id: 123 } }).toHaveProperty('user.id');

// Indexing into arrays
expect({ users: [ 'John', 'Jane' ] }).toHaveProperty('users.0', 'John');
expect({ data: [ { id: 1 } ] }).toHaveProperty([ 'data', 0, 'id' ], 1);

// With expected values
expect({ settings: { theme: 'dark' } }).toHaveProperty('settings.theme', 'dark');
expect({ retries: 0 }).toHaveProperty('retries', 0);
expect({ token: undefined }).toHaveProperty('token', undefined);

// Negated
expect({ name: 'John' }).not.toHaveProperty('age');
```

::: info Dot notation vs array path
Dot notation and an array of keys are equivalent. Use the array form when a key itself contains a dot.

```ts
expect(obj).toHaveProperty('user.profile.name');
expect(obj).toHaveProperty([ 'user', 'profile', 'name' ]);
expect({ 'user.name': 'John' }).toHaveProperty([ 'user.name' ]);
```

:::

## toBeInstanceOf

Checks that a value is an instance of a class or constructor, honoring the prototype chain.

```ts
expect(value).toBeInstanceOf(constructor);
```

```ts
// Built-in classes
expect(new Date()).toBeInstanceOf(Date);
expect([ 1, 2, 3 ]).toBeInstanceOf(Array);
expect(new Map()).toBeInstanceOf(Map);
expect(/abc/).toBeInstanceOf(RegExp);

// Custom classes and inheritance
class User {}
class Admin extends User {}

expect(new Admin()).toBeInstanceOf(User);  // walks the prototype chain
expect(new Admin()).toBeInstanceOf(Admin);
expect({}).not.toBeInstanceOf(Array);
```

## toContain

Checks that an array or any other iterable, such as a `Set` or a typed array, includes an element, or that a string
includes a substring.

```ts
expect(arrayOrString).toContain(value);
```

::: warning Reference equality for objects
With arrays of objects, `toContain` matches by **reference**, not structure. Use
[`toContainEqual`](#tocontainequal) for deep equality.

```ts
expect([ { a: 1 } ]).toContain({ a: 1 });      // fails - different reference
expect([ { a: 1 } ]).toContainEqual({ a: 1 }); // passes
```

:::

```ts
// Arrays of primitives
expect([ 1, 2, 3 ]).toContain(2);
expect([ 'apple', 'banana' ]).toContain('banana');

// Same reference matches
const obj = { id: 1 };
expect([ obj, { id: 2 } ]).toContain(obj);

// Strings (substring)
expect('hello world').toContain('world');
expect('Hello World').not.toContain('hello'); // case-sensitive
```

## toContainEqual

Checks that an array or any other iterable, such as a `Set`, contains an element that is *deeply equal* to the
expected value.

```ts
expect(array).toContainEqual(value);
```

::: tip Supports asymmetric matchers
`value` accepts [asymmetric matchers](/guide/asymmetric).
:::

```ts
// Deep equality
expect([ { a: 1 }, { b: 2 } ]).toContainEqual({ a: 1 });
expect([ [ 1, 2 ], [ 3, 4 ] ]).toContainEqual([ 1, 2 ]);

// With asymmetric matchers
expect([
    { id: 1, name: 'John' },
    { id: 2, name: 'Jane' }
]).toContainEqual(expect.objectContaining({ name: 'John' }));
```

## toMatchObject

Checks that an object matches a subset of expected properties, recursively. Extra properties on the received
object are ignored. An array in `expected` must match the received array in full, including its length.

```ts
expect(object).toMatchObject(expected);
```

::: tip Supports asymmetric matchers
`expected` and its nested values accept [asymmetric matchers](/guide/asymmetric).
:::

```ts
// Partial match
expect({ name: 'John', age: 30 }).toMatchObject({ name: 'John' });

// Nested objects
expect({
    user: { name: 'John', profile: { role: 'admin', active: true } }
}).toMatchObject({
    user: { name: 'John', profile: { role: 'admin' } }
});

// With asymmetric matchers
expect({
    id: 123,
    user: { name: 'John', created: new Date('2023-01-01') }
}).toMatchObject({
    user: { name: expect.stringContaining('Jo'), created: expect.any(Date) }
});
```

::: info toMatchObject vs toEqual
`toMatchObject` ignores properties the expected object doesn't mention, so it's right for asserting a *subset*.
Use [`toEqual`](/matchers/equality#toequal) when every property must match exactly.

```ts
expect({ name: 'John', extra: true }).toMatchObject({ name: 'John' }); // passes
expect({ name: 'John' }).not.toMatchObject({ name: 'John', age: 30 }); // missing age
```

:::

## Common patterns

```ts
test('API returns the correct user data', async () => {
    const response = await fetchUser(123);

    expect(response).toMatchObject({
        id: 123,
        name: expect.any(String),
        email: expect.stringMatching(/^.+@.+\..+$/),
        created: expect.any(Date)
    });
});

test('config has the required properties', () => {
    const config = loadConfig();

    expect(config).toHaveProperty('api.url');
    expect(config).toHaveProperty('api.timeout', 5000);
    expect(config).toHaveProperty('debug', false);
});
```

## See also

- [Equality matchers](/matchers/equality)
- [Asymmetric matchers](/guide/asymmetric)
- [Strings](/matchers/strings) - `toContain` for substrings
