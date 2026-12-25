# The docs site

coss ui's docs for this library, drawn with its components in Effect UI. The
root `AGENTS.md` holds here too: its code style, and kit-first (the look is
coss's, the behaviour the kit's). A page is ported by writing its Markdown
file, its particles, its snippets and its behaviour test. Nothing else changes.

coss's docs are in `reference/apps/ui`, which `pnpm reference` fetches once.

## Layout

```text
content/<group>/<slug>.md       a page, at coss's address: components/kbd.md is /docs/components/kbd
content/<group>/meta.json       the group's title and the order of its pages
src/particles/p-<slug>-<n>.ts   an example, under coss's name for it
src/snippets/<slug>.ts          the TypeScript a page shows outside an example (a second file is <slug>-<part>.ts)
src/components/                 the chrome; PageContent.ts draws each Markdown element
src/lib/elements.ts             the elements a page can use, with their attributes
src/lib/example.ts              what a particle exports, and the component each is drawn in
src/styles.css                  the fonts and their stand-ins, and coss's CSS for the code blocks and the steps
public/_headers                 how long Cloudflare lets a browser keep each file
plugin/                         compiles the pages, highlights the code, preloads the fonts, writes the static HTML
../test/docs/particles.test.tsx each particle beside coss's, as pictures: at rest, then opened, hovered, typed in, submitted
../test/docs/particles-phone.test.tsx the same at rest, on a touch screen 390 wide
../test/docs/compare.tsx        what the two share: the frame, the fixed day, the comparison
../test/docs/differences.json   the pictures that can't be the same, and why
../test/docs/<slug>.test.ts     the examples with state, driven with clicks and keys
../test/docs/steady.test.ts     what each frame shows across a click: one change, and no page without its content
../test/docs/pages.test.ts      every page: it draws, its links lead somewhere, it links to what coss's links to, its ids are its own
../test/docs/fonts.test.ts      the fonts' stand-ins are as wide and high as the fonts, and the built page preloads them
../scripts/look.mjs             a page beside coss's live one
```

The sidebar, the search and the previous and next links come from the content
folder. `meta.json` lists every page of coss's, and one whose file doesn't exist
is left out: leave it as it is. A file it doesn't list fails the build.

## Porting a page

`button` (examples mostly without state) and `dialog` (all with state) are the
models. The steps, in order:

1. **Read** `reference/apps/ui/content/docs/components/<slug>.mdx`, the
   particles it shows
   (`reference/apps/ui/registry/default/particles/p-<slug>-<n>.tsx`),
   `src/ui/<slug>.ts`, and the JSDoc at the top of the kit's module.
   `test/parity/<slug>.test.tsx` and `test/behavior/<slug>.test.ts` often hold
   the example already. _You have the list of the page's examples, and which of
   them have state._
2. **Write the particles.** _`pnpm typecheck` names none of your files._
3. **Compare them with coss's.** _This passes, with a mouse and on a phone:_
   `caffeinate -i pnpm exec vitest run test/docs/particles -t "p-<slug>-\d"`
4. **Write the page and its snippets.** _These pass, the first for your page's
   frames:_
   `caffeinate -i pnpm exec vitest run test/docs/particles.test.tsx -t "in the frame"` and
   `caffeinate -i pnpm exec vitest run test/docs/pages.test.ts -t "/docs/components/<slug> "`
   (the space keeps `input` from running `input-group`).
5. **Write the behaviour cases**, unless no example has state. _One for each that
   has passes:_
   `caffeinate -i pnpm exec vitest run test/docs/<slug>.test.ts`
6. **Look at it beside coss's:** `pnpm docs:look <slug>`. It prints the headings
   and frames that differ, and writes the pages side by side, coss's on the
   left, the Examples included. Look at the sections at 1440 light and 390 dark
   at least.
   _Every difference is text that had to change, or in your report._
7. **Finish:** format your own files only (`pnpm exec oxlint --fix <files>`, then
   `pnpm exec dprint fmt <files>`: `pnpm lint-fix` rewrites the files other
   people have open), then `pnpm typecheck && pnpm lint` and `pnpm docs:build`.
   _Neither names a file of yours._ The build fails when an example fails while
   its page is written as static HTML, and names both.

Others may be at work on other pages. Run the tests for your page only, and leave
the whole suite to whoever coordinates. An error in a file that isn't yours is
someone's work in progress: run again later.
You share one file, `differences.json`: add your lines, touch no other.
A particle belongs to the page its name says. When your page shows another
page's, it is that page's to change.

**A defect in a component.** On the page of that component, fix it in
`src/ui/<slug>.ts` as the root `AGENTS.md` says, with a case in its parity or
behaviour test, and run both. In any other component, in `src/lib`, or in the
site itself, leave the file alone and report what is wrong, where, and what
shows it.

**What the comparison doesn't open.** It uses the first trigger, the first input
and the first form of an example. What a second trigger opens, a submenu, and
what is inside a popup once it is open, are yours to open and look at beside
coss's live page: a short Playwright script in the scratch folder does it.

