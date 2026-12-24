# effect-coss-ui

A component library for Effect UI (`effect/ui`, in `effect` 4.2+) that looks
exactly like [coss ui](https://coss.com/ui) and, wherever the framework allows,
renders the same HTML. Each coss ui component (React + Base UI + Tailwind) is
ported to one file in `src/ui/`, built on `effect/ui/kit`, Effect UI's port of
Base UI. This is what effectcn is to its own design, for coss ui's design.

Only the component library is in scope: no docs site, no CLI, no registry.

## Sources of truth

- **The design**: `node_modules/@coss/ui/src/components/<slug>.tsx`, the coss ui
  source pinned by commit in `package.json`. It is the reference for every class
  string, `data-slot`, element, default and option. Usage examples (how coss
  composes its own parts) are in the clone at
  `/private/tmp/claude-501/s/198189885113/scratchpad/refs/coss/apps/ui/registry/default/particles/p-<slug>-<n>.tsx`
  and docs at `.../refs/coss/apps/ui/content/docs/`.
- **The framework**: the "Building user interfaces with `effect/ui`" section of
  `node_modules/effect/AGENTS.md`, the guides in
  `node_modules/effect/ai-docs/src/90_ui/` (read `01_basics`, `03_headless`,
  `11_kit`), and the JSDoc at the top of `node_modules/effect/src/ui/kit/<Name>.ts`
  for each kit component (anatomy, data attributes, keyboard). Effect UI is new:
  trust only these, never memory or the web.
- **Prior art**: effectcn, a different design on the same kit, at
  `/private/tmp/claude-501/s/198189885113/scratchpad/refs/effectcn/src/ui/<slug>.ts`
  with examples in `.../effectcn/src/showcase/<slug>/examples/`. Use it to see
  how a kit component is called and typed. Never copy its classes or its look.

## Layout

```text
src/ui/<slug>.ts            THE PRODUCT: one file per coss ui component, same slug
src/lib/cn.ts               cn(): joins classes, tailwind-merge resolves conflicts
src/lib/element.ts          styled(): data-slot + merged classes on a builder
src/lib/icons.ts            the lucide icons the components draw, as inline SVG
src/lib/popup.ts            popupInBody: the inline text reset of a popup shown in place
src/lib/inline-box.ts       makes a kit <button> control sit and point as an inline box does
src/lib/menu-parts.ts       what the menu and the context menu share
src/lib/open-from-label.ts  makes a label's click open a select or a combobox drawn as a button
src/lib/value-bar.ts        what the progress bar and the meter share
src/lib/calendar-locales.ts the calendar's languages, one constant each: only imported ones are bundled
src/lib/composer-*.ts       the composer's document model and editor
src/styles/globals.css      coss ui's theme tokens (light and dark)
test/parity/<slug>.test.tsx the port against the reference, in real Chromium
test/behavior/<slug>.test.ts the port driven with real clicks and keys
test/support/parity.tsx     the parity harness (read its header)
test/support/mount.ts       mounts a stateful component for a behaviour test
```

Import aliases: `#ui/<slug>` and `#lib/<name>`, without `.ts`.
Reference implementations to copy the shape of: `src/ui/button.ts` (a styled
element), `src/ui/scroll-area.ts` (a kit component drawn whole, children as an
option), `src/ui/dialog.ts` (part helpers for a kit component the consumer
calls), with `test/parity/{button,scroll-area,dialog}.test.tsx` and
`test/behavior/dialog.test.ts`.

## The ui file

Port **every export** of the coss file, under the **same name**, with the same
options and defaults (`className` becomes `class`). Pick the shape by what the
coss component is:

1. **A styled element** (coss uses a plain tag or `useRender`: Badge, Card,
   Kbd, Table...). A function of `h` that returns the builder, so the caller
   chains attributes and children: `Badge(h, { variant: "outline" }).children("New")`.
   Use `styled(element, slot, ...classes)` from `#lib/element`. Where coss
   takes a `render` prop to change the tag, take `element`:
   `Badge(h, { element: h.a.attr("href", "/x") })`.
2. **A kit view function** (Button, Input, Switch, Checkbox, Separator... the
   kit module says "is a view function"). Same call shape as the kit's, plus
   `class` and the coss options. It keeps no state: `checked`, `value` come in
   as `props`, changes go out as `on<Event>` options.
3. **A headless kit component the consumer composes** (Dialog, Menu, Select,
   Tabs, Accordion...). The consumer calls the kit component and gets its
   parts; export one styled helper per coss export that takes `h` and the
   parts: `DialogTitle(h, dialog).children("Settings")`. Export the parts type
   (`export type DialogParts = Component.Headless.Parts<typeof Dialog>`).
   Where coss's name is the kit component's own name and it draws an element
   (coss `Accordion` draws the root), ours is `<Name>Root`. Where coss's root
   draws nothing (`Dialog = DialogPrimitive.Root`), there is nothing to export:
   the consumer uses the kit's. Re-export nothing from the kit.
4. **A kit component drawn whole** (coss hides the composition: ScrollArea).
   A function that calls the kit component itself and takes `key` and
   `children` as options, typed `C extends View.Children<Msg> = []`.
5. **A component with state of its own** (coss keeps React state or context
   that isn't a Base UI primitive's: Sidebar). An `Html.component` with a
   Model and past-tense messages, plus view functions for its parts.

A composite coss part that draws several kit parts at once (coss `DialogPopup`
draws portal, backdrop, viewport, popup and close button) stays one helper:
return the builder the caller's children belong on, and wrap the rest around
it in `.forward(...)`, as `DialogPopup` does. A part the kit returns
`undefined` for (a closed portal) makes the helper return `undefined`, and the
caller chains with `?.`.

### Classes, the heart of it

- Copy every class string **verbatim** from the coss file: same tokens, same
  order, same `cn(...)` argument order, same conditions. Never reword,
  reorder, "fix" or modernise a class. `cva` becomes lookup objects:
  `cn(base, <variant classes in the order of cva's `variants` keys>, options.class)`.
- Keep every `data-slot` exactly as coss sets it.
- coss styles state through Base UI's data attributes (`data-checked`,
  `data-popup-open`, `data-starting-style`, `data-highlighted`, `data-side`...),
  ARIA attributes and roles. The kit writes the same names for most. **Check
  each one the coss classes use** (also `group-data-*`, `in-data-*`, `has-*`,
  `*:data-*`, `[role=...]` selectors) against the kit's JSDoc and the parity
  output. Where the kit writes none or another name, add the attribute
  yourself with `.attr(...)` from the state in the parts (or a `forward`), so
  the verbatim class works. Never change the class to fit the kit.
