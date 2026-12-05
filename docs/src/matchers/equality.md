# Equality Matchers

Equality matchers compare values - from strict identity, through deep structural equality, to the common
presence and truthiness checks.

| Matcher         | Passes when                   |
|-----------------|-------------------------------|
| `toBe`          | Strict identity (`Object.is`) |
| `toEqual`       | Deep structural equality      |
| `toStrictEqual` | Deep equality with same types |
| `toBeNull`      | Value is exactly `null`       |
| `toBeUndefined` | Value is exactly `undefined`  |
| `toBeDefined`   | Value is not `undefined`      |
| `toBeNaN`       | Value is `NaN`                |
| `toBeTruthy`    | Value is truthy               |
| `toBeFalsy`     | Value is falsy                |

## toBe

Checks strict equality with `Object.is()` - right for primitives and reference identity.

```ts
expect(value).toBe(expected);
```

::: tip Supports asymmetric matchers
Accepts [asymmetric matchers](/guide/asymmetric), but only at the **root level** - `toBe` does not recurse into
nested values.
:::

```ts
// Primitives
expect(2 + 2).toBe(4);
expect('hello').toBe('hello');
expect(true).toBe(true);

// Same object reference
const obj = { a: 1 };
expect(obj).toBe(obj);

// Asymmetric matchers at the root
expect(42).toBe(expect.any(Number));
```

::: warning References, not structure
`toBe` compares identity. Two objects or arrays with identical contents are still different instances and will
fail - use `toEqual` for value equality.

```ts
expect({ a: 1 }).toBe({ a: 1 });       // fails
expect([ 1, 2, 3 ]).toBe([ 1, 2, 3 ]); // fails
```

:::

## toEqual

Performs a deep, recursive equality check across object properties and array elements.

```ts
expect(value).toEqual(expected);
```

The comparison follows the `toEqual` rules of Jest:

- Both values must be of the same kind, so a plain object never equals an array, a `Date`, or a `Map`.
- A `Map` compares its entries and a `Set` its members, in any order.
- An `Error` compares by `message`, a boxed primitive by its value, and an `ArrayBuffer` byte by byte.
- A property holding `undefined` equals a missing property, and symbol keys count like string keys.
- The prototype is ignored, so a class instance equals a plain object with the same properties.
- Circular structures compare without recursing forever.

```ts
expect(new Map([[ 'k', 1 ]])).toEqual(new Map([[ 'k', 1 ]]));   // passes
expect(new Map([[ 'k', 1 ]])).not.toEqual(new Map([[ 'k', 2 ]]));
expect({ a: 1, b: undefined }).toEqual({ a: 1 });             // passes
expect({}).not.toEqual([]);
```

::: tip Supports asymmetric matchers
Accepts [asymmetric matchers](/guide/asymmetric) at **any** level of nesting.
:::

```ts
// Same properties
expect({ name: 'Alice', age: 30 }).toEqual({ name: 'Alice', age: 30 });

// Nested objects
expect({ user: { name: 'Bob', permissions: [ 'read', 'write' ] } })
    .toEqual({ user: { name: 'Bob', permissions: [ 'read', 'write' ] } });

// Nested asymmetric matchers
expect({
    user: { id: 123, posts: [ { title: 'Hello' }, { title: 'World' } ] }
}).toEqual({
    user: {
        id: expect.any(Number),
        posts: expect.arrayContaining([ expect.objectContaining({ title: 'Hello' }) ])
    }
});
```

## toStrictEqual

Applies the rules of `toEqual` and also checks the types: every nested object must share the prototype of its
counterpart, both sides must hold the same properties even when one holds `undefined`, and arrays must have holes at
the same indexes.

```ts
expect(value).toStrictEqual(expected);
```

```ts
class Point {
    constructor(public x: number) {}
}

expect(new Point(1)).toEqual({ x: 1 });             // passes
expect(new Point(1)).toStrictEqual({ x: 1 });       // fails - the prototypes differ
expect(new Point(1)).toStrictEqual(new Point(1));   // passes

expect([ , 1 ]).toStrictEqual([ undefined, 1 ]);    // fails - a hole is not undefined
```

When `toStrictEqual` fails but `toEqual` would pass, the failure message says that only the types or the array
holes differ.

::: tip 🎯 When to reach for it
Use `toStrictEqual` when the type of a value is part of the contract, such as the class that a parser returns.
Use `toEqual` when only the data matters.
:::

## toBeNull

Checks that the value is exactly `null`.

```ts
expect(null).toBeNull();
expect(undefined).not.toBeNull();
expect(0).not.toBeNull();
```

## toBeUndefined

Checks that the value is exactly `undefined`.

```ts
expect(undefined).toBeUndefined();
expect(void 0).toBeUndefined();
expect(null).not.toBeUndefined();
```

## toBeDefined

Checks that the value is not `undefined` - the inverse of `toBeUndefined`.

```ts
expect(null).toBeDefined();
expect(0).toBeDefined();
expect(false).toBeDefined();
expect(undefined).not.toBeDefined();
```

## toBeNaN

Checks that the value is `NaN`.

```ts
expect(NaN).toBeNaN();
expect(0 / 0).toBeNaN();
expect(parseInt('not a number')).toBeNaN();
expect(42).not.toBeNaN();
```

## toBeTruthy

Checks that the value is truthy in a boolean context.

```ts
expect(true).toBeTruthy();
expect(1).toBeTruthy();
expect('hello').toBeTruthy();
expect({}).toBeTruthy();
expect([]).toBeTruthy();

expect(0).not.toBeTruthy();
expect('').not.toBeTruthy();
expect(null).not.toBeTruthy();
```

## toBeFalsy

Checks that the value is falsy in a boolean context.

```ts
expect(false).toBeFalsy();
expect(0).toBeFalsy();
expect('').toBeFalsy();
expect(null).toBeFalsy();
expect(undefined).toBeFalsy();
expect(NaN).toBeFalsy();

expect(1).not.toBeFalsy();
expect('hello').not.toBeFalsy();
expect({}).not.toBeFalsy();
```

::: info toBe vs toEqual vs toStrictEqual
Use `toBe` for primitives and reference identity, `toEqual` when you care about value equivalence, and
`toStrictEqual` when the types must match as well. The quickest way to a confusing failure is calling `toBe` on two
structurally-equal objects.
:::

## See also

- [Objects & Arrays](/matchers/objects) - partial matching with `toMatchObject`
- [Asymmetric matchers](/guide/asymmetric)
- [Numbers](/matchers/numbers)
