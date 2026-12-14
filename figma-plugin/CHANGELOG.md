# Changelog

## 0.2.0
- **Propose change:** lists every variable the designer changed against the published spec, with Figma's own digest per variable, and copies it as a token proposal.
- Opens the "Propose a token change from Figma" form. A bot turns the proposal into a pull request (`.github/workflows/token-proposal.yml`).
- Nothing in the Figma file changes when you propose.

## 0.1.0
- Audit a Figma file against `figma/design-system.json`.
- Preview and apply token sync from code (create and update only).
- Compact snapshot export used by `npm run parity`.
- Stamps the file with the code version it was synced to.
- First real audit found 5 gaps (Button destructive and loading, Combobox disabled, DataTable loading and compact). All fixed in Figma.
