import { Button as CossButton } from "@coss/ui/components/button"
import {
  Command as CossCommand,
  CommandCollection as CossCommandCollection,
  CommandCreateHandle as CossCommandCreateHandle,
  CommandDialog as CossCommandDialog,
  CommandDialogBackdrop as CossCommandDialogBackdrop,
  CommandDialogPopup as CossCommandDialogPopup,
  CommandDialogPortal as CossCommandDialogPortal,
  CommandDialogPrimitive as CossCommandDialogPrimitive,
  CommandDialogTrigger as CossCommandDialogTrigger,
  CommandDialogViewport as CossCommandDialogViewport,
  CommandEmpty as CossCommandEmpty,
  CommandFooter as CossCommandFooter,
  CommandGroup as CossCommandGroup,
  CommandGroupLabel as CossCommandGroupLabel,
  CommandInput as CossCommandInput,
  CommandItem as CossCommandItem,
  CommandList as CossCommandList,
  CommandPanel as CossCommandPanel,
  CommandSeparator as CossCommandSeparator,
  CommandShortcut as CossCommandShortcut
} from "@coss/ui/components/command"
import { EmptyMedia as CossEmptyMedia } from "@coss/ui/components/empty"
import { Kbd as CossKbd, KbdGroup as CossKbdGroup } from "@coss/ui/components/kbd"
import { ScrollArea as CossScrollArea } from "@coss/ui/components/scroll-area"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Autocomplete, type AutocompleteProps, Dialog, type DialogProps } from "effect/ui/kit"
import {
  ArrowDownIcon as CossArrowDownIcon,
  ArrowLeftIcon as CossArrowLeftIcon,
  ArrowUpIcon as CossArrowUpIcon,
  CornerDownLeftIcon as CossCornerDownLeftIcon,
  SearchIcon as CossSearchIcon,
  SparklesIcon as CossSparklesIcon
} from "lucide-react"
import { type ComponentProps, Fragment, type ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { ArrowDownIcon, CornerDownLeftIcon, Icon, SearchIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  CommandCreateHandle,
  commandDefaults,
  CommandDialogBackdrop,
  type CommandDialogParts,
  CommandDialogPopup,
  CommandDialogPortal,
  CommandDialogTrigger,
  CommandDialogViewport,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  type CommandInputOptions,
  CommandItem,
  CommandList,
  CommandPanel,
  type CommandParts,
  CommandSeparator,
  CommandShortcut
} from "#ui/command"
import { EmptyMedia } from "#ui/empty"
import { Kbd, KbdGroup } from "#ui/kbd"
import { ScrollArea } from "#ui/scroll-area"
import { parity } from "../support/parity.tsx"

interface Item {
  readonly label: string
  readonly value: string
  readonly shortcut?: string
  readonly disabled?: boolean
}
interface Group {
  readonly value: string
  readonly items: ReadonlyArray<Item>
}

const groupedItems: ReadonlyArray<Group> = [
  {
    items: [
      { label: "Linear", shortcut: "⌘L", value: "linear" },
      { label: "Figma", shortcut: "⌘F", value: "figma" },
      { label: "Slack", shortcut: "⌘S", value: "slack" },
      { label: "YouTube", shortcut: "⌘Y", value: "youtube" },
      { label: "Raycast", shortcut: "⌘R", value: "raycast" }
    ],
    value: "Suggestions"
  },
  {
    items: [
      { label: "Clipboard History", shortcut: "⌘⇧C", value: "clipboard-history" },
      { label: "Import Extension", shortcut: "⌘I", value: "import-extension" },
      { label: "Create Snippet", shortcut: "⌘N", value: "create-snippet" },
      { label: "System Preferences", shortcut: "⌘,", value: "system-preferences" },
      { label: "Window Management", shortcut: "⌘⇧W", value: "window-management" }
    ],
    value: "Commands"
  }
]
const flat: ReadonlyArray<Item> = [
  { label: "Linear", value: "linear" },
  { label: "Figma", value: "figma" },
  { label: "Slack", value: "slack" }
]
const shortcuts = new Map(groupedItems.flatMap((group) => group.items.map((item) => [item.value, item.shortcut])))
const kitItems = groupedItems.flatMap((group) =>
  group.items.map(({ label, value }) => ({ group: group.value, label, value }))
)

const ArrowUpIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]])
const ArrowLeftIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "arrow-left", [["path", { d: "m12 19-7-7 7-7" }], ["path", { d: "M19 12H5" }]])
const SparklesIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "sparkles", [
    ["path", {
      d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
    }],
    ["path", { d: "M20 2v4" }],
    ["path", { d: "M22 4h-4" }],
    ["circle", { cx: "4", cy: "20", r: "2" }]
  ], { class: "size-4 sm:size-3.5" })