- CSS variables Base UI sets (`--anchor-width`, `--available-height`,
  `--transform-origin`, `--accordion-panel-height`...) are in classes too. Check
  the kit sets the same name; if it uses another, set coss's name from it with
  `.style({ "--name": "var(--kit-name)" })`.
- The kit writes its own inline styles and attributes last. To override one
  (as coss does with `style`), write yours in `.forward((node) => node.style(...))`
  set on the builder **before** it goes into the part: the first `forward` set
  writes last. See `clampContentMinWidth` in `src/ui/scroll-area.ts`.
- Icons come from `#lib/icons` (lucide's exact markup). coss's `<XIcon />`
  is `XIcon(h)`. If an icon is missing there, say so in your report and draw
  it in your file with `Icon(h, "name", nodes)` meanwhile.
- No CSS files, no `style` for looks, no new class names.

### Typing notes

- `h: Html.H<Msg>` from `effect/ui/html`. Builders are immutable: every
  method returns a copy. `.class("a b")` appends, `.attr(name, value | undefined)`,
  `.attrs({...})`, `.style({ camelCase: "..." , "--var": "..." })`,
  `.on("click", message)`, `.children(...)` appends, `.forward(fn)`.
  `node.elementAttrs` reads what was set.
- A kit part takes a builder of a fixed tag. If coss draws another tag, the
  kit's tag wins and the parity test pins the deviation.
- `tsconfig` is strict with `exactOptionalPropertyTypes`, `noUnusedLocals`:
  optional options are `readonly x?: T | undefined`.
- Two instances of one headless kit component in one view each need a `key`.
- JSDoc on every export a user would wonder about: one or two plain
  sentences on what it is and how to call it. Never mention React, Base UI or
  "the reference" in `src/`. No narrating comments.

## What the first ports learned

Read these before fighting the kit.

**Elements and classes**

- `styled(element, slot, ...classes)` joins the component's classes with
  `cn` and puts classes already on `element` **first, unmerged**, which is
  what a coss `render={<a className="x" />}` does. Don't write a local copy.
  Type an `element` option as `E extends Styleable` and
  return `ReturnType<E["attr"]>` (a bare `h.div` is a callable shorthand: the
  result is its plain builder).
- Three React compositions, three Effect spellings:
  coss `<Badge render={<a className="x" />}>` is `Badge(h, { element: h.a.class("x") })`;
  coss `<Primitive className="x" render={<Button />}>` is
  `Button(h, { element: part, class: "x" })` (`Button` merges through `cn`,
  the classes on its `element` last); coss `<GroupText render={<Label />}>`
  (one coss component drawn as another) is the inner helper with the outer
  classes as its `class`.
- `.style({...})` replaces the whole inline style. To add to it, write
  `.attr("style", existing + ";...")` or use a `forward`.
- `.class(cn(undefined))` writes `class=""`: use `.attr("class", value)` when
  the class may be absent, or `styled`.
- A part's token lists (`aria-labelledby`, `aria-describedby`) live in the
  part's own layer: `.attr(name, undefined)` can't remove them.
- Forward order: a `forward` set on a builder **before** it goes into a part
  runs after the part's own writes (use it to override or add what the kit
  wrote); one chained **after** the part runs before them. `node.elementAttrs`
  and `node.content` in a forward see what the caller chained.
