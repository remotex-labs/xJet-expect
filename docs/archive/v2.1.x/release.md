# Release Notes

::: warning 🗄️ Archived version
These are the notes for an archived version. See the [current release notes](/release) for the supported line,
which adds `toStrictEqual`, `toHaveReturnedWith`, and assertion counts.
:::

What shipped in the `v2.1.x` line of `@remotex-labs/xjet-expect`. For the lines before it see
[Earlier releases](#earlier-releases).

## v2.1.5

- **Changed**: The published bundles are minified again.
- **Changed**: The repository moved to pnpm, and its workflows, templates, and lint rules were cleaned up. The API
  is unchanged.

## v2.1.4

- **Fixed**: [`toThrow`](matchers/functions#tothrow) after `.resolves` reports that nothing was thrown instead of
  failing the type check on the resolved value.
- **Fixed**: [`xExpect.any`](guide/asymmetric#any) labels an anonymous class as `Any<Anonymous>` instead of `Any<>`.
- **Fixed**: Source maps point at the right source paths through `sourceRoot`.
- **Changed**: Unused utility types are removed from the function interfaces.

## v2.1.3

- **Changed**: The build stops renaming identifiers, so stack traces show `toEqual` rather than a mangled name.

## v2.1.2

- **Fixed**: `ConstructorLikeType` is a concrete constructor type again, as it was before v2.1.1.

## v2.1.1

- **Fixed**: `ConstructorType` accepts any class or built-in constructor, such as `Map`.
- **Changed**: The test suite runs on [xJet](https://remotex-labs.github.io/xJet/) instead of Jest.
- **Changed**: The docs moved to `@viteplus/versions`.

## v2.1.0

- **Added**: `serializesError` turns an error into a plain object that keeps its `name`, `message`, `stack`, and
  own properties. Every xJet error uses it in `toJSON`.

## Earlier releases

- [v2.0.x](/v2.0.x/release) - the `expect` to `xExpect` rename (archived docs).
- [v1.0.x](/v1.0.x/release) - the initial release, with `expect`, the matchers, and the asymmetric matchers
  (archived docs).

## See also

- [Getting Started](guide/)
- [Asymmetric matchers](guide/asymmetric)