const ignoreDialog = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }
const ignore = { ...ignoreDialog, Highlighted: () => undefined, Updated: () => undefined }

// Base UI moves the dialog to a portal at the end of <body>. The kit shows it in the top layer, in place.
const scope = ["[data-slot=command-dialog-backdrop]", "[data-slot=command-dialog-viewport]"]

// What every palette pins, all of it the kit's: `data-combobox-item`, its bookkeeping, `aria-modal` on the dialog, the
// highlighted command named on the input alone, and the scroll area's `scrollbar-width` and corner fallback, which
// change nothing. `autofocus` is how its dialog finds the input: React focuses an `autoFocus` input itself, and writes
// the attribute only in served HTML.
// Base UI marks a live region's first text with an invisible word joiner for 200ms, so it is announced.
const settled = async (body: HTMLElement, highlights = true) => {
  await vi.waitFor(() => expect(body.textContent).not.toContain("\u2060"))
  // Both sides highlight the first command, Base UI an effect later.
  await vi.waitFor(() => {
    const items = body.querySelectorAll("[data-slot=command-item]")
    expect(body.querySelectorAll("[data-slot=command-item][data-highlighted]")).toHaveLength(
      highlights && items.length > 0 ? 1 : 0
    )
  })
}

const cossFooter = (
  <CossCommandFooter>
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <CossKbdGroup>
          <CossKbd>
            <CossArrowUpIcon />
          </CossKbd>
          <CossKbd>
            <CossArrowDownIcon />
          </CossKbd>
        </CossKbdGroup>
        <span>Navigate</span>
      </div>
      <div className="flex items-center gap-2">
        <CossKbd>
          <CossCornerDownLeftIcon />
        </CossKbd>
        <span>Open</span>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <CossKbd>Esc</CossKbd>
      <span>Close</span>
    </div>
  </CossCommandFooter>
)
const footer = (h: Html.H<never>) =>
  CommandFooter(h).children(
    h.div.class("flex items-center gap-4").children(
      h.div.class("flex items-center gap-2").children(
        KbdGroup(h).children(Kbd(h).children(ArrowUpIcon(h)), Kbd(h).children(ArrowDownIcon(h))),
        h.span.children("Navigate")
      ),
      h.div.class("flex items-center gap-2").children(
        Kbd(h).children(CornerDownLeftIcon(h)),
        h.span.children("Open")
      )
    ),
    h.div.class("flex items-center gap-2").children(Kbd(h).children("Esc"), h.span.children("Close"))
  )

const cossGroups = (
  <CossCommandList>
    {(group: Group) => (
      <Fragment key={group.value}>
        <CossCommandGroup items={group.items}>
          <CossCommandGroupLabel>{group.value}</CossCommandGroupLabel>
          <CossCommandCollection>
            {(item: Item) => (
              <CossCommandItem key={item.value} value={item}>
                <span className="flex-1">{item.label}</span>
                {item.shortcut && <CossCommandShortcut>{item.shortcut}</CossCommandShortcut>}
              </CossCommandItem>
            )}
          </CossCommandCollection>
        </CossCommandGroup>
        <CossCommandSeparator />
      </Fragment>
    )}
  </CossCommandList>
)
const groups = (h: Html.H<never>, command: CommandParts) =>
  CommandList(h, command, {
    children: command.groups.flatMap((group) => [
      CommandGroup(h, command, { group: group.key! }).children(
        CommandGroupLabel(h, command, { group: group.key! }).children(group.key),
        group.items.map((item) =>
          CommandItem(h, command, { value: item.value }).children(
            h.span.class("flex-1").children(item.label),
            CommandShortcut(h).children(shortcuts.get(item.value))
          )
        )
      ),
      CommandSeparator(h, command)
    ])
  })

