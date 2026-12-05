# Release Notes

What changed in the releases of `@remotex-labs/xjet-expect`. The current line is `v3.0.x`. For the lines before it
see [Earlier releases](#earlier-releases).

## v3.0.0

The export is `expect` again, with Jest-compatible matchers, assertion counts, a diff that stays fast on large
values, and fixes across the matchers and their failure messages.

::: warning ⚠️ Breaking changes
Several fixes change the result of an assertion that passed in v2, so this is a major release:

- [`toEqual`](matchers/equality#toequal) and every matcher built on it compare Maps, Sets, Errors, boxed
  primitives, binary data, and symbol keys by content, and never equate two different kinds of value. In v2, any two
  Maps or any two Sets compared as equal, and `{}` equalled `[]`.
- [`toThrow`](matchers/functions#tothrow) with an object compares only its `message`, as in Jest.
- [`toMatchObject`](matchers/objects#tomatchobject) compares an expected array in full, including its length.

- [`toHaveNthReturnedWith`](matchers/mocks#tohaventhreturnedwith) counts the calls that threw, so `n` can point at
  a different call than before.
- [`toHaveLastReturnedWith`](matchers/mocks#tohavelastreturnedwith) fails when the last call threw.
- [`toHaveBeenNthCalledWith(0, ...)`](matchers/mocks#tohavebeennthcalledwith) fails instead of checking the last
  call.
- [`toHaveProperty`](matchers/objects#tohaveproperty) compares a falsy or `undefined` expected value instead of
  ignoring it.
- `MatcherService.macherName` is renamed to `matcherName`.
- `diffLinesRaw` reports lines without the commas it used to add, and a very large diff collapses into one removed
  and one added block.

See **Migration** at the end of this section.
:::

```ts
import { expect } from '@remotex-labs/xjet-expect';

class Point {
    x = 1;
}

expect(new Point()).toStrictEqual({ x: 1 });  // fails - the prototypes differ
expect(double).toHaveReturnedWith(4);          // any call returned 4

test('should emit twice', () => {
    expect.assertions(2);                      // fails the test when a handler never fires
});
```

- **Added**: [`toStrictEqual`](matchers/equality#tostrictequal) - deep equality that also compares prototypes,
  `undefined` keys, and array holes. The comparison is exported as `strictEquals`.
- **Added**: [`toHaveReturnedWith`](matchers/mocks#tohavereturnedwith) - passes when any call returned the expected
  value.
- **Added**: [`toThrowError`](matchers/functions#tothrow) - the Jest name for `toThrow`.
- **Added**: [`expect.assertions(n)` and `expect.hasAssertions()`](guide/assertion-count) - fail a test whose
  matchers never ran. The package exports `resetAssertions`, `verifyAssertions`, `getAssertionCount`, and
  `xJetAssertionError` for the runner that checks them.
- **Changed**: The main export is `expect`, the same name as the global of the runner. `xExpect` stays as a
  deprecated alias of the same function until 4.0.0.
- **Changed**: The diff keeps its memory bounded. Two unrelated 10,000-character strings took 2.7 GB and 846 ms to
  compare, and now take about 33 MB and 22 ms. When two values differ in more than about 2,000 places, the changed
  middle shows as one removed block and one added block.
- **Changed**: A custom pattern extends `AbstractPattern` and implements `test()`, which `matches()` inverts for
  `expect.not`. A subclass that overrides `matches()` keeps working.
- **Changed**: The package has no runtime dependencies. The few `@remotex-labs/xansi` colors it uses are bundled
  into the build, about 4 KB, so installing it no longer pulls in xAnsi and `@remotex-labs/xobservable`.
- **Fixed**: `require('@remotex-labs/xjet-expect')` works again. The CommonJS build is `dist/cjs/index.cjs`, which
  Node loads as CommonJS even though the package is an ES module.
- **Changed**: `MatcherService.macherName` is renamed to `matcherName`.
- **Fixed**: [`toEqual`](matchers/equality#toequal) passed for any two Maps, any two Sets, any two Errors, any two
  boxed numbers, and any two `ArrayBuffer`s, and it equated `{}` with `[]` or a `Date`. They now compare by content
  and kind, as in Jest.
- **Fixed**: An invalid `Date`, a sparse array, or two circular values in a failing assertion crashed with a
  `RangeError` or `TypeError` instead of reporting the failure.
- **Fixed**: The diff of two Sets or Maps printed `Object {}`, and a typed array printed as an object with numbered
  keys. They now print their content.
- **Fixed**: [`toHaveProperty`](matchers/objects#tohaveproperty) treated `''`, `0`, and `false` as a missing path and
  ignored inherited properties such as `length` on a typed array.
- **Fixed**: `toHaveLength` crashed on `null` and rejected typed arrays.
- **Fixed**: `toBeCloseTo` and `expect.closeTo` failed for two equal infinities.
- **Changed**: [`toEqual`](matchers/equality#toequal) ignores properties that hold `undefined`, as in Jest.
  `toStrictEqual` still checks them.
- **Changed**: [`toContain` and `toContainEqual`](matchers/objects#tocontain) search any iterable, such as a `Set`, a
  typed array, or a `Buffer`.
- **Changed**: `expect.closeTo` and `expect.objectContaining` never match a value of the wrong kind, even under
  `not`, and the string patterns accept a `String` object, as in Jest.
- **Fixed**: [`expect.not.objectContaining`](guide/asymmetric#negating-with-not) matched like `objectContaining`
  since v1.0.0. It now inverts the match.
- **Fixed**: [`toHaveNthReturnedWith`](matchers/mocks#tohaventhreturnedwith) skipped the calls that threw, so `n`
  could point at a later call. `n` now counts every call, and a call that threw fails the matcher.
- **Fixed**: [`toHaveLastReturnedWith`](matchers/mocks#tohavelastreturnedwith) read the last successful return. It
  now reads the last call and fails when that call threw.
- **Fixed**: [`toHaveBeenNthCalledWith`](matchers/mocks#tohavebeennthcalledwith) with `0` checked the last call. It
  now fails.
- **Fixed**: [`toHaveProperty`](matchers/objects#tohaveproperty) ignored a falsy expected value such as `0` and
  could not check an explicit `undefined`. Passing a value now always compares it.
- **Fixed**: `toThrow` and [`expect.stringMatching`](guide/asymmetric#stringmatching) gave alternating results for a
  RegExp with the `g` flag. Every call now starts from the beginning of the string.
- **Fixed**: [`expect.any`](guide/asymmetric#any) recognized the built-in types by name, so a user class called
  `String` or `toString` was matched as something else. It now compares the constructor itself.
- **Fixed**: A string diff left out the lines that only the expected value had.
- **Fixed**: An array diff padded the shorter array with `undefined`, and an object diff added commas that neither
  value had, such as `Map {,`.
- **Fixed**: `serialize` printed an object that appears twice without a cycle as `[Circular]` the second time.
- **Fixed**: `serialize` no longer refers to the Node.js `Buffer` global where it does not exist.
- **Fixed**: The `toContain` failure message printed the type of the received value instead of the value, and the
  `toMatch` message under `.not` printed the received string as the expected one.
- **Fixed**: A call argument that contained a comma lost it in the mock matcher messages.
- **Fixed**: An asymmetric matcher compared against `null` now decides the match, so
  `expect.not.stringContaining('x')` matches `null`.
- **Fixed**: The return types of `.not`, `.resolves`, and `.rejects` now remove `resolves` from the chain, and the
  modifier error messages name `resolves` instead of `resolved`.
- **Fixed**: The type declarations are emitted to `dist/index.d.ts` again, where `package.json` points.
- **Migration**: Replace `import { xExpect }` with `import { expect }`. A test that relied on
  `toHaveNthReturnedWith` skipping a call that threw must pass the index of the call that returned. Code that reads
  `macherName` must read `matcherName`.

## Earlier releases

- [v2.1.x](/v2.1.x/release) - `serializesError`, the constructor types, and the `toThrow` fixes (archived docs).
- [v2.0.x](/v2.0.x/release) - the `expect` to `xExpect` rename (archived docs).
- [v1.0.x](/v1.0.x/release) - the initial release, with `expect`, the matchers, and the asymmetric matchers
  (archived docs).

## See also

- [Getting Started](guide/)
- [Equality matchers](matchers/equality)
- [Mock & Spy matchers](matchers/mocks)