- To put a child after the caller's children, `.forward((node) => node.children(extra))`.
- Imperative DOM behaviour in a view function (focus an input on a press,
  measure an element, keep a style in sync) is a `Mount`: `Mount.make` /
  `Mount.makeStream` attached with `.onMount(...)`. What a mount writes
  through `element.style` survives re-renders.
- A component's `view` gets `(h, model)`. Props are `h.props`.
- The kit's `Checkbox` is a headless component, not a view function: several
  in one view each need a `key`.

**Popups (Tooltip, Popover, PreviewCard, and everything like them)**

- `side`, `align`, `sideOffset`, `alignOffset`, `anchor` and the collision
  options are **props of the kit component**, not of a part, so a popup helper
  can't set them. Where coss's defaults differ from the kit's (coss popups use
  `sideOffset: 4`, the kit 0), export them as `<name>Defaults`
  (`export const popoverDefaults = { sideOffset: 4 } as const`) for the
  consumer to spread into `props`, and use them in every test.
- The kit shows a popup in the top layer **in place** (a `popover="manual"`
  element), where Base UI moves it to the end of `<body>`. So: compare by
  `scope`; the popup inherits its ancestors' text styles; a wrapper `<div>`
  around trigger and popup can break coss selectors such as `has-[>button]`
  (give a test wrapper `class("contents")`).
- The kit's portal has a reset box with no width: an auto-width positioner
  inside it shrinks to min-content. Give the positioner `width: max-content`
  (or set `--positioner-width: max-content` when coss's class reads it).
- A positioner that is itself the popover gets the UA popover styles
  (`background-color: Canvas`, `overflow: auto`): reset them inline.
- With `offsetAsPadding` the kit writes `sideOffset` as padding on the
  positioner, so the positioner's box is larger than Base UI's by the offset
  while the popup's box matches. Placement is `inset` snapped to whole pixels
  where Base UI uses fractional `top`/`left` or a transform: centred
  alignments can differ by a sub-pixel. Use start/end alignment or fixed
  widths for exact boxes, and pin only what is left.
- Same names on both sides: `data-side`, `data-align` on positioner, popup and
  arrow; `--anchor-width/height`, `--available-width/height`,
  `--transform-origin`. Not the same: check `--positioner-*`, `--popup-*`,
  `data-starting-style` / `data-ending-style` and `data-instant` for each kit
  component, in its JSDoc and in a behaviour test.
- Several triggers for one popup: an `id` on each trigger and the kit's
  `triggerId` prop stand in for coss's `createHandle` and payload.
- A parity setup that works: the trigger in the middle of a tall flex box
  (`flex h-96 items-center justify-center`) on both sides, so no side flips,
  drawn inside the kit view, compared with `scope: [trigger, positioner]`.

**What the second wave added**

- `buttonVariants(...)` returns the classes joined as written, as coss's
  does. Wrap it in `cn` only where coss does.
- A popup drawn inside another popup's element (the kit shows popups in
  place) is matched by the outer one's `in-[...]`, `has-[...]` and
  `**:data-[...]` selectors and inherits its custom properties and text
  styles (cursor, colour). Base UI portals each popup apart, so coss's
  selectors assume separate trees: reset inline what would show.