**What it costs.** A static example is one expression: the eighteen of `button`
took less than one dialog. One with state is 30 to 150 lines, and most of the
work of a page is there and in the text of its API reference. The behaviour cases
take about as long as one more example. Every check above
takes under ten seconds, or a second for each example. Only the whole suite is
slow (several minutes).

## A particle

It exports `Particle`, and imports only `#ui`, `#lib` and `effect`. The reader
sees the file as it is under **Code**: the shortest correct way to use the
component, with nothing in it for the tests or the site.

**Without state**, it is a view function (`p-button-16.ts`):

```ts
export const Particle = <Msg>(h: Html.H<Msg>) => Button(h).children("Button")
```

**With state**, it is an `Html.component` without props (`p-dialog-1.ts`), named
`"Particle"`, whose messages are `ParticleMessage`. The names inside say what the
example is about: `RequestedOpenDialog`, `SubmittedProfileForm`. An example has
state when a control in it has a value that changes, or something opens.

The site draws each in a component of its own, so two examples on a page share
no state and need no `key`. Inside one, two kit components of the same kind need
one, as anywhere. An `id` you write is on the page with every other example's:
name it after the particle (`p-field-1-email`).

The pages are also drawn on the server, so `init` and `view` never read
`window`, the clock or a random number.

An example may rely on what an app draws once around everything: the toast
providers, which `App.ts` and the comparison both draw. Its behaviour test
mounts it under one: `test/docs/toast.test.ts`.

A link in an example leads to a page of this site, or nowhere with a `#`.

| coss's example has                                | ours has                                                                                      |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `defaultOpen`, `defaultValue={["3"]}`, `useState` | a field of the Model, with that value in `init`                                               |
| `defaultValue` on a text field                    | the `value` attribute, and no message for each key: `p-dialog-1`                              |
| `defaultValue` on a textarea                      | `props: { value }` and `onUpdate`: a `value` attribute leaves a textarea empty                |
| `value` and `onChange`                            | `props: { value }` and `onUpdate`: `p-dialog-4`                                               |
| a form that does nothing                          | `Form`, whose `Submitted` stores the values and closes or answers                             |
| a button without a handler                        | a button without `onPress`. In a popup, the part that closes it, as `element`: `p-dialog-5`   |
| `setTimeout`, `fetch`, a hook                     | a `Command` that ends in a message: `p-button-41`                                             |
| `render={<Button />}`                             | `Button(h, { element: DialogTrigger(h, dialog) })`                                            |
| a fragment                                        | one `h.div` around the parts                                                                  |
| a kit event it has no use for                     | `Settled: () => undefined`: `onEmit` names every event                                        |
| zod                                               | `Schema`, or `Validation` from `effect/ui`                                                    |
| date-fns                                          | `DateTime` from `effect`, or `Intl`                                                           |
| TanStack Table                                    | an array, sorted and filtered in the `view`                                                   |
| a lucide icon `#lib/icons` has                    | that one, `PlusIcon(h)`                                                                       |
| any other icon                                    | `Icon(h, "download", [...])`, with the shapes from `node_modules/lucide-react/dist/esm/icons` |
| a photo of Unsplash                               | the same URL, so the code works where it is pasted. The tests answer it without the network   |
| text about React or Base UI                       | text that is true here, and a line in `differences.json`                                      |

### The comparison

The check draws coss's particle and ours in the preview frame, in the light
theme, on March 18, 2026. Each picture has a name:

| Picture               | What it shows                                                               |
| --------------------- | --------------------------------------------------------------------------- |
| `p-menu-3`            | as first drawn, at 1280 wide with a mouse                                   |
| `p-menu-3 open`       | after a click on the first thing that opens                                 |
| `p-menu-3 hovered`    | with the mouse on the first trigger of a tooltip or a preview card          |
| `p-menu-3 typed`      | with "a" in the first autocomplete or combobox input, or "@" in a composer  |
| `p-menu-3 submitted`  | after a submit of the first form, as it stands                              |
| `p-menu-3 on a phone` | as first drawn, on a touch screen 390 wide. A line for `p-menu-3` covers it |

Only a phone shows the `pointer-coarse:` classes. A child in a `contents` wrapper,
or without a box, misses the ones its group gives it (`p-toolbar-1`).

When the pictures differ it writes
`__shots__/<name>-{reference,effect,diff}.png`: look at the diff, in red, with
the Read tool. Then, in this order: fix the particle; fix or report the component
(above); or, when it can't be the same, name the picture in `differences.json`
with the reason in a sentence. Three reasons are good: text that had to change, a
difference that `test/parity/<slug>.test.tsx` already pins, and behaviour that is
the kit's or Effect UI's own (where the focus goes after a submit). A picture
listed there that is the same after all fails.

### The behaviour test

