# Mock & Spy Matchers

Mock matchers assert how a mock function was used - whether it was called, with which arguments, how many times,
and what it returned. Create a mock with `xJet.fn()` (provided globally by the runner).

| Matcher                    | Asserts on                         |
|----------------------------|------------------------------------|
| `toHaveBeenCalled`         | At least one call                  |
| `toHaveBeenCalledTimes`    | The exact number of calls          |
| `toHaveBeenCalledWith`     | Arguments on any call              |
| `toHaveBeenLastCalledWith` | Arguments on the most recent call  |
| `toHaveBeenNthCalledWith`  | Arguments on the n-th call         |
| `toHaveReturned`           | At least one non-throwing return   |
| `toHaveReturnedTimes`      | The number of non-throwing returns |
| `toHaveReturnedWith`       | A return value on any call         |
| `toHaveLastReturnedWith`   | The most recent return value       |
| `toHaveNthReturnedWith`    | The n-th return value              |

::: tip Supports asymmetric matchers
Every matcher here that takes arguments or return values accepts [asymmetric matchers](/guide/asymmetric), such as
`expect.any()` and `expect.objectContaining()`.
:::

## toHaveBeenCalled

Checks that the mock was called at least once.

```ts
const mockFn = xJet.fn();
mockFn();
expect(mockFn).toHaveBeenCalled();

const unused = xJet.fn();
expect(unused).not.toHaveBeenCalled();
```

## toHaveBeenCalledTimes

Checks that the mock was called exactly `expectedCount` times.

```ts
const mockFn = xJet.fn();
mockFn();
mockFn();
mockFn();

expect(mockFn).toHaveBeenCalledTimes(3);
expect(mockFn).not.toHaveBeenCalledTimes(2);
```

## toHaveBeenCalledWith

Checks that the mock was called with the given arguments on at least one call.

```ts
const mockFn = xJet.fn();

mockFn('hello', 123);
expect(mockFn).toHaveBeenCalledWith('hello', 123);

// Matched across multiple calls
mockFn('first call');
mockFn('second call');
expect(mockFn).toHaveBeenCalledWith('first call');
expect(mockFn).not.toHaveBeenCalledWith('never called');

// With asymmetric matchers
mockFn('hello world', { id: 123, data: [ 1, 2, 3 ] });
expect(mockFn).toHaveBeenCalledWith(
    expect.stringContaining('hello'),
    expect.objectContaining({ id: 123 })
);
```

## toHaveBeenLastCalledWith

Checks the arguments of the **most recent** call.

```ts
const mockFn = xJet.fn();

mockFn('first call');
mockFn('last call');

expect(mockFn).toHaveBeenLastCalledWith('last call');
expect(mockFn).not.toHaveBeenLastCalledWith('first call');
```

## toHaveBeenNthCalledWith

Checks the arguments of the `n`-th call. `n` is **1-based**, so `0` never matches a call.

```ts
const mockFn = xJet.fn();

mockFn('first');
mockFn('second');
mockFn('third');

expect(mockFn).toHaveBeenNthCalledWith(1, 'first');
expect(mockFn).toHaveBeenNthCalledWith(2, 'second');
expect(mockFn).not.toHaveBeenNthCalledWith(2, 'first');
```

## toHaveReturned

Checks that the mock returned normally (without throwing) at least once.

```ts
const success = xJet.fn(() => true);
success();
expect(success).toHaveReturned();

const fail = xJet.fn(() => { throw new Error('Failed'); });
try { fail(); } catch { /* ignore */ }
expect(fail).not.toHaveReturned();
```

## toHaveReturnedTimes

Checks that the mock returned normally exactly `expectedCount` times. Calls that throw are not counted.

```ts
const mixed = xJet.fn((x: number) => {
    if (x < 0) throw new Error('Negative');

    return x * 2;
});

mixed(1);
try { mixed(-1); } catch { /* ignore */ }
mixed(2);

expect(mixed).toHaveReturnedTimes(2); // only the successful returns
```

## toHaveReturnedWith

Passes when **any** call returned the expected value. A call that threw never matches.

```ts
const double = xJet.fn((n: number) => n * 2);

double(1);
double(2);

expect(double).toHaveReturnedWith(4);
expect(double).not.toHaveReturnedWith(6);
expect(double).toHaveReturnedWith(expect.any(Number));
```

## toHaveLastReturnedWith

Checks the result of the **most recent** call. When that call threw, the matcher fails even if an earlier call
returned the expected value.

```ts
const mockFn = xJet.fn()
    .mockReturnValueOnce('first')
    .mockReturnValue('default');

mockFn(); // 'first'
mockFn(); // 'default'

expect(mockFn).toHaveLastReturnedWith('default');
expect(mockFn).not.toHaveLastReturnedWith('first');
```

## toHaveNthReturnedWith

Checks the return value of the `n`-th call. `n` is **1-based** and counts every call, including the ones that
threw, so it always points at the same call as `toHaveBeenNthCalledWith`.

```ts
const mockFn = xJet.fn()
    .mockReturnValueOnce('first')
    .mockReturnValueOnce('second');

mockFn();
mockFn();

expect(mockFn).toHaveNthReturnedWith(1, 'first');
expect(mockFn).toHaveNthReturnedWith(2, 'second');

// With asymmetric matchers
const complex = xJet.fn().mockReturnValueOnce({ type: 'user', data: { id: 1 } });
complex();
expect(complex).toHaveNthReturnedWith(1, expect.objectContaining({ type: 'user' }));
```

::: warning ⚠️ Changed in v3.0.0
Before v3.0.0, `n` skipped the calls that threw and `toHaveLastReturnedWith` read the last successful return.
Both now follow the call order, as Jest does.
:::

## Common patterns

```ts
test('callback is invoked with the correct arguments', () => {
    const onChange = xJet.fn();

    const input = { value: '', setValue(v: string) { this.value = v; onChange(v); } };
    input.setValue('hello');

    expect(onChange).toHaveBeenCalledWith('hello');
});

test('operations run in the correct order', () => {
    const logger = xJet.fn();

    logger('Starting');
    logger('Processing');
    logger('Completed');

    expect(logger).toHaveBeenNthCalledWith(1, 'Starting');
    expect(logger).toHaveBeenNthCalledWith(3, 'Completed');
    expect(logger).toHaveBeenCalledTimes(3);
});
```

## See also

- [Asymmetric matchers](/guide/asymmetric) - flexible argument matching
- [Modifiers](/guide/modifiers) - `.resolves` / `.rejects` for async mocks
- [Functions & Errors](/matchers/functions)
