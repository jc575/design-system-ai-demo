# Design system parity plugin

Checks a Figma file against the design system code, and brings tokens in from the code.

## The idea in four lines
1. Code is the source of truth. `npm run spec` writes `figma/design-system.json` from the code.
2. This plugin reads Figma and compares it with that file.
3. Anything that disagrees is listed with a plain sentence. Nothing is changed unless you press Apply sync.
4. Apply sync only creates and updates variables. It never deletes.

## Use it
1. `npm run build:plugin`
2. In Figma: Plugins, Development, Import plugin from manifest, pick `figma-plugin/manifest.json`.
3. Buttons: **Audit** (compare), **Preview sync** (list what would change), **Apply sync** (do it, stamps the file with the code version, writes a line to the Changelog page), **Export snapshot** (downloads `snapshot.json`; save it as `figma/snapshot.json`).

## The gate
`npm run parity` compares `figma/snapshot.json` with the spec. It fails when the code changed and Figma was not re-synced, or when any token, style or component property differs. It runs in `npm run check`, so CI blocks the merge.

## Rules it enforces
- Variables: type, scopes, code syntax, alias target and value per mode (checked with a per-variable fingerprint).
- Components: every code prop must exist in Figma with the same options, or be covered by a Figma state, or be a written down difference in `figma/components.map.json`.
- Figma-only properties warn unless listed.

## Direction of change
Code to Figma: automatic, but you press the button. Figma to code: never automatic. Run `npm run parity` and read the findings, then change the code in a pull request.

## Versions
Plugin version is in `package.json`. History is in `CHANGELOG.md`.