const cossFlatList = (
  <CossCommandList>
    {(item: Item) => <CossCommandItem key={item.value} value={item}>{item.label}</CossCommandItem>}
  </CossCommandList>
)
const flatList = (h: Html.H<never>, command: CommandParts) =>
  CommandList(h, command, {
    children: command.items.map((item) => CommandItem(h, command, { value: item.value }).children(item.label))
  })

// The popup is drawn inside this on the Effect side alone, as in a styled heading, cell or addon: none of it may reach it.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

interface PaletteCase {
  readonly root?: Omit<ComponentProps<typeof CossCommand>, "items" | "children">
  readonly props?: Partial<AutocompleteProps>
  readonly footer?: boolean
  readonly highlights?: boolean
  readonly interact?: (body: HTMLElement) => Promise<void>
}

// The palette of the coss docs, open.
const palette = (c: PaletteCase = {}) =>
  parity({
    reference: (
      <CossCommandDialog open>
        <CossCommandDialogPopup aria-label="Command palette">
          <CossCommand items={groupedItems} {...c.root as object}>
            <CossCommandInput placeholder="Search for apps and commands..." />
            <CossCommandPanel>
              <CossCommandEmpty>No results found.</CossCommandEmpty>
              {cossGroups}
            </CossCommandPanel>
            {c.footer !== false && cossFooter}
          </CossCommand>
        </CossCommandDialogPopup>
      </CossCommandDialog>
    ),
    effect: (h) =>
      Dialog(h, {
        props: { open: true },
        onEmit: ignoreDialog,
        view: (dialog) =>
          Autocomplete(h, {
            props: { ...commandDefaults, items: kitItems, value: "", ...c.props },
            onEmit: ignore,
            view: (command) =>
              h.div.children(
                CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(
                  CommandInput(h, command).attr("placeholder", "Search for apps and commands..."),
                  CommandPanel(h).children(
                    CommandEmpty(h, command).children("No results found."),
                    groups(h, command)
                  ),
                  c.footer !== false && footer(h)
                )
              )
          })
      }),
    interact: async (body) => {
      await settled(body, c.highlights)
      await c.interact?.(body)
    },
    scope
  })

const pressKeys = (keys: string, highlighted: string) => async (body: HTMLElement) => {
  await vi.waitFor(() => expect(body.querySelector("[data-slot=autocomplete-input]")).toBe(document.activeElement))
  await userEvent.keyboard(keys)
  await vi.waitFor(() =>
    expect(body.querySelector("[data-slot=command-item][data-highlighted] > span")?.textContent).toBe(highlighted)
  )
}