- A custom property the kit writes inline beats the same one set by a coss
  class, and the kit may always write one Base UI leaves out. Check each
  variable on **every** part whose class reads it, not only on the popup.
- To wrap the caller's children in inner markup while chained attributes
  stay on the part: a forward set before the part that returns
  `{ ...View.build(node, []), children: View.children([...]) }`
  (`divAround` in `src/ui/menu.ts`, `withChildrenIn` in `src/ui/select.ts`).
- The last `.forward` set is the outermost markup. To wrap a composite
  helper, chain `.forward` on its result.
- A forward set before a part can remove plain attributes the kit wrote and
  can complete them (`aria-disabled="false"` where Base UI writes it). To
  put a part's attributes on a tag it rejects, copy `part(h.div).elementAttrs`.
- With `name`, `required` or `autoComplete`, kit form controls wrap
  themselves in a `display: contents` span with their hidden inputs: sibling
  and child selectors around them stop matching.
- No kit portal part: gate on `parts.mounted`, not `parts.open`, so an exit
  transition can run. With `keepMounted` and closed, Base UI writes `hidden`
  on each layer; write it from `parts.mounted`.
- The kit focuses the first tabbable element when a dialog opens; Base UI's
  drawer focuses the popup. A `rendered` diff of only focus-ring properties
  means the two sides focused different elements.
- coss parts drawn with a default tag of `button` render `type="button"`.
- React state kept in a context becomes a headless component that shares it
  and a second one that reads it and hands out parts (`src/ui/sidebar.ts`).

**More on tests**

- The harness parks the mouse before every render. Inside one `interact`,
  the pointer is still where the first side left it: hover another element
  first, then the target. The kit highlights an item only after the pointer
  has moved over the list.
- Never wait a fixed time. Wait for a condition (`expect.poll`, a
  `MutationObserver`), also for an image to load, a hover delay to pass or
  Base UI's live-region word joiner (U+2060, 200ms) to go.
- For a popup whose highlight depends on how it was opened, open both sides
  with real keys in `interact` rather than `open: true`.
- In `interact` the reference runs inside React's `act`: its effects and
  state flush only when `interact` returns.
- `toMatchInlineSnapshot` in a loop or `it.each` works only when every
  iteration gives the same text. Otherwise one `it` per case around a helper.
- `userEvent.click` waits on `aria-disabled="true"`: pass `{ force: true }`
  or focus and press Enter. `cdp()` from `vitest/browser` sends held presses
  and slow drags. After `page.viewport`, wait for the resize to pass.
- JSX text such as `${price}` is two React text nodes and shapes 1/64px
  apart from one string: write a template literal in the reference tree.
- Console output of a passing browser test: `--silent=false --reporter=verbose`.
- `pnpm typecheck` checks `src` strictly and the tests apart, leaving out
  errors inside the reference package's own sources.

**What the review round added**

- Nested dialogs, sheets and drawers are drawn **beside** the outer popup,
  not inside it, and opened through `DialogCreateHandle` /
  `DrawerCreateHandle`, so the outer popup's `in-[...]` and `has-[...]`
  selectors don't reach them.
- The kit picks a dialog's initial focus after scroll areas have measured
  themselves, Base UI before: an overflowing `ScrollArea` in a popup takes the
  focus. `SkipScrollAreasOnOpen` in `#ui/dialog` goes on an element around
  such a popup.
- A kit component with no presence state (`Tooltip`) gets its exit from a
  small headless component holding `{ mounted, started }`: see `src/ui/tooltip.ts`.
- The kit's `<button>` for a checkbox, radio or switch differs from an inline
  box in baseline and cursor: `inlineBoxStyle` from `#lib/inline-box`, in a
  forward set before the part.
