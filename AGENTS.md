# effect-coss-ui

A component library for Effect UI (`effect/ui`, in `effect` 4.2+) with the
look of [coss ui](https://coss.com/ui). Each coss ui component is one file in
`src/ui/`, built on `effect/ui/kit`.

The library is **kit-first**. The **look** is coss ui's: on the screen, a
component is the same picture as coss's. Everything under the look is the
kit's: its elements and tags, its ARIA, its focus and keyboard handling, its
placement of popups, its state. A port is the kit's component, called as the
kit means it to be called, wearing coss's classes.

In scope are the component library and its docs site, whose guide is
[`docs/AGENTS.md`](docs/AGENTS.md). There is no CLI and no registry.

## Sources of truth

- **The look**: `node_modules/@coss/ui/src/components/<slug>.tsx`, the coss ui
  source pinned by commit in `package.json` (React + Base UI + Tailwind). It
  gives every class, `data-slot`, variant, size and default. How coss composes
  its parts is in
  `reference/apps/ui/registry/default/particles/p-<slug>-<n>.tsx`, its docs in
  `reference/apps/ui/content/docs/`. `pnpm reference` fetches that folder, at
  the same commit; git ignores it.
- **The framework**: the "Building user interfaces with `effect/ui`" section of
  `node_modules/effect/AGENTS.md`, the guides in
  `node_modules/effect/ai-docs/src/90_ui/` (`01_basics`, `03_headless`,
  `11_kit`), and the JSDoc at the top of
  `node_modules/effect/src/ui/kit/<Name>.ts`: a kit component's parts, props,
  data attributes, CSS variables and keys. That JSDoc is the kit's **public
  API**. Effect UI is new: trust only these, never memory or the web.
- **The model**: effectcn, another design on the same kit, written kit-first,
  at `/private/tmp/claude-501/s/198189885113/scratchpad/refs/effectcn/src/ui/<slug>.ts`
  with examples in `.../effectcn/src/showcase/<slug>/examples/`
  (its repository is https://github.com/Effect-TS/effectcn). Where it has
  the component, a port has its **structure**: the same kit calls, the same
  kind of helpers, the same way of animating. Its classes and its look are its
  own: take none.

## Layout

```text
src/ui/<slug>.ts             THE PRODUCT: one file per coss ui component, same slug
src/lib/cn.ts                cn(): joins classes, tailwind-merge resolves conflicts
src/lib/element.ts           styled(): data-slot + merged classes; the types of `class` and `element`
src/lib/icons.ts             the icons the components draw, as inline SVG
src/lib/popup.ts             what every popup shown in the top layer needs
src/lib/composer-*.ts        the composer's document model and editor
src/styles/globals.css       coss ui's theme tokens (light and dark), nothing else
test/parity/<slug>.test.tsx  the port beside coss's component, in real Chromium
test/parity/adapted/<slug>.json  the classes a port spells its own way, and why
test/behavior/<slug>.test.ts the port driven with real clicks and keys
test/support/parity.tsx      the parity harness (read its header)
test/support/mount.ts        mounts a stateful component for a behaviour test
docs/, test/docs/            the docs site and its tests: docs/AGENTS.md
scripts/reference.mjs        `pnpm reference`: fetches coss's pages and examples
```

Import aliases: `#ui/<slug>` and `#lib/<name>`, without `.ts`.

## Kit-first

A port holds four things, and each line of it is one of them:

1. **Classes** on the kit's parts: coss's.
2. **`data-slot`** on each element coss gives one: its classes select on
   them. The one exception is a top-layer element the kit draws beside its
   trigger (a tooltip's positioner): coss's sibling selectors
   (`[data-slot]~[data-slot]`) would count it as a control.
3. **Composition the look draws**: the icon in a select item, the close
   button in a dialog, the wrapper `<div>` coss draws around a table. Markup
   copied from coss (an SVG's attributes, an inline style coss's own source
   writes) and a `forward` that only nests a part's own markup need no test
   of their own.
4. **Options of the look**: `variant`, `size`, `class`, and what else coss's
   component takes that changes what is drawn.

What coss's own source file does (its handlers, its state, its conditions) is
part of the component and is ported. What Base UI does underneath is the
kit's job, done the kit's way.

**Earning its place.** Every `forward`, `Mount`, `.attr`, inline `style`,
extra element and private component in a port has to earn its place: take it
out, run the port's tests, and it stays out unless the picture changes
(`pixels`, or a visible `rendered` line) or the component stops working. When
the picture does change, the remedies are tried in this order, and the first
that works is the answer:

1. A **class** on the part, in coss's tokens: `align-middle`, `cursor-default`,
   `w-max`. Classes also write over what the kit sets inline: `relative!`.
2. A **selector the kit matches**: the same class, selecting on the attribute,
   state or structure the kit writes (see Classes).
3. A **prop of the kit component**, handed to the consumer as
   `<name>Defaults` (see Popups).
4. The kit's public API from a `forward` or a `Mount`: its documented
   attributes, variables and parts, nothing else. Its JSDoc says why in one
   sentence.
5. **The kit's way stands.** The test pins the difference with a comment
   naming the cause, and your report lists it as a request for the kit.

Private marks of the kit are out of reach at every step: attributes and ids
its JSDoc doesn't document, the order it writes things in, the names of its
components, nodes it adds for itself. A port that leans on one breaks with
the next release of the kit.

**Behaviour is the kit's.** Which element takes the focus when a dialog
opens, what a label's click does to a select, when a tooltip's delay starts,
what Escape closes first, whether arrow keys skip a disabled day: the kit
decides, and the port adds nothing. A component the kit doesn't have
(composer, sidebar, the segmented control's indicator, toasts sent as data)
is an ordinary Effect UI component: an `Html.component` with a Model and
past-tense messages, or a view function.

## The ui file

Port **every export** of the coss file under the **same name**, with the
options that change the look and their defaults (`className` becomes
`class`). Two kinds of coss export have no counterpart, and the JSDoc of the
nearest part names the kit's equivalent:

- an option that only passes props through to a Base UI part (`portalProps`,
  `backdropProps`, `closeProps`): the consumer sets the kit's own props, or
  draws the part itself (`showCloseButton: false` and a button on the kit's
  close part);
- a Base UI function coss re-exports as it is (a `Root`, `createHandle`): the
  consumer calls the kit's (a trigger elsewhere in the page is the kit's
  `DialogTrigger` with `popupId`).

An `element` option is for a part whose tag the caller chooses, or for a
helper that returns an inner element (a select's popup returns its list:
`element` reaches the popup). A helper whose result the caller can chain on,
or wrap in another kit part (`field.group(RadioGroupRoot(h, radioGroup))`),
needs none.

What coss hands down through React context (a group's `size` and `variant`)
is an option of each item: the caller passes it to the items.

Pick the shape by what the component is:

1. **A styled element** (coss uses a plain tag or `useRender`: Badge, Card,
   Kbd, Table...). A function of `h` that returns the builder, so the caller
   chains attributes and children: `Badge(h, { variant: "outline" }).children("New")`.
   Use `styled(element, slot, ...classes)` from `#lib/element`. Where coss
   takes a `render` prop to change the tag, take `element`:
   `Badge(h, { element: h.a.attr("href", "/x") })`.
2. **A kit view function** (Button, Input, Switch, Separator... the kit module
   says "is a view function"). Same call shape as the kit's, plus `class` and
   the coss options. It keeps no state: `checked`, `value` come in as `props`,
   changes go out as `on<Event>` options.
3. **A headless kit component the consumer composes** (Dialog, Menu, Select,
   Tabs, Accordion...). The consumer calls the kit component and gets its
   parts; export one styled helper per coss export that takes `h` and the
   parts: `DialogTitle(h, dialog).children("Settings")`. Export the parts type
   (`export type DialogParts = Component.Headless.Parts<typeof Dialog>`).
   Where coss's name is the kit component's own name and it draws an element,
   ours is `<Name>Root`. Where coss's root draws nothing, there is nothing to
   export. Re-export nothing from the kit.
4. **A kit component drawn whole** (coss hides the composition: ScrollArea).
   A function that calls the kit component itself and takes `key` and
   `children` as options, typed `C extends View.Children<Msg> = []`.
5. **A component with state of its own** (Sidebar, Composer): an
   `Html.component` with a Model and past-tense messages, plus view functions
   for its parts.

A coss part that draws several kit parts at once (coss `DialogPopup` draws
portal, backdrop, viewport, popup and close button) stays one helper: it
returns the builder the caller's children belong on and wraps the rest around
it in `.forward(...)`. A part the kit returns `undefined` for (a closed
portal) makes the helper return `undefined`, and the caller chains with `?.`.

### Classes

- Start from coss's class strings, copied **verbatim**: same tokens, same
  order, same `cn(...)` argument order, same conditions. `cva` becomes lookup
  objects: `cn(base, <variant classes in the order of cva's`variants`keys>, options.class)`.
- A class stays verbatim wherever the kit draws what it expects. Check each
  state selector coss uses (`data-checked`, `data-popup-open`,
  `data-starting-style`, `data-highlighted`, `group-data-*`, `in-data-*`,
  `has-*`, `[role=...]`, sibling and child selectors) and each variable
  (`--anchor-width`, `--available-height`, `--transform-origin`) against the
  kit's JSDoc.
- Where the kit's element needs a class coss's doesn't, **add it beside**
  coss's string, as another argument: `cn("<coss's string>", "relative!")`,
  `styled(element, slot, "cursor-[inherit] align-[1px]", "<coss's string>", options.class)`.
  The string stays verbatim and nothing is recorded.
- Where a selector in coss's string can't match what the kit draws, **adapt
  the class**: same utility, the kit's selector. The attribute is never
  added to fit the class. Each coss string a port no longer holds is recorded
  in `test/parity/adapted/<slug>.json`:
  `{ "<coss's string>": "<what the port writes instead, and why>" }`.
  `test/parity/classes.test.ts` fails on a string that is neither in the port
  nor recorded.
- A state the kit keeps on an ancestor, where Base UI writes it on the part:
  `in-aria-invalid:`, `not-in-aria-invalid:`, `in-data-disabled:`. They stack
  with other variants and need no `group` class.
- Two variants of equal specificity (`data-moved:`, `has-data-instant:`,
  `data-[side=top]:`) are ordered by Tailwind, not by the class list, and an
  `in-*:` variant adds no specificity at all. Where one must win, give it `!`
  and a test of the combination (invalid and focused, invalid and disabled,
  dark).
- Animation is coss's classes where the kit's JSDoc documents
  `data-starting-style` and `data-ending-style` for the part (Dialog,
  Popover, PreviewCard): they stay verbatim, and the kit waits for the
  transition before it removes the popup. Where it documents neither
  (Tooltip), it is CSS: `starting:` for the first frame, `data-closed:` for
  the exit, and `transition-[display,overlay] transition-discrete` with the
  same duration on the element the kit hides. See `src/ui/tooltip.ts`.
- A kit `<button>` where coss draws a `<span>` (checkbox, radio): preflight
  leaves it the browser's cursor and it stands on a line of text by its
  content box. `cursor-[inherit]` and `align-[<bottom border + padding>]`
  are the classes. See `src/ui/checkbox.ts`.
- Icons come from `#lib/icons` (lucide's exact markup): coss's `<XIcon />` is
  `XIcon(h)`. A missing icon is drawn in your file with
  `Icon(h, "name", nodes)` and named in your report.
- No CSS files, no new class names.

### Popups

- `side`, `align`, `sideOffset`, `alignOffset`, `anchor` and the collision
  options are props of the kit component. Where coss's defaults differ from
  the kit's (coss popups use `sideOffset: 4`), export them as
  `<name>Defaults` for the consumer to spread into `props`.
- The kit shows a popup in the top layer, where it is written in the
  document. It inherits the text styles around its trigger, so the element
  the kit puts in the top layer takes `popupInBody` from `#lib/popup` first
  in its classes. That element is the `portal` where the kit component has
  one (Dialog, Popover, PreviewCard) and the `positioner` where it has none
  (Tooltip): the kit's file shows which, at `layered(`. A positioner that is
  itself in the top layer also needs `overflow-visible bg-transparent`, over
  the browser's own popover styles.
- The kit's portal has no width, so an auto-width popup in it shrinks to its
  longest word: `w-max` on the positioner.
- A nested popup is drawn inside the outer popup's element, so coss's
  selectors that look up or down the tree (`in-[X:has(Y)]`, `**:data-[slot=...]`)
  match across the two. Split them by the kit's documented `data-nested`:
  see `src/ui/dialog.ts`.
- While closed, a popup with a portal is not in the document (Dialog,
  Popover, PreviewCard: the helper returns `undefined`, the caller chains
  with `?.`). One without (Tooltip, Menu, Select, Combobox) is always drawn
  and hidden: the helper is never `undefined`, and tests ask
  `checkVisibility()`.
- With a `name`, a kit Select or Combobox wraps itself and its hidden inputs
  in a boxless span, which hides it from a container that styles its direct
  children (Group, CardFooter). There the consumer leaves `name` out and
  draws a hidden input outside the container. A NumberField keeps its input
  inside its root and needs nothing.
- A popup is drawn inside whatever holds its trigger, so a selector of the
  container that looks down (`has-data-[slot=x]:`, `[&_svg]:`) sees into it.
  Select a direct child (`has-[>[data-slot=x]]:`) or leave the popup out
  (`[&_svg:not(:where(&_[popover]_*))]:`): the kit documents its popups as
  manual popovers. A selector that looks up (`in-data-[variant=card]:`) needs
  the same care for a component drawn in a popup opened from one of its own
  kind: see `src/ui/card.ts` and `src/ui/table.ts`. A CSS variable set on the
  container reaches the popup too: the consumer sets it back in the popup's
  class.
- A kit view returns one node. The consumer calls the kit component
  **around** the styled container and returns the container from its view, so
  coss's direct-child selectors (`has-[>button]`, a group's siblings) see the
  trigger. A popup with no trigger goes outside such containers.
- Several triggers for one popup: an `id` on each trigger and the kit's
  `triggerId` prop. The `id` goes through the trigger's `element`
  (`DialogTrigger(h, dialog, { element: h.button.id("edit") })`): the kit
  reads it before anything chained on the result.

### Typing notes

- `h: Html.H<Msg>` from `effect/ui/html`. Builders are immutable: every
  method returns a copy. `.class("a b")` appends and leaves the attribute out
  when there is nothing to write, `.attr(name, value | undefined)`,
  `.attrs({...})`, `.style({...})` replaces the whole inline style,
  `.on("click", message)`, `.children(...)` appends, `.forward(fn)`.
- `styled(element, slot, ...classes)` puts classes already on `element`
  first, unmerged, then the component's joined with `cn`. A `data-slot`
  already on `element` stays. An element coss gives no slot takes
  `.class(cn(...))` instead.
- What a helper with a type parameter `E` chains on the caller's element is
  typed `any` inside its body: the written return type gives the caller the
  type back (see Code style, The `element` option).
- Three React compositions, three Effect spellings:
  coss `<Badge render={<a className="x" />}>` is `Badge(h, { element: h.a.class("x") })`;
  coss `<Primitive className="x" render={<Button />}>` is
  `Button(h, { element: part, class: "x" })`; coss `<GroupText render={<Label />}>`
  is the inner helper with the outer classes as its `class`.
- A `forward` set on a builder before it goes into a part runs after the
  part's own writes; one chained after the part runs before them. The last
  `.forward` set is the outermost markup. To put a child after the caller's
  children: `.forward((node) => node.children(extra))`.
- A kit part takes a builder of a fixed tag: the kit's tag is the tag.
- `tsconfig` is strict with `exactOptionalPropertyTypes`, `noUnusedLocals`:
  optional options are `readonly x?: T | undefined`.
- Two instances of one headless kit component in one view each need a `key`.
- `buttonVariants(...)` returns the classes joined as written. `Button`
  merges through `cn`, the classes on its `element` last.

## Code style

The bar is effectcn: a file someone drops into their repository and reads
once. `badge`, `card`, `button`, `separator`, `dialog`, `tooltip` and
`scroll-area` are the models, one of each shape above.

**Order of a file.** Imports, as `pnpm lint-fix` sorts them; the `*Parts`
types; class constants and the types read off them; exports in coss's order;
coss's second names in one `export { DialogPopup as DialogContent }` at the
end, without JSDoc. A constant or a private helper that one export uses stands
right above it.

**Functions.** Every export is a `const` arrow, never an overloaded
`function`. `h: Html.H<Msg>` comes first, then the kit's parts, named after the
component in full (`dialog`), then `options`. Type parameters are `Msg`, then
`R`, `C` (children) or `E` (element). The return type is inferred, and written
only with `E` and as `string` on a `<name>Variants`. No `as` in a port, but for `as const` and a string read off
`elementAttrs`.

**Options.** Inline in the signature, on top of `ClassOption` from
`#lib/element`, and `= {}` unless one is required:

```ts
options: ClassOption & { readonly variant?: "default" | "bare" | undefined } = {}
```

An `interface` is for options that two functions take, exported only when
another file imports it. Exported types are the `*Parts` and the keys of the
lookup objects (`export type BadgeSize = keyof typeof sizes`). Read an option
where it is used: `options.size ?? "default"`, `options.loading === true`, and
`options.scrollFade !== false` for one that is on by default. A `const` is for
one read twice.

**The `element` option.** `ElementOption<...>` from `#lib/element`, in one of
three spellings:

```ts
// The helper returns the caller's element: E, and the return type written out.
export const Badge = <Msg, E extends Styleable = Html.H<Msg>["span"]>(
  h: Html.H<Msg>,
  options: VariantOptions & ElementOption<E> = {}
): ReturnType<E["attr"]> => styled(elementOr(options.element, h.span), "badge", badgeVariants(options))

// It draws the element inside what it returns: ElementOf, and `??`.
options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
styled(options.element ?? h.div, "tooltip-popup", "...", options.class)

// It wraps a kit view function with one tag: the kit's own type and `R`, passed on as it is.
options: ClassOption & ElementOption<SeparatorElement<Msg, R>> = {}
styled(KitSeparator<Msg, R>(h, { element: options.element, props: options.props }), "separator", base, options.class)
```

The default of `E` and the second argument of `elementOr` are the same tag. A
part that takes only some tags says which: `E extends Styleable<"button" | "a">`,
`Styleable<HeadingTag>`. `ElementOf<Msg, Html.ContainerTag>` is any tag that
holds children.

**Classes.** Coss's string stands in the call that uses it. It is a constant
when it is used twice, needs a comment, or a variant function takes it: `base`, then one lookup
object `as const` per option, named in the plural (`sizes`, `variants`). Every
element with a `data-slot` is written with `styled`, `options.class` last. An
element with no classes of its own (Breadcrumb, PaginationItem) writes the
caller's `class` as given, with `.attrs`. `cn`
is for classes that can conflict: fixed ones go in `.class("...")`. A
`<name>Variants` function joins with `Html.classNames`, as coss's does, and the
component merges. Its classes go on the element before `styled`, which would
merge them: `styled(h.button.class(buttonVariants({ size: "xs" })), "toast-action")`.
`popupInBody` beside a class it must lose to (`select-none`) goes through `cn`.
An option with one class per value (a sheet's `side`, a drawer's edge) is a
lookup object too, right above the part that reads it.

**Sharing.** Two ports that draw the same parts under their own slots share
them: one owns the helpers and the other calls them and gives its slot, through
`element` (which `styled` keeps) or `.attr("data-slot", ...)` on the result, as
`context-menu` does with `menu`. A coss name that is another port's function is
in the closing export: `export { DialogPortal as SheetPortal }`. A `*Parts`
type that would only copy the kit's exported one is imported from the kit.
`<name>Defaults` stands where coss has the root component. A `src/lib` file
that isn't a port follows the kit's source: a module comment above the
imports, closures inside a mount, no divider comments.

**JSDoc.** On an export whose name doesn't say it all: what it is, how to call
it, and the one thing a caller would get wrong, in at most two short
paragraphs. Plain present tense, one example in backticks where the call isn't
obvious. A title, a description or a second name needs none. An option gets a
line when its name and type leave a question (its default, its unit). Never
React, Base UI, coss, the tests, "the design's source" or what the code was.
A `//` comment says why a line is there, never what it does.

**Fat.** Take out: an option no test or component uses; an interface, alias
or helper used once; an option set to what the kit defaults to; a check for
what the types exclude; a copy of a type or function the kit, `Html` or
`#lib` exports; the same advice in the JSDoc of two parts. When parts differ
only in slot and classes, five or more come from one private arrow, as
`cardPart` in `src/ui/card.ts`; fewer are written out.

## The parity test: `test/parity/<slug>.test.tsx`

`parity({ reference, effect, ... })` renders the coss React tree and the port
in headless Chromium under one Tailwind stylesheet, photographs each, and
compares. Read the header of `test/support/parity.tsx` first. Every test ends
with:

```ts
expect(result.pixels).toEqual([]) // the two screenshots: the same picture
expect(result.rendered).toEqual([]) // computed styles and boxes of the elements that stand for each other
```

- **`pixels` is always `[]`.** It compares the whole viewport, top layer
  included. An edge smoothed differently counts as the same edge, and an
  element less than a pixel from the reference's is lined up first (the kit
  places popups on whole pixels). When it isn't empty, call
  `await result.saveShots("name")` before the assertion, run the test, and
  **look** at `__shots__/name-{reference,effect,diff}.png` with the Read tool:
  the diff shows in red what differs. Take the call out afterwards.
- **`rendered`** pairs elements by position where the two trees agree and by
  `data-slot` where they part, and lists every computed style and box that
  differs. It is `[]`, or pinned with `toMatchInlineSnapshot` when every line
  is something a user cannot see and the kit owns: its tag's own defaults
  (`appearance`, `text-align` of a `<button>`), the way it writes a position
  (`inset` for `top` and `left`), a variable it doesn't set. A comment above
  the snapshot says which. A size, colour, radius, spacing or font that
  differs is fixed in the port.
- A **`box`** line is a real difference: `pixels` forgives a single pixel,
  so `rendered` is what catches an element one pixel out of place. Find its
  cause before anything else. It is pinned only for an element that draws
  nothing itself (the kit's positioner, whose padding is the `sideOffset`).
- A snapshot never holds `… and N more`: `rendered` stops at 40 lines. Split
  the case.
- The two sides are the same page: the same wrapper, the same classes on
  it, the trigger in the same place. Put a popup's trigger in the middle of a
  tall box (`flex h-96 items-center justify-center`) so no side flips on
  either side. Most cases need neither `scope` nor `unwrap`.
- The test page is an app's: `<body>` has the theme's background and text
  colour, and `--font-sans` and `--font-mono` are Arial and Courier New. For
  the dark theme put `dark` on `document.documentElement` (coss's popups are
  at the end of `<body>`) and take it off in `afterEach`.
- To see that a class earns its place, take it out and count the failures.
  A pinned `rendered` snapshot failing alone doesn't prove the picture
  changed.
- Cover **every export, every variant, every size, every option and every
  state**: closed and open, unchecked/checked/indeterminate, disabled,
  invalid, hovered, focused, each side and alignment of a popup, with and
  without optional parts, light and dark, and a popup whose trigger sits in
  text styled another way (`font-mono uppercase whitespace-nowrap`). One `it`
  per case. Use the coss docs' own compositions as the cases. Reference trees
  import from `@coss/ui/components/<slug>`, aliased `Coss*`.
- State is set by props on both sides (`open`, `defaultOpen`, `checked`), or
  by `interact: (body) => ...` for what only an interaction reaches (hover,
  focus, typing). Query by `data-slot`: it is the same on both sides.
- `scope` narrows `rendered` to subtrees; `pixels` always sees the whole page.
- `rendered` leaves out what nobody can see: an element hidden on both sides
  (a closed popup both keep in the page), an `anchor-name`, the width of an
  outline neither side draws. A filter of your own over `rendered` is never
  the answer: assert it whole or pin it.
- The Effect side's message type is `never`: pass no `onPress`, and `onEmit`
  handlers that return `undefined`.
- `result.design` and `result.deviations` list class and attribute
  differences. They are there to read while debugging and are never asserted.

## The behaviour test: `test/behavior/<slug>.test.ts`

For every interactive component: a small real `Html.component` with a Model
and messages, mounted with `mount()` from `test/support/mount.ts`, driven with
`userEvent` from `vitest/browser` (trusted clicks, hovers and keys), asserting
what a user would see: it opens, selects, toggles, closes on Escape, moves
with the arrow keys, is laid out (non-zero box, next to its anchor), submits
its value in a form. Messages are past-tense facts (`ToggledNotifications`,
`RequestedOpenDialog`), never `Set*`.

It tests the port: the classes do their work on the kit (a transition runs
on open and on close, the element is gone when it ends), the parts are wired
to the right kit parts, the coss options change what they should. How the
kit itself behaves is the kit's to test.

Animation: `mount(component, props, { motion: true })` turns transitions on.
Attach `transitionrun` listeners before opening, and call a popup at rest
only when `getAnimations()` is empty. Don't sample frames.

## Notes on tests

- The harness parks the mouse before every render. Inside one `interact`,
  the pointer is still where the first side left it: hover another element
  first, then the target.
- Never wait a fixed time. Wait for a condition (`expect.poll`, a
  `MutationObserver`).
- In `interact` the reference runs inside React's `act`: its effects and
  state flush only when `interact` returns. What shows up later is waited for
  with `until: (body) => ...`, which both sides must meet before the picture.
- `toMatchInlineSnapshot` in a loop or `it.each` works only when every
  iteration gives the same text. Otherwise one `it` per case around a helper.
- `userEvent.click` waits on `aria-disabled="true"`: pass `{ force: true }`.
  `cdp()` from `vitest/browser` sends held presses and slow drags.
  `page.viewport(width, height)` covers `sm:` layouts: reset it in
  `afterEach` and wait for the resize to pass.
- JSX text such as `${price}` is two React text nodes and shapes 1/64px
  apart from one string: write a template literal in the reference tree.
- A right-to-left reference needs Base UI's `DirectionProvider` as well as
  `dir="rtl"`.
- Hidden inputs are dropped by the harness: check form values through
  `FormData` in a behaviour test.
- Icons that only the examples use are drawn in the test with
  `Icon(h, "name", nodes)`.
- Two adjacent text nodes that coss's own component renders are joined with
  `interact: (body) => body.normalize()`.
- `classes.test.ts` counts every quoted string of coss's source, attribute
  names included: an attribute the port doesn't write is recorded in
  `adapted/<slug>.json` like a class.
  It finds a string in a comment of the port too, so a shorter JSDoc can
  uncover one: record it, and don't word a comment to hold it.
- Console output of a passing browser test: `--silent=false --reporter=verbose`.

## Checking

```sh
pnpm typecheck                                     # src strictly, then the tests; fix only your own files' errors
pnpm exec vitest run test/parity/<slug>.test.tsx   # to write snapshots, add -u as the LAST argument
pnpm exec vitest run test/behavior/<slug>.test.ts
pnpm exec vitest run test/parity/classes.test.ts
```

`-u` goes last: `vitest run -u <path>` reads the path as the flag's value,
runs the whole suite and fills in everyone's empty snapshots. Never run the
whole suite with `-u`.

Run `pnpm` only in this folder. In a copy of the project whose
`node_modules` is a link, pnpm follows the link and reinstalls this folder's
packages under everyone's running tests. A file other people's tests load
(`src/lib/*`, a component others draw) is never left broken or half-changed
between two of your commands: make the change whole, or try it in a copy
made with `cp -Rc` (its own `node_modules`, run with
`node node_modules/vitest/vitest.mjs`).

Other people work in this tree at the same time. Edit only your own
`src/ui/<slug>.ts`, `test/parity/adapted/<slug>.json` and test files. If a
shared file (`src/lib/*`, `test/support/*`, `src/styles/*`, another
component) needs a change, or the harness reports something wrongly, say
exactly what and why in your report instead of editing it. A Vite "optimized
dependencies changed, reloading" failure is another run's cache write: run
again.
