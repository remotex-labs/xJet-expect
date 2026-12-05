# Release Notes

::: warning 🗄️ Archived version
These are the notes for an archived version. See the [current release notes](/release) for the supported line.
:::

What shipped in the `v2.0.x` line of `@remotex-labs/xjet-expect`. For the lines before it see
[Earlier releases](#earlier-releases).

## v2.0.0

The `expect` export is renamed to `xExpect`, so it no longer clashes with the global `expect` of a test runner.

```ts
import { xExpect } from '@remotex-labs/xjet-expect';

xExpect(2 + 2).toBe(4);
```

- **Changed**: [`expect`](guide/#expect) is renamed to `xExpect` across the API and the docs.
- **Migration**: Replace `import { expect }` with `import { xExpect }`. A test that uses the global `expect` from
  xJet needs no change.

## Earlier releases

- [v1.0.x](/v1.0.x/release) - the initial release, with `expect`, the matchers, and the asymmetric matchers
  (archived docs).

## See also

- [Guide](guide/)
- [Asymmetric matchers](guide/asymmetric)
