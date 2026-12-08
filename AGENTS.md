# Design system rules (read this before writing any component)

This file is the front door of the context layer. The assistant reads it first, so generated code follows the system's decisions instead of guessing. A human reviews every change before it merges.

The rules below are the short version. Each one has a longer story and an evidence trail, and `docs/ai/source-map.md` says where to find it. Treat this file as a map, and open the linked source before you answer anything that is not trivial.

These rules come from a contribution model used on a real enterprise design system. Nothing here is confidential. It is a small prototype built to show the method, not a production system.

## 1. Component API rules (these mirror Figma component properties exactly)

- Two options means a **boolean** prop. Example: `destructive`, `loading`, `error`, `showIcon`.
- More than two options means a **variant** prop with a named union. Example: `emphasis`, `size`, `severity`.
- Every piece of visible text is a **prop**, never hard coded inside the component.
- Anything decorative that a team may want to swap (icons, adornments) is a **slot** (`iconStart`, `iconEnd`). Never create one variant per icon.
- Prop names in code must match the property names in Figma. If one changes, the other changes in the same pull request.
- Prefer fewer props. Solve about 99 percent of use cases and leave edge cases to composition.

## 2. Token rules (three layers, one direction)

1. **Primitives** (`--ref-*`): raw values. Numbers describe position on a scale (`--ref-blue-700`, `--ref-space-4`). Never used by components. Colour primitives are generated (`npm run generate:ramps`), never hand edited.
2. **Semantic** (`--color-*`, `--space-*`, `--radius-*`, `--type-*`, `--elevation-*`, `--icon-size-*`, `--border-width-*`, `--focus-ring-*`, `--motion-*`): meaning, in WORDS, never numbers. This is the only layer that changes per theme.
3. **Component** (`--button-*`, `--field-*`, `--badge-*`, `--icon-*`): each component names its own decisions and points them at semantic tokens. Component-specific measurements (a min height) may live here. Colours may not.

Change flows one way: primitive to semantic to component. No hex values, no `--ref-*`, no loose pixel or rem values in component rules.

### Naming grammar (the lint enforces it)

`--color-<property>-<role>[-<emphasis>][-<state>]`

- property: `bg` | `text` | `border` | `icon` (property FIRST)
- role: what it is for (`page`, `raised`, `action`, `danger`, `primary`, `severity-critical` ...)
- emphasis: `subtle` (omit for the strong default)
- state: `hover` | `active`

Other families: `--space-<xs..3xl>`, `--radius-<control|surface|pill>`, `--type-<role>-<size>`, `--elevation-<flat|resting|raised|overlay|modal>`.

### Using the foundations

- Type: `font: var(--type-body-md);`. Pick a ROLE, never a raw size.
- Icons: use the `Icon` component. Beside a label use `tone="inherit"`. Decorative icons have no `label`. Icons that stand alone need a `label`.
- Spacing: semantic words only (`--space-md`). A size with no word needs a proposal.
- Elevation: use the level that matches the job. Never rely on a shadow alone to mark a boundary.
- Surfaces: `page`, `inset` (set into the page, like a code block), `raised`, `overlay`.
- Action groups (form footers, dialogs): right aligned, left to right tertiary, secondary, primary. The primary is always rightmost. Keep the code order the same as the visual order, and stack full width in the same order on phones. Centered content such as an empty state is the exception.

### Before adding a token

1. Reuse a semantic token if one says what you need.
2. Otherwise start with a component token. Promote to semantic when about three components need it.
3. Every new colour token needs light AND dark values and a registered contrast pair in `scripts/contrast-pairs.mjs` (or a written exemption with a reason).
4. Run `npm run lint:tokens` and `npm run contrast`.

## 3. Accessibility floor (WCAG 2.2 AA)

- Text contrast at least 4.5:1. Large text and UI component borders at least 3:1.
- Visible focus indicator on every interactive element, at least 3:1 against its surroundings.
- Every input has a visible label. Placeholder is never a label.
- Errors are text, not color alone, are linked with `aria-describedby`, and say what went wrong and how to fix it in plain language.
- Meaning is never color alone. Status uses a word AND an icon shape.
- Decorative icons are `aria-hidden`. Loading states are announced.
- Respect `prefers-reduced-motion`.

## 4. Storybook requirements for every component