describe("command palette", () => {
  afterEach(async () => {
    await page.viewport(1280, 720)
    document.documentElement.classList.remove("dark")
  })

  it("the coss docs' palette", async () => {
    const result = await palette()
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("without a footer: the panel takes the popup's bottom corners", async () => {
    const result = await palette({ footer: false })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("filtered: one group is left, its separator hidden", async () => {
    const result = await palette({ props: { value: "fig" }, root: { value: "fig" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group > command-item: data-combobox-item (absent) is "figma"",
      ]
    `)
  })

  it("no match: the empty message", async () => {
    const result = await palette({ props: { value: "zzz" }, root: { value: "zzz" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("no match, without a footer", async () => {
    const result = await palette({ footer: false, props: { value: "zzz" }, root: { value: "zzz" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("arrow keys move the highlight", async () => {
    const result = await palette({ interact: pressKeys("{ArrowDown}{ArrowDown}", "Slack") })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("arrow up from the first command wraps to the last, and scrolls to it", async () => {
    const result = await palette({ interact: pressKeys("{ArrowUp}", "Window Management") })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("the pointer moves the highlight", async () => {
    const result = await palette({
      interact: async (body) => {
        const items = body.querySelectorAll<HTMLElement>("[data-slot=command-item]")
        const item = items[3]!
        // The pointer may already be there, from the other side of the comparison.
        await userEvent.hover(items[1]!)
        await userEvent.hover(item)
        await vi.waitFor(() => expect(item.hasAttribute("data-highlighted")).toBe(true))
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("autoHighlight off: no command is highlighted", async () => {
    const result = await palette({ highlights: false, props: { autoHighlight: false }, root: { autoHighlight: false } })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("on a small screen", async () => {
    await page.viewport(390, 640)
    const result = await palette()
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("dark", async () => {
    document.documentElement.classList.add("dark")
    const result = await palette()
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })
})

// A palette drawn in the page, as the kit's `inline` autocomplete.
const inPage = (
  reference: ReactNode,
  effect: (h: Html.H<never>, command: CommandParts) => View.Children<never>,
  options: {
    readonly items?: ReadonlyArray<Item>
    readonly root?: PaletteCase["root"]
    readonly props?: Partial<AutocompleteProps>
  } = {}
) =>
  parity({
    reference: (
      <div className="flex w-96 flex-col">
        <CossCommand items={options.items ?? flat} {...options.root as object}>{reference}</CossCommand>
      </div>
    ),
    effect: (h) =>
      Autocomplete(h, {
        props: {
          ...commandDefaults,
          items: (options.items ?? flat).map(({ disabled, label, value }) => ({ disabled, label, value })),
          value: "",
          ...options.props
        },
        onEmit: ignore,
        view: (command) => h.div.class("flex w-96 flex-col").children(effect(h, command))
      }),
    interact: (body) => settled(body)
  })

describe("command parts", () => {
  it("a flat list, without a panel", async () => {
    const result = await inPage(
      <>
        <CossCommandInput placeholder="Search..." />
        <CossCommandEmpty>No results found.</CossCommandEmpty>
        {cossFlatList}
      </>,
      (h, command) => [
        CommandInput(h, command).attr("placeholder", "Search..."),
        CommandEmpty(h, command).children("No results found."),
        flatList(h, command)
      ]
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("every part with a class of its own, and a disabled command", async () => {
    const items = [{ label: "Linear", value: "linear" }, { disabled: true, label: "Figma", value: "figma" }]
    const group = { items, value: "Apps" }
    const result = await parity({
      reference: (
        <CossCommand items={[group]}>
          <CossCommandPanel className="rounded-none p-1">
            <CossCommandInput className="max-w-60 shadow-lg" />
            <CossCommandEmpty className="not-empty:py-12">Nothing</CossCommandEmpty>
            <CossCommandList className="not-empty:p-4">
              {(entry: Group) => (
                <Fragment key={entry.value}>
                  <CossCommandGroup className="mt-3" items={entry.items}>
                    <CossCommandGroupLabel className="px-4">{entry.value}</CossCommandGroupLabel>
                    <CossCommandCollection>
                      {(item: Item) => (
                        <CossCommandItem className="py-3" disabled={item.disabled} key={item.value} value={item}>
                          {item.label}
                          <CossCommandShortcut className="text-sm">A</CossCommandShortcut>
                        </CossCommandItem>
                      )}
                    </CossCommandCollection>
                  </CossCommandGroup>
                  <CossCommandSeparator className="my-5" />
                  <div>After</div>
                </Fragment>
              )}
            </CossCommandList>
          </CossCommandPanel>
          <CossCommandFooter className="border-t-0 py-1">Footer</CossCommandFooter>
        </CossCommand>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...commandDefaults, items: items.map((item) => ({ ...item, group: "Apps" })), value: "" },
          onEmit: ignore,
          view: (command) =>
            h.div.children(
              CommandPanel(h, { class: "rounded-none p-1" }).children(
                CommandInput(h, command, { class: "max-w-60 shadow-lg" }),
                CommandEmpty(h, command, { class: "not-empty:py-12" }).children("Nothing"),
                CommandList(h, command, {
                  class: "not-empty:p-4",
                  children: command.groups.flatMap((entry) => [
                    CommandGroup(h, command, { class: "mt-3", group: "Apps" }).children(
                      CommandGroupLabel(h, command, { class: "px-4", group: "Apps" }).children("Apps"),
                      entry.items.map((item) =>
                        CommandItem(h, command, { class: "py-3", value: item.value }).children(
                          item.label,
                          CommandShortcut(h, { class: "text-sm" }).children("A")
                        )
                      )
                    ),
                    CommandSeparator(h, command, { class: "my-5" }),
                    h.div.children("After")
                  ])
                })
              ),
              CommandFooter(h, { class: "border-t-0 py-1" }).children("Footer")
            )
        }),
      interact: (body) => settled(body),
      unwrap: { effect: ["#root > div"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "#root > div")",
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-group > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-group > command-item[2]: data-combobox-item (absent) is "figma"",
      ]
    `)
  })

  const inputCase = (
    reference: ComponentProps<typeof CossCommandInput>,
    effect: (h: Html.H<never>) => CommandInputOptions<never>,
    value?: string
  ) =>
    inPage(
      <>
        <CossCommandInput aria-label="Search" {...reference} />
        {cossFlatList}
      </>,
      (h, command) => [
        CommandInput(h, command, effect(h)).attr("aria-label", "Search"),
        flatList(h, command)
      ],
      value === undefined ? {} : { props: { value }, root: { value } }
    )

  it("input: focused as it appears", async () => {
    const result = await inputCase({}, () => ({}))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("input: autoFocus off", async () => {
    const result = await inputCase({ autoFocus: false }, () => ({ autoFocus: false }))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("input: another size", async () => {
    const result = await inputCase({ size: "sm" }, () => ({ size: "sm" }))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("input: another start addon", async () => {
    const result = await inputCase({ startAddon: <CossCornerDownLeftIcon /> }, (h) => ({ startAddon: CornerDownLeftIcon(h) }))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("input: with text and a clear button", async () => {
    const result = await inputCase({ showClear: true }, () => ({ showClear: true }), "fig")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[1] > autocomplete-input-group > autocomplete-clear: aria-label (absent) is "Clear"",
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item: data-combobox-item (absent) is "figma"",
      ]
    `)
  })

  // Base UI treats a palette's trigger as the combobox. The kit keeps the input as the one combobox.
  it("input: with a trigger", async () => {
    const result = await inputCase({ showTrigger: true }, () => ({ showTrigger: true }))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[1] > autocomplete-input-group > autocomplete-trigger: aria-controls "(missing)" is (absent)",
        "div > div[1] > autocomplete-input-group > autocomplete-trigger: aria-haspopup "dialog" is "listbox"",
        "div > div[1] > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "div > div[1] > autocomplete-input-group > autocomplete-trigger: id "(generated)" is (absent)",
        "div > div[1] > autocomplete-input-group > autocomplete-trigger: role "combobox" is (absent)",
        "div > div[1] > autocomplete-input-group > autocomplete-trigger: tabindex (absent) is "-1"",
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("input: disabled", async () => {
    const result = await inPage(
      <>
        <CossCommandInput aria-label="Search" />
        {cossFlatList}
      </>,
      (h, command) => [CommandInput(h, command).attr("aria-label", "Search"), flatList(h, command)],
      { props: { disabled: true }, root: { disabled: true } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[1]: data-combobox-item (absent) is "linear"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[2]: data-combobox-item (absent) is "figma"",
        "div > div[2] > scroll-area-viewport > scroll-area-content > command-list > command-item[3]: data-combobox-item (absent) is "slack"",
      ]
    `)
  })

  it("the AI palette's input row and its rich empty message", async () => {
    const result = await inPage(
      <>
        <div className="relative flex items-center *:first:flex-1">
          <CossCommandInput placeholder="Type a command or search..." />
          <CossButton
            className="me-2.5 rounded-md not-hover:text-muted-foreground text-sm sm:text-xs"
            size="sm"
            variant="ghost"
          >
            <CossSparklesIcon className="size-4 sm:size-3.5" />
            Ask AI
            <CossKbd className="ms-0.5 -me-1.5">Tab</CossKbd>
          </CossButton>
        </div>
        <CossCommandPanel>
          <CossCommandEmpty className="not-empty:py-12">
            <div className="wrap-break-word flex flex-col flex-wrap items-center gap-2">
              <CossEmptyMedia variant="icon">
                <CossSearchIcon />
              </CossEmptyMedia>
              <p>No results found.</p>
              <p>
                Press <CossKbd>Enter</CossKbd> to ask AI about:
                <br /> <strong className="font-medium text-foreground">zzz</strong>
              </p>
            </div>
          </CossCommandEmpty>
          {cossFlatList}
        </CossCommandPanel>
        <CossCommandFooter>
          <div className="ms-auto flex items-center gap-2">
            <CossKbd>Esc</CossKbd>
            <span>Close</span>
          </div>
        </CossCommandFooter>
      </>,
      (h, command) => [
        h.div.class("relative flex items-center *:first:flex-1").children(
          CommandInput(h, command).attr("placeholder", "Type a command or search..."),
          Button(h, {
            class: "me-2.5 rounded-md not-hover:text-muted-foreground text-sm sm:text-xs",
            size: "sm",
            variant: "ghost"
          }).children(SparklesIcon(h), "Ask AI", Kbd(h, { class: "ms-0.5 -me-1.5" }).children("Tab"))
        ),
        CommandPanel(h).children(
          CommandEmpty(h, command, { class: "not-empty:py-12" }).children(
            h.div.class("wrap-break-word flex flex-col flex-wrap items-center gap-2").children(
              EmptyMedia(h, { variant: "icon" }).children(SearchIcon(h)),
              h.p.children("No results found."),
              h.p.children(
                "Press ",
                Kbd(h).children("Enter"),
                " to ask AI about:",
                h.br,
                " ",
                h.strong.class("font-medium text-foreground").children("zzz")
              )
            )
          ),
          flatList(h, command)
        ),
        CommandFooter(h).children(
          h.div.class("ms-auto flex items-center gap-2").children(Kbd(h).children("Esc"), h.span.children("Close"))
        )
      ],
      { props: { value: "zzz" }, root: { value: "zzz" } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > div > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("the AI palette's answer: another input addon, and a panel that scrolls on its own", async () => {
    const text = Array.from({ length: 40 }, (_, index) => `Line ${index + 1}`)
    const result = await inPage(
      <>
        <CossCommandInput
          className="font-medium"
          placeholder="Ask AI anything..."
          startAddon={<CossArrowLeftIcon />}
        />
        <CossCommandPanel className="max-h-80">
          <CossScrollArea className="h-80" overscrollContain scrollbarGutter scrollFade>
            <div className="p-5">{text.map((line) => <p key={line}>{line}</p>)}</div>
          </CossScrollArea>
        </CossCommandPanel>
        <CossCommandFooter>Ask AI</CossCommandFooter>
      </>,
      (h, command) => [
        CommandInput(h, command, { class: "font-medium", startAddon: ArrowLeftIcon(h) }).attr(
          "placeholder",
          "Ask AI anything..."
        ),
        CommandPanel(h, { class: "max-h-80" }).children(
          ScrollArea(h, {
            children: [h.div.class("p-5").children(text.map((line) => h.p.children(line)))],
            class: "h-80",
            overscrollContain: true,
            scrollbarGutter: true,
            scrollFade: true
          })
        ),
        CommandFooter(h).children("Ask AI")
      ]
    )
    // There is no list here for the kit's input to point at.
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: aria-controls (absent) is "(missing)"",
        "div > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })
})

const dialogCase = (
  reference: ReactNode,
  effect: (h: Html.H<never>, dialog: CommandDialogParts) => View.Children<never>,
  options: {
    readonly props: DialogProps
    readonly scope?: ReadonlyArray<string>
    readonly interact?: (body: HTMLElement) => Promise<void>
  }
) =>
  parity({
    reference,
    effect: (h) =>
      Dialog(h, {
        props: options.props,
        onEmit: ignoreDialog,
        view: (dialog) => h.div.children(effect(h, dialog))
      }),
    interact: options.interact,
    ...(options.scope === undefined ? { unwrap: { effect: ["#root > div"] } } : { scope: options.scope })
  })

describe("command dialog", () => {
  const cossTriggerLabel = (
    <>
      Open Command Palette
      <CossKbdGroup>
        <CossKbd>⌘</CossKbd>
        <CossKbd>J</CossKbd>
      </CossKbdGroup>
    </>
  )
  const triggerLabel = (h: Html.H<never>) => [
    "Open Command Palette",
    KbdGroup(h).children(Kbd(h).children("⌘"), Kbd(h).children("J"))
  ]

  it("closed: the trigger alone", async () => {
    const result = await dialogCase(
      <CossCommandDialog>
        <CossCommandDialogTrigger render={<CossButton variant="outline" />}>{cossTriggerLabel}</CossCommandDialogTrigger>
        <CossCommandDialogPopup>Body</CossCommandDialogPopup>
      </CossCommandDialog>,
      (h, dialog) => [
        Button(h, { element: CommandDialogTrigger(h, dialog), variant: "outline" }).children(triggerLabel(h)),
        CommandDialogPopup(h, dialog)?.children("Body")
      ],
      { props: { open: false } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "#root > div")",
      ]
    `)
  })

  it("a trigger without a look", async () => {
    const result = await dialogCase(
      <CossCommandDialog>
        <CossCommandDialogTrigger className="underline" id="open">Open</CossCommandDialogTrigger>
      </CossCommandDialog>,
      (h, dialog) => [
        CommandDialogTrigger(h, dialog, { class: "underline", element: h.button.id("open") }).children("Open")
      ],
      { props: { open: false } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "#root > div")",
      ]
    `)
  })

  it("a trigger drawn elsewhere, through a handle", async () => {
    const handle = CossCommandCreateHandle()
    const result = await parity({
      reference: (
        <>
          <CossCommandDialogTrigger handle={handle} id="open" render={<CossButton variant="outline" />}>
            Cmdk with AI
          </CossCommandDialogTrigger>
          <CossCommandDialog handle={handle} />
        </>
      ),
      effect: (h) =>
        Button(h, {
          element: CommandDialogTrigger(
            h,
            CommandCreateHandle(h, { id: "palette", open: false, onPress: undefined as never }),
            { element: h.button.id("open") }
          ),
          variant: "outline"
        }).children("Cmdk with AI")
    })
    // How the kit tells which dialog a trigger opens.
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "command-dialog-trigger: data-dialog-trigger (absent) is "palette"",
      ]
    `)
  })

  it("open: the trigger", async () => {
    const result = await dialogCase(
      <CossCommandDialog open>
        <CossCommandDialogTrigger render={<CossButton variant="outline" />}>{cossTriggerLabel}</CossCommandDialogTrigger>
        <CossCommandDialogPopup className="max-w-sm p-4" portalProps={{ keepMounted: true }}>Body</CossCommandDialogPopup>
      </CossCommandDialog>,
      (h, dialog) => [
        Button(h, { element: CommandDialogTrigger(h, dialog), variant: "outline" }).children(triggerLabel(h)),
        CommandDialogPopup(h, dialog, { class: "max-w-sm p-4" })?.children("Body")
      ],
      { props: { keepMounted: true, open: true }, scope: ["[data-slot=command-dialog-trigger]", ...scope] }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "command-dialog-trigger: aria-hidden (absent) is "true"",
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("closed and kept mounted", async () => {
    const result = await dialogCase(
      <CossCommandDialog>
        <CossCommandDialogPopup portalProps={{ keepMounted: true }}>Body</CossCommandDialogPopup>
      </CossCommandDialog>,
      (h, dialog) => [CommandDialogPopup(h, dialog)?.children("Body")],
      { props: { keepMounted: true, open: false }, scope }
    )
    expect(result.design).toEqual([])
    // The kit makes a closed dialog inert. Nothing of it is drawn on either side.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: pointer-events "auto" is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup: interactivity "auto" is "inert"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: style pointer-events (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup: inert (absent) is """,
      ]
    `)
  })

  it("the layers drawn by hand, with classes of their own", async () => {
    const result = await dialogCase(
      <CossCommandDialog open>
        <CossCommandDialogPortal>
          <CossCommandDialogBackdrop className="bg-black/50" />
          <CossCommandDialogViewport className="px-10 sm:py-8">
            <CossCommandDialogPrimitive.Popup className="bg-popover">Body</CossCommandDialogPrimitive.Popup>
          </CossCommandDialogViewport>
        </CossCommandDialogPortal>
      </CossCommandDialog>,
      (h, dialog) => [
        CommandDialogPortal(h, dialog)?.children(
          CommandDialogBackdrop(h, dialog, { class: "bg-black/50" }),
          CommandDialogViewport(h, dialog, { class: "px-10 sm:py-8" }).children(
            dialog.popup(h.div.class("bg-popover")).children("Body")
          )
        )
      ],
      { props: { open: true }, scope }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > div: aria-modal (absent) is "true"",
      ]
    `)
  })

  // The kit draws the inner dialog inside the outer one, where Base UI draws both at the end of <body>.
  const nestedCase = (which: "outer" | "inner") =>
    parity({
      reference: (
        <CossCommandDialog open>
          <CossCommandDialogPopup className="p-8" data-testid="outer">
            Outer
            <CossCommandDialog open>
              <CossCommandDialogPopup className="p-8" data-testid="inner">Inner</CossCommandDialogPopup>
            </CossCommandDialog>
          </CossCommandDialogPopup>
        </CossCommandDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: true },
          onEmit: ignoreDialog,
          view: (outer) =>
            h.div.children(
              CommandDialogPopup(h, outer, { class: "p-8" })?.attr("data-testid", "outer").children(
                "Outer",
                Dialog(h, {
                  props: { open: true },
                  onEmit: ignoreDialog,
                  view: (inner) =>
                    h.div.children(
                      CommandDialogPopup(h, inner, { class: "p-8" })?.attr("data-testid", "inner").children("Inner")
                    )
                })
              )
            )
        }),
      interact: async (body) => {
        await vi.waitFor(() =>
          expect(body.querySelector("[data-testid=outer]")!.hasAttribute("data-nested-dialog-open")).toBe(true)
        )
      },
      ...(which === "outer" ? { remove: { effect: ["[data-testid=outer] > div"] } } : {}),
      scope: [`[data-slot=command-dialog-viewport]:has(> [data-testid=${which}])`]
    })

  it("nested: the palette steps back behind the one opened from it", async () => {
    const result = await nestedCase("outer")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div> (removed by "[data-testid=outer] > div")",
        "div[2] > command-dialog-viewport: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("nested: the palette opened from another one", async () => {
    const result = await nestedCase("inner")
    expect(result.design).toEqual([])
    // Drawn inside the outer popup, the kit's inner viewport inherits its text colour. The popup sets its own.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > div > command-dialog-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("inside a styled ancestor: the palette takes none of its text styles", async () => {
    const result = await parity({
      reference: (
        <CossCommandDialog open>
          <CossCommandDialogPopup aria-label="Command palette">
            Plain text
            <CossCommand items={groupedItems}>
              <CossCommandInput placeholder="Search for apps and commands..." />
              <CossCommandPanel>
                <CossCommandEmpty>No results found.</CossCommandEmpty>
                {cossGroups}
              </CossCommandPanel>
              {cossFooter}
            </CossCommand>
          </CossCommandDialogPopup>
        </CossCommandDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: true },
          onEmit: ignoreDialog,
          view: (dialog) =>
            Autocomplete(h, {
              props: { ...commandDefaults, items: kitItems, value: "" },
              onEmit: ignore,
              view: (command) =>
                h.div.class(styledAncestor).children(
                  CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(
                    "Plain text",
                    CommandInput(h, command).attr("placeholder", "Search for apps and commands..."),
                    CommandPanel(h).children(
                      CommandEmpty(h, command).children("No results found."),
                      groups(h, command)
                    ),
                    footer(h)
                  )
                )
            })
        }),
      interact: settled,
      scope
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > command-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > command-dialog-viewport > command-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[1] > autocomplete-input-group > input-control > autocomplete-input: autofocus (absent) is """,
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[1]: data-combobox-item (absent) is "linear"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[2]: data-combobox-item (absent) is "figma"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[3]: data-combobox-item (absent) is "slack"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[4]: data-combobox-item (absent) is "youtube"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[1] > command-item[5]: data-combobox-item (absent) is "raycast"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[1]: data-combobox-item (absent) is "clipboard-history"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[2]: data-combobox-item (absent) is "import-extension"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[3]: data-combobox-item (absent) is "create-snippet"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[4]: data-combobox-item (absent) is "system-preferences"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-viewport > scroll-area-content > command-list > command-group[2] > command-item[5]: data-combobox-item (absent) is "window-management"",
        "div[2] > command-dialog-viewport > command-dialog-popup > div[2] > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })
})
