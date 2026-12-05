# xJet Matcher Utilities

[![Documentation](https://img.shields.io/badge/Documentation-orange?logo=typescript&logoColor=f5f5f5)](https://remotex-labs.github.io/xJet-expect/)
[![npm version](https://img.shields.io/npm/v/@remotex-labs/xjet-expect.svg)](https://www.npmjs.com/package/@remotex-labs/xjet-expect)
[![downloads](https://img.shields.io/npm/dm/@remotex-labs/xjet-expect?label=npm%20downloads)](https://www.npmjs.com/package/@remotex-labs/xjet-expect)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)
[![Test CI](https://github.com/remotex-labs/xJet-expect/actions/workflows/ci.yml/badge.svg)](https://github.com/remotex-labs/xJet-expect/actions/workflows/ci.yml)
[![Discord](https://img.shields.io/discord/1364348850696884234?logo=Discord&label=Discord)](https://discord.gg/psV9grS9th)
[![Ask DeepWiki](https://img.shields.io/badge/Ask-DeepWiki-blue)](https://deepwiki.com/remotex-labs/xJet-expect)

A TypeScript-based matcher library for testing mocks and verifying function calls, thrown errors, and returned values.  
Inspired by Jest-style assertions with xJet support for extended mock / spy in esm.

## Installation

```bash
npm install --save-dev @remotex-labs/xjet-expect
# or
pnpm add -D @remotex-labs/xjet-expect
# or
yarn add --dev @remotex-labs/xjet-expect
```

xJet-Expect requires Node.js 22 or later.

## Key Features

- **TypeScript First**: Full TypeScript support with comprehensive type definitions
- **ESM and CommonJS**: Works with `import` and `require`, with no runtime dependencies
- **Detailed Error Messages**: Helpful, colorized error output for failed assertions
- **Asymmetric Matchers**: Flexible partial matching for complex objects
- **Mock Tracking**: Comprehensive mock function call tracking and assertions
- **Assertion Count**: `expect.assertions(n)` and `expect.hasAssertions()` fail a test whose matchers never ran
- **Promise Testing**: First-class support for async/await and Promise testing

## Quick Start

Inside the [xJet](https://remotex-labs.github.io/xJet/) runner, `expect`, `test`, and the `xJet` mock namespace are
globals, so a spec file needs no imports. Outside the runner, import `expect` from the package:

```ts
import { expect } from '@remotex-labs/xjet-expect';
```

```ts
test('basic assertions', () => {
  // Equality
  expect(2 + 2).toBe(4);
  expect({ name: 'test' }).toEqual({ name: 'test' });
  
  // Truthiness
  expect(true).toBeTruthy();
  expect(null).toBeFalsy();
  
  // Numbers
  expect(10).toBeGreaterThan(5);
  expect(5).toBeLessThanOrEqual(5);
  
  // Strings
  expect('hello world').toContain('world');
  expect('test string').toMatch(/test/);
  
  // Objects
  expect({ user: { name: 'John' } }).toHaveProperty('user.name');
});
```

## Mock Functions

```ts
test('mock function calls', () => {
  const mockFn = xJet.fn();
  
  mockFn('first call');
  mockFn('second call');
  
  // Verify calls
  expect(mockFn).toHaveBeenCalled();
  expect(mockFn).toHaveBeenCalledTimes(2);
  expect(mockFn).toHaveBeenCalledWith('first call');
  expect(mockFn).toHaveBeenLastCalledWith('second call');
  expect(mockFn).toHaveBeenNthCalledWith(1, 'first call');
});

test('mock return values', () => {
  const mockFn = xJet.fn()
    .mockReturnValueOnce('first')
    .mockReturnValueOnce('second');
  
  expect(mockFn()).toBe('first');
  expect(mockFn()).toBe('second');
  
  expect(mockFn).toHaveReturned();
  expect(mockFn).toHaveReturnedTimes(2);
  expect(mockFn).toHaveLastReturnedWith('second');
  expect(mockFn).toHaveNthReturnedWith(1, 'first');
});
```

## Async Testing

```ts
test('async functions', async () => {
  // Promise resolution
  await expect(Promise.resolve('success')).resolves.toBe('success');
  await expect(Promise.resolve({ id: 123 })).resolves.toHaveProperty('id');
  
  // Promise rejection
  await expect(Promise.reject(new Error('failed'))).rejects.toThrow('failed');
  
  // Async functions
  const fetchData = async () => ({ id: 123, name: 'test' });
  await expect(fetchData()).resolves.toEqual(
    expect.objectContaining({ id: expect.any(Number) })
  );
});
```

## Asymmetric Matchers

```ts
test('flexible assertions with asymmetric matchers', () => {
  const user = {
    id: 123,
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date(),
    roles: ['user', 'admin']
  };
  
  expect(user).toEqual(expect.objectContaining({
    id: expect.any(Number),
    name: expect.stringContaining('John'),
    email: expect.stringMatching(/^.+@example\.com$/),
    createdAt: expect.any(Date),
    roles: expect.arrayContaining(['admin'])
  }));
});
```

## Assertion Count

```ts
test('should call the handler for every item', () => {
  expect.assertions(2);

  [ 1, 2 ].forEach(item => expect(item).toBeGreaterThan(0));
});
```

## Documentation

For complete API documentation, examples, and guides, visit: [xJet-expect Documentation](https://remotex-labs.github.io/xJet-expect/)

## Contributing

Contributions are welcome!\
Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## Links

[Documentation](https://remotex-labs.github.io/xJet-expect/),
[GitHub Repository](https://github.com/remotex-labs/xJet-expect),
[Issue Tracker](https://github.com/remotex-labs/xJet-expect/issues),
[npm Package](https://www.npmjs.com/package/@remotex-labs/xjet-expect)

## License

This project is licensed under the Mozilla Public License 2.0 - see the [LICENSE](LICENSE) file for details.