- One story per meaningful state, plus a `Playground` story with controls.
- `argTypes` with a description for every prop, written in plain language.
- A `<Component>.mdx` page next to the component, with guidance (when to use, do and don't), a generated Tokens used table, props and every state.
- Works in light and dark themes. Verify both.
- Run the accessibility addon and the scripted axe check before asking for review.
- Every docs page ends with `<PageNav title="..." />` and is listed in `src/docs/pageOrder.ts` (and in the same order in `.storybook/preview.tsx`). `npm run check:pages` fails if not.
- Docs and stories may only use tokens that exist, and must write token names out in full (never `var(--space-${n})`). `npm run lint:tokens` checks it.

## 5. Human review checklist (the assistant never skips this, and never self approves)

- [ ] Prop names match Figma
- [ ] No hard coded values (`npm run lint:tokens` passes)
- [ ] Contrast script passes (`npm run contrast`)
- [ ] Axe script reports no violations (`npm run axe`)
- [ ] Keyboard only walkthrough done
- [ ] Plain language in labels and messages
- [ ] The process log records what the assistant got wrong

## 6. Commands

- `npm run check` runs everything below in order. Run it before every commit.
- `npm run lint:tokens` checks naming, layers, raw values and the contrast pair rule.
- `npm run check:pages` checks the docs reading order.
- `npm run check:ai-docs` checks that the links and commands in these context files are real.
- `npm run export:figma` writes `figma/variables.json` from the tokens. `npm run check:figma-export` fails if that file is out of date.
- `npm run contrast` checks every registered color pair in light and dark.
- `npm run build-storybook` then `npm run axe` scans every story and docs page in both themes.
- `npm run storybook` starts the dev server on port 6006.
- `npm run generate:ramps` and `npm run generate:docs` write generated files. Never hand edit their output.

## 7. Where things live

```
src/tokens/         primitives, semantic tokens, base styles (primitives.color.css is generated)
src/components/     Button, TextField, StatusBadge, Icon (each has .tsx, .css, .stories.tsx, .mdx)
src/patterns/       Form footer, Destructive confirmation, Empty state (mdx pages)
src/docs/           Method, Ecosystem, Foundations and Process pages, plus pageOrder.ts
figma/              figma/variables.json, the generated Figma variables contract (do not hand edit)
scripts/            lint, contrast, axe, generators, the contrast pair registry
docs/ai/            the second brain: source map, scope, architecture, workflow, accessibility, design system
.github/            Copilot pointer and scoped instructions
.claude/skills/     repeatable procedures (new component, token audit)
```

## 8. Read before you answer (this is a second brain, not a summary)

Start with `docs/ai/source-map.md` when a question spans more than one area. It lists every artifact, what it is the source of truth for, and when to read it. Open the linked source before you answer, and trust the source over this file if they disagree.

- Any token, naming or color question: read `docs/ai/design-system.md`, then the Method pages it links.
- Any interactive component, color or focus question: read `docs/ai/accessibility.md`.
- Building or changing a component: use the `new-component` skill in `.claude/skills/new-component/SKILL.md`.
- Auditing tokens or a pull request for drift: use `.claude/skills/audit-tokens/SKILL.md`.
- Figma and code handoff or parity: read `docs/ai/workflow.md` and `src/docs/FigmaParity.mdx`.
- Why something was decided: read the Decision log (`src/docs/MethodDecisions.mdx`) before suggesting a change.
- What to build next: read `docs/ai/scope.md`.
- What went wrong before: read `src/docs/ProcessLog.mdx` so you do not repeat it.

If you learn something that changes a rule, propose the edit to the right file and add it to the Decision log. A person approves it. Nothing important should live only in a chat.

## 9. Definition of done

Checks pass (`npm run check`), a story and a docs page exist, the page is in `src/docs/pageOrder.ts`, a Decision log entry exists if a decision changed, the process log records what the assistant got wrong, and a person has reviewed it.

## 10. Tool note

This file is tool agnostic. `AGENTS.md` is the canonical copy. `CLAUDE.md` points to it for Claude, and `.github/copilot-instructions.md` points to it for GitHub Copilot. Cursor users can point `.cursor/rules` at it too. The method is the context layer, not the tool. Context files supply context and do not enforce anything, so every rule that matters has a script behind it.