- A kit part can strip an attribute the caller set (a radio's
  `aria-invalid`): read it before the part and write it back in a forward set
  before the part.
- Where coss's selectors count on Base UI's hidden nodes as siblings (its
  Dismiss `<span>` before an input, hidden inputs: `+*+&`), an empty
  `aria-hidden` span in the same place gives the same match.
- Unkeyed siblings match by position: key a node that comes and goes in a
  row, and the input beside it, or the input is rebuilt and loses its focus.
- In a field with a group: `field.root(...)` around the group's root,
  `field.member(h.button)` on each control, `FieldLabel(h, field, { for: null })`
  wrapping each. To draw one component on another's kit part pass the bare
  part (`fieldset.root(h.fieldset)`), since `styled` keeps a `data-slot`
  already there.
- An `element` option on a part that takes any tag:
  `<Msg, E extends Styleable = ReturnType<Html.H<Msg>["div"]["attr"]>>`.
  Never declare `Html.H<Msg>["div"]` as a return type: that is the callable
  shorthand, and the result isn't callable.
- `Mount.makeStream` with `Stream.callback`, not `Mount.make` with
  `acquireRelease`, which leaks `Scope` into the view's requirements. An
  element takes one mount per layer: a part's and the caller's can share it.
- `test/parity/classes.test.ts` checks that every string of each coss
  source is in its port, JSDoc included: keep its `elsewhere` list in step.
- A right-to-left reference needs Base UI's `DirectionProvider` as well as
  `dir="rtl"`.
- Motion tests: attach `transitionrun` listeners before opening, read state
  in a `MutationObserver`, and call a popup at rest only when
  `getAnimations()` is empty. Don't sample frames.

**What the verification round added**

- A popup shown in place inherits the text styles around its trigger (a
  table cell's `whitespace-nowrap`, an addon's `cursor-text`). Every
  top-layer element (a positioner; the **portal** of a dialog, sheet or
  drawer; the toast viewport) spreads `popupInBody` from `#lib/popup` first
  in its inline style, then its own declarations. The harness reports it as
  one deviation line. It can't reset the font family.
- A kit view returns one node. Wrapping a trigger and its popup in a `<div>`
  breaks coss's direct-child selectors (`has-[>button]` on an addon, a
  group's siblings, a card footer). The idiom, for consumers and tests: call
  the kit component **around** the styled container and return the container
  from its view. A popup with no trigger goes outside such containers.
- `field.member` doesn't follow the focus: a control made of members (a
  checkbox or radio group, an OTP field, a select) needs
  `field.focusWithin(...)` around them, or the field is never focused or
  touched. A label connects to a control with a popup only when the kit
  `Field` and the control's kit component get the same `id` prop.
- A view function that owns a boolean state reads the native attribute from
  `node.elementAttrs` in its forward, so one chained after the call counts
  (`Input(h).attrs({ disabled: "" })`).
- The kit reads `[autofocus]` once, in the first frame of a popup's
  opening. A mark the port adds for it can be removed two frames after
  `transitionStatus` stops being `"starting"`: see `FocusDrawerPopup` in
  `src/ui/drawer.ts`.
- `src/ui/calendar.ts` has its own component for the shown month, focus and
  keys: the kit's `Calendar` owns the tab stop and doesn't skip unavailable
  days as coss's does.
- `Group` keeps coss's sibling selectors right around popups drawn in place
  by recognising them: a tooltip's popup by its component name
  (`TooltipPresence`), the kit's `NumberField`, and the kit marks
  `data-dialog-portal`, `data-dialog-trigger`, `data-menu-trigger`,
  `data-preview-card-trigger`, `data-combobox-inside`,
  `data-combobox-positioner` and ids ending in `-trigger` / `-popup`. Its
  parity test has a case per popup: a rename there fails a test.
- A `rendered` list that is empty is asserted with `toEqual([])`, never an
  inline snapshot of `[]`, which `-u` would rewrite.

**Animation**

`parity.css` stops transitions so nothing is measured mid-flight, which also
hides whether an enter or exit animation runs at all. coss animates through
`data-starting-style` / `data-ending-style`, `data-open` / `data-closed` and
CSS variables. For every component whose coss classes use them, a behaviour
test mounts with `mount(component, props, { motion: true })` (transitions on)
and asserts the attribute is there on the first frame after opening and while
closing, and that the element is removed once the exit transition ends. Where
the kit doesn't write an attribute the classes need, the port writes it.

