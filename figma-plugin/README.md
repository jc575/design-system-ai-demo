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
Code to Figma: automatic, but you press the button (Apply sync).

Figma to code: a proposal, never a direct write. Code stays the source of truth.
1. Change a variable in the Library: point a semantic variable at another primitive, or change a primitive's value.
2. Press **Propose change**, copy the result, and paste it into the "Propose a token change from Figma" issue form. No git needed.
3. A bot (`.github/workflows/token-proposal.yml`) runs `npm run apply:proposal`, pushes a branch and opens a pull request.
4. The checks decide: token lint (semantic tokens must point at a primitive), contrast in both themes, and parity. Parity recomputes each changed variable's digest from the new code and compares it with the digest Figma reported, so a wrong translation is blocked too.
5. After merge, press **Sync from code** once so the Figma file carries the new version stamp.

Rehearse it without Figma: `npm run propose:sim -- "color/bg/action/hover:Light=blue/900" --note "why"`, then `npm run apply:proposal -- proposal.json`.

## Versions
Plugin version is in `package.json`. History is in `CHANGELOG.md`.
