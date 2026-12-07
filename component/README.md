# @suncorp/ui

A small shadcn/ui-style component library — `Button`, `Table` primitives, and a
`DataTable` — plus the **colour standard** that every other front-end repo should
inherit.

Modelled on [ui.shadcn.com/docs/components](https://ui.shadcn.com/docs/components):
Tailwind utilities + HSL CSS variables + `class-variance-authority` variants, with
`cn()` (clsx + tailwind-merge) so consumers can override any class.

> Not published to a registry yet. Consume locally via `npm link` or a `file:`
> dependency — see [Local consumption](#local-consumption).

## Install

```bash
npm install
npm run build
```

| Script             | What it does                                           |
| ------------------ | ------------------------------------------------------ |
| `npm run build`    | Bundles ESM + CJS + `.d.ts`, then builds the stylesheets |
| `npm run dev`      | JS bundle only, in watch mode                           |
| `npm run typecheck`| `tsc --noEmit` (strict)                                 |
| `npm run clean`    | Removes `dist/`                                         |

React and React DOM are **peer dependencies** — the consuming app supplies them.
**Tailwind is optional**, see below.

## Setup in a consuming repo

Works both with and without Tailwind. Pick one of the two.

### Plain React app (no Tailwind)

Import the prebuilt stylesheet. It contains real CSS rules for exactly the
utilities these components use (~9 kB), so nothing needs compiling:

```ts
// main.tsx
import '@suncorp/ui/ui.css'
import { Button, DataTable } from '@suncorp/ui'
```

`ui.css` deliberately ships **without** Tailwind's Preflight, so it won't restyle
your existing markup. The handful of reset rules the components do need (border
styles, native `<button>` chrome, `border-collapse`) are scoped to the library's
own `sui-button` / `sui-table` marker classes.

Trade-off: you get the components styled, but not Tailwind utilities for your own
code. Colour tokens are still yours via `var(--primary)` etc.

### Tailwind app

Use the preset instead, so your own code shares the same scale. Three things to
wire up — the preset (utilities), the stylesheet (values), and the content glob
(so Tailwind doesn't purge classes used inside this package):

```ts
// tailwind.config.ts
import preset from '@suncorp/ui/tailwind'

export default {
  presets: [preset],
  content: [
    './src/**/*.{ts,tsx}',
    './node_modules/@suncorp/ui/dist/**/*.js', // keep library classes
  ],
}
```

```ts
// main.tsx — import before your own stylesheet
import '@suncorp/ui/styles.css'
```

Don't import `ui.css` as well — your build already generates those utilities.

Either way, dark mode is class-based: put `class="dark"` on `<html>`.

## Components

### Button

Four variants × three sizes.

```tsx
import { Button } from '@suncorp/ui'

<Button>Save</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost" size="sm">Dismiss</Button>
<Button variant="destructive">Delete account</Button>
```

| Prop      | Values                                         | Default   |
| --------- | ---------------------------------------------- | --------- |
| `variant` | `default`, `outline`, `ghost`, `destructive`   | `default` |
| `size`    | `sm`, `default`, `lg`                          | `default` |

Everything else forwards to `<button>` (`disabled`, `onClick`, `aria-*`, `ref`, …).
`type` defaults to `"button"` so a Button inside a form doesn't submit it by accident.
`buttonVariants` is exported if you need the same classes on an `<a>`.

### DataTable

Client-side sorting over a `columns` + `data` pair. No table dependency.

```tsx
import { DataTable, type DataTableColumn } from '@suncorp/ui'

type Payment = { id: string; customer: string; status: string; amount: number }

const columns: DataTableColumn<Payment>[] = [
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'status', header: 'Status' },
  {
    key: 'amount',
    header: 'Amount',
    sortable: true,
    align: 'right',
    cell: (row) => row.amount.toFixed(2),
  },
]

<DataTable
  columns={columns}
  data={payments}
  getRowId={(row) => row.id}
  defaultSort={{ key: 'customer', direction: 'asc' }}
  caption="Recent payments"
/>
```

**Column options:** `key` (also the property read from each row), `header`,
`accessor` (custom value for sorting/display), `cell` (custom rendering),
`sortable`, `align`, `headClassName`, `cellClassName`.

Sortable headers cycle **asc → desc → unsorted** and set `aria-sort`. Sorting is
type-aware (numbers, dates, booleans, natural-order strings) and always puts
nullish values last. `onSortChange` reports each change if you need to mirror it
elsewhere.

### Table primitives

`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`,
`TableCell`, `TableCaption` — compose these directly for anything `DataTable`
doesn't cover (filtering, pagination, row selection, grouped headers). They are
plain styled elements and accept every native attribute.

## Colour standard

**The rule:** product code uses semantic tokens, never raw colours.
`bg-primary`, `text-muted-foreground`, `border-border` — not `bg-[#18181b]`,
not `bg-zinc-900`. If a colour you need isn't here, add a token rather than a
one-off hex.

Values are shadcn/ui's **zinc** base theme. Defined once in
[`src/styles/tokens.css`](src/styles/tokens.css) as `H S% L%` triples (no `hsl()`
wrapper) so Tailwind can inject alpha: `bg-primary/90`. That file is plain CSS with
no Tailwind directives, so any project can import it and read the variables.

| Token                    | Light     | Dark      | Use for                                         |
| ------------------------ | --------- | --------- | ----------------------------------------------- |
| `background`             | `#FFFFFF` | `#09090B` | Page canvas                                      |
| `foreground`             | `#09090B` | `#FAFAFA` | Default body text                                |
| `card` / `-foreground`   | `#FFFFFF` | `#09090B` | Raised surfaces                                  |
| `popover` / `-foreground`| `#FFFFFF` | `#09090B` | Menus, dropdowns, tooltips                       |
| `primary`                | `#18181B` | `#FAFAFA` | Primary action — one per view                    |
| `primary-foreground`     | `#FAFAFA` | `#18181B` | Text on primary                                  |
| `secondary`              | `#F4F4F5` | `#27272A` | Low-emphasis action fill                         |
| `muted`                  | `#F4F4F5` | `#27272A` | Subdued surfaces                                 |
| `muted-foreground`       | `#71717A` | `#A1A1AA` | Captions, helper text, column headers            |
| `accent`                 | `#F4F4F5` | `#27272A` | Hover/active surface for rows and ghost buttons  |
| `destructive`            | `#EF4444` | `#7F1D1D` | Destructive actions and error state              |
| `border`                 | `#E4E4E7` | `#27272A` | Borders and dividers                             |
| `input`                  | `#E4E4E7` | `#27272A` | Form control borders                             |
| `ring`                   | `#18181B` | `#D4D4D8` | Focus ring — never remove without replacing      |
| `chart-1` … `chart-5`    | see [`tokens.json`](tokens.json) | ″ | Categorical series, used in order |

Radius: `--radius: 0.5rem` → `rounded-lg` = base, `rounded-md` = base − 2px,
`rounded-sm` = base − 4px.

### Ways to consume the palette

| Consumer                               | Use                                                      |
| -------------------------------------- | -------------------------------------------------------- |
| Tailwind app                            | `@suncorp/ui/tailwind` preset + `@suncorp/ui/styles.css`  |
| Plain React app                         | `@suncorp/ui/ui.css` — components styled, tokens included |
| Any web app, tokens only                | `@suncorp/ui/tokens.css` — variables, nothing else        |
| Native / server-rendered / design tools | [`tokens.json`](tokens.json) — hex + HSL, light and dark  |

All of these derive from one place: `src/styles/tokens.css` is the source of truth,
and everything in `dist/` is generated from it by `npm run build`.

`tokens.json` is the one exception — it's a hand-maintained mirror for consumers
that can't read CSS. **Change a colour in `tokens.css` and `tokens.json` in the
same commit.** (Generating it from `tokens.css` would remove this footgun; worth
doing if the token set grows.)

### Re-theming (sub-brands)

Override the variables after importing the stylesheet — components pick it up with
no code changes, and this works for both setups:

```css
@import '@suncorp/ui/ui.css'; /* or styles.css for Tailwind apps */

:root {
  --primary: 212 100% 31%;
  --primary-foreground: 0 0% 100%;
}
```

## Local consumption

```bash
# in this repo
npm run build && npm link

# in the consuming repo
npm link @suncorp/ui
```

Or depend on the folder directly:

```json
{ "dependencies": { "@suncorp/ui": "file:../suncorp-devin-repo-2" } }
```

React is marked as a peer dependency, so with `npm link` make sure the consumer
resolves a single copy of React (`npm ls react`) — duplicates cause hook errors.

## Layout

```
src/
  components/ui/
    button.tsx         # cva variants
    table.tsx          # styled primitives
    data-table.tsx     # columns + data + sorting
  lib/utils.ts         # cn()
  styles/
    tokens.css         # colour tokens — SOURCE OF TRUTH
    globals.css        # Tailwind entry (for Tailwind consumers)
    ui-base.css        # scoped reset for the prebuilt stylesheet
    ui-entry.css       # source compiled into dist/ui.css
  tailwind/preset.ts   # shared Tailwind theme
  index.ts             # public exports
tailwind.lib.config.ts # build-time only: compiles dist/ui.css
tokens.json            # platform-agnostic mirror of the tokens
```

Build outputs: `dist/index.{js,cjs,d.ts}`, `dist/tailwind/preset.*`,
`dist/tokens.css`, `dist/styles.css`, `dist/ui.css`.

## Adding a component

1. New file in `src/components/ui/`, styled with semantic tokens only.
2. Variants via `cva`, merge incoming `className` with `cn()`, forward the ref and
   native props.
3. Export it from `src/index.ts`.
4. Run `npm run build` — `dist/ui.css` picks up the new utilities automatically
   from the content glob in `tailwind.lib.config.ts`.
5. If the component relies on a browser default that Tailwind's Preflight normally
   normalises (border styles, form-control chrome, table layout), add a `sui-*`
   marker class and a scoped rule in `src/styles/ui-base.css` — otherwise it will
   look wrong for non-Tailwind consumers.
6. Document props and usage in this README.