**Tests**

- `page.viewport(width, height)` from `vitest/browser` covers `sm:` and
  `max-sm:` layouts in a parity test. Reset it in `afterEach`.
- `userEvent.hover` and `element.focus()` inside `interact` reach hover and
  focus states.
- Hidden inputs are dropped by the harness: check form values through
  `FormData` in a behaviour test.
- Icons that only the examples use are drawn in the test with
  `Icon(h, "name", nodes)`. Aliased lucide icons carry the class of the icon
  they alias.

## The parity test: `test/parity/<slug>.test.tsx`

`parity({ reference, effect, ... })` renders the coss React tree and the port
in headless Chromium under one Tailwind stylesheet and returns three lists.
Read the header of `test/support/parity.tsx` first. Every test ends with:

```ts
expect(result.design).toEqual([])                  // classes, data-slot, text, tree shape: always empty
expect(result.rendered).toEqual([])                // computed styles and boxes: empty
expect(result.deviations).toMatchInlineSnapshot()  // everything else, pinned
```

- Run with `-u` once to write the snapshot, then **read what it wrote** and
  judge each line: can the port write that attribute, tag or style the way
  the reference does? If yes, fix the port. What remains must be something
  the kit owns (its tag, its ARIA choices, its top-layer popups).
- `design` is never anything but `[]`. `rendered` may be pinned with
  `toMatchInlineSnapshot` only when every line follows from a pinned deviation
  the kit owns (a `<button>` where Base UI draws a `<span>`), with a comment
  saying which. A wrong size, colour, position or radius is a bug in the port.
- Cover **every export, every variant, every size, every option and every
  state**: closed and open, unchecked/checked/indeterminate, disabled,
  invalid, each side and alignment of a popup, with and without optional
  parts. One `it` per case. Use the coss docs' own compositions as the cases.
  Reference trees import from `@coss/ui/components/<slug>`, aliased `Coss*`.
- State is set by props on both sides (`open`, `defaultOpen`, `checked`), or
  by `interact: (body) => ...` for what only an interaction reaches (hover,
  focus, typing). Query by `data-slot`: it is the same on both sides.
- An Effect view returns one node. Where the React tree has several roots
  (trigger + portal), wrap the Effect side in a `h.div` and pass
  `unwrap: { effect: ["#root > div"] }`, or compare the parts by `scope`.
  Base UI portals popups to the end of `<body>`; the kit shows them in the top
  layer, in place: compare them with `scope: ["[data-slot=...-popup]"]`.
- The Effect side's message type is `never`: pass no `onPress`, and `onEmit`
  handlers that return `undefined`.

## The behaviour test: `test/behavior/<slug>.test.ts`

For every interactive component: a small real `Html.component` with a Model
and messages, mounted with `mount()` from `test/support/mount.ts`, driven with
`userEvent` from `vitest/browser` (trusted clicks, hovers and keys), asserting
what a user would see: it opens, selects, toggles, closes on Escape, moves
with the arrow keys, is laid out (non-zero box, next to its anchor).
`test/behavior/dialog.test.ts` is the model. Messages are past-tense facts
(`ToggledNotifications`, `RequestedOpenDialog`), never `Set*`.

## Checking

```sh
pnpm typecheck                                     # src strictly, then the tests; fix only your own files' errors
pnpm exec vitest run test/parity/<slug>.test.tsx   # to write snapshots, add -u as the LAST argument
pnpm exec vitest run test/behavior/<slug>.test.ts
```

`-u` goes last: `vitest run -u <path>` reads the path as the flag's value,
runs the whole suite and fills in everyone's empty snapshots. Never run the
whole suite with `-u`.

Other people work in this tree at the same time. Edit only your own
`src/ui/<slug>.ts` and test files. If a shared file (`src/lib/*`,
`test/support/*`, `src/styles/*`, another component) needs a change, or the
harness reports something wrongly, say exactly what and why in your report
instead of editing it. A Vite "optimized dependencies changed, reloading"
failure is another run's cache write: run again.