`test/docs/<slug>.test.ts`, on the model of `dialog.test.ts`: mount the particle
with `mount()` from `test/support/mount.ts`, use it as a reader would, with
`userEvent` and `page.getByRole`, and assert what they see. One case for each
example with state, for what that example is there to show (the nested dialog
closes first), named after it: `p-dialog-3: Escape closes the nested dialog first`.
Names in `getByRole` match whole, and so does the text in `toHaveTextContent`. Don't repeat what `test/behavior/<slug>.test.ts`
covers. A test of an example with photos calls `commands.drawPhotos()` first, which
answers them without the network.

## A page

The frontmatter is `title`, `description` and `kit`, the module of `effect/ui/kit`
the component is built on (`kit: Dialog`), which gives the "API Reference"
button. Leave `kit` out when there is none. Keep coss's sections, headings and
examples, in coss's order. Rewrite each sentence that isn't true of this library,
and keep each that is:

| coss has                                        | here                                                                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| the installation tabs, CLI and manual           | `::Installation{name="<slug>"}`: nothing to write                                        |
| CSS variables to add during the installation    | nothing: the theme has them                                                              |
| a usage snippet                                 | the same in Effect UI. With state, the call, then the `update` that answers it: `dialog` |
| "Alias for `Dialog.Title` from Base UI"         | what the part is, and what a caller would get wrong                                      |
| a link to Base UI, "API reference" included     | the `kit` button; in a sentence, the name of the kit's component                         |
| a prop table                                    | the options of the file in `src/ui`, read there. "Prop" becomes "Option"                 |
| `className`                                     | `class`, said once above the parts instead of in each table                              |
| the `render` prop                               | the `element` option                                                                     |
| `open`, `onOpenChange`, `defaultValue`          | a field of the Model, and the component's events (`onEmit`)                              |
| an export or prop the library doesn't have      | no heading and no row. What to do instead goes under the nearest part                    |
| "Comparing with shadcn", "Migrating from Radix" | nothing: leave the section out                                                           |
| a React hook                                    | nothing, or the kit's or Effect UI's own way in a sentence                               |
| a changelog                                     | nothing: it is coss's                                                                    |
| a link to one of its pages                      | the same link, once in the page at least. One we don't have (skills, hooks): no link     |

The words are plain and in the present tense, as in `button.md` and `dialog.md`.

### Markdown

Headings have two to four `#`; the title is the only first level. A heading's
anchor is its text in lower case with dashes. Links to other pages are
`/docs/...`. Fences are `bash`, `css`, `diff`, `html`, `json` or `text`, with
`title="src/app.css"` for a caption. An `npm install` command gets a tab for each
package manager. HTML and JSX aren't drawn. In a table, write `\|` for `|`.

### Elements

Each stands on a line of its own.

- `::ComponentPreview{name="p-kbd-1"}`: an example and its code. `class` is
  `meta.className` in `reference/apps/ui/registry/registry-particles.ts`, and
  `align` the `align` of coss's page (`start`, `end`, or none). A `className` on
  coss's page is left out: it matches nothing there.
  The `class` goes with the particle: a page that shows another page's repeats it.
- `::Installation{name="kbd"}`: the installation tabs. For a page about several
  components, `name="calendar popover button"`.
- `::Snippet{name="kbd#single-key"}`: a region of `src/snippets/kbd.ts`, or the
  whole file without `#`. `title` is a caption.
- `::ComponentSource{file="src/lib/cn.ts"}`: a file of the library, collapsed.
- `::CopyCommand{name="kbd"}`: the command that copies a component, on its own.
- `:::Alert` ... `:::`: a note with an info icon.
- `:::WrappedTables` ... `:::`: tables whose cells wrap, where coss's page has
  `[&_td]:whitespace-normal`. A cell is on one line otherwise, and the table scrolls.

### Snippets

TypeScript is never written in the Markdown: a `ts` fence fails the build. A
snippet is a region of a file that `pnpm typecheck` checks:

```ts
export const singleKey = <Msg>(h: Html.H<Msg>) =>
  // #region single-key
  Kbd(h).children("K")
// #endregion
```

The region is shown without its common indentation. Wrap it in an export, so it
has an `h` and counts as used, or in an `Html.component` when it needs a `model`:
`src/snippets/dialog.ts`.

## The chrome

Ported from coss's `app/`, `components/` and `mdx-components.tsx`, and from
`node_modules/@coss/ui/src/shared/`, with the classes verbatim. A class that isn't
in coss's source has a comment or serves a difference of the content. `App.ts`
holds the route and the choices made in the tabs (package manager, installation);
each page is a lazy component made by `components/DocsPage.ts`. A page that is
gone to is drawn once its code is there, and the one before stays until then; the
links pointed at, the first match of the search, and the pages before and after,
load ahead (`lib/preload.ts`). `mount.ts` mounts the site, for the browser and
for the tests, and has the fibers that are waiting finish before each frame is
painted, so what a component measures never moves a page that is already shown.
The site has its own name and no logo, product links, star counter or analytics
of coss's.

`pnpm docs:dev` serves the site as you write, `pnpm docs:build && pnpm docs:preview`
as it is deployed. Stop either before you finish.
