import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, AutocompleteMode, AutocompleteProps } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import {
  autocompleteDefaults,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteRow,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteValue
} from "#ui/autocomplete"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  UpdatedFruit: { fruit: Schema.String },
  HighlightedFruit: { fruit: Schema.NullOr(Schema.String) }
})

const labels = ["Apple", "Banana", "Orange", "Grape", "Strawberry", "Mango", "Pineapple", "Kiwi", "Peach", "Pear"]

const FruitSearch = Html.component({
  name: "FruitSearch",
  props: Schema.Struct({
    mode: Schema.optional(AutocompleteMode),
    autoHighlight: Schema.optional(AutocompleteProps.fields.autoHighlight),
    disabled: Schema.optional(Schema.Boolean),
    disabledFruit: Schema.optional(Schema.String),
    keepMounted: Schema.optional(Schema.Boolean),
    fruits: Schema.optional(Schema.Array(Schema.String)),
    popupClass: Schema.optional(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.Boolean, fruit: Schema.String, highlighted: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, fruit: "", highlighted: null }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false }),
    UpdatedFruit: ($, { fruit }) => $.evolve({ fruit }),
    HighlightedFruit: ($, { fruit }) => $.evolve({ highlighted: fruit })
  },
  view: (h, model) =>
    Autocomplete(h, {
      props: {
        ...autocompleteDefaults,
        open: model.open,
        value: model.fruit,
        items: (h.props.fruits ?? labels).map((label) => ({
          label,
          value: label.toLowerCase(),
          disabled: label === h.props.disabledFruit
        })),
        name: "fruit",
        mode: h.props.mode ?? "list",
        autoHighlight: h.props.autoHighlight ?? false,
        disabled: h.props.disabled ?? false
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenFruits(),
        RequestedClose: () => Message.RequestedCloseFruits(),
        Updated: ({ value }) => Message.UpdatedFruit({ fruit: value }),
        Highlighted: ({ value }) => Message.HighlightedFruit({ fruit: value }),
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.form.class("p-20").children(
          h.div.class("w-64").children(
            AutocompleteInput(h, autocomplete, { showClear: true, showTrigger: true }).attr("aria-label", "Fruit")
          ),
          h.p.id("typed").children(AutocompleteValue(h, autocomplete)),
          AutocompletePopup(h, autocomplete, {
            class: h.props.popupClass,
            portalProps: { keepMounted: h.props.keepMounted }
          })?.children(
            AutocompleteEmpty(h, autocomplete).children("No fruit found."),
            AutocompleteList(h, autocomplete, {
              children: autocomplete.items.map((item) =>
                AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
              )
            }),
            AutocompleteStatus(h, autocomplete).children(`${autocomplete.items.length} found`)
          )
        )
    })
})

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=autocomplete-${name}]`)
const input = () => slot("input") as HTMLInputElement
const itemTexts = () =>
  Array.from(document.querySelectorAll("[data-slot=autocomplete-item]"), (item) => item.textContent)
const highlighted = () => document.querySelector("[data-slot=autocomplete-item][data-highlighted]")?.textContent
const item = (label: string) =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-slot=autocomplete-item]"))
    .find((candidate) => candidate.textContent === label)!

describe("autocomplete", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("opens and filters as the user types, and a click puts the suggestion in the input", async () => {
    mounted = await mount(FruitSearch)
    expect(slot("positioner")).toBeNull()

    await userEvent.click(input())
    await userEvent.keyboard("ap")
    await vi.waitFor(() => expect(itemTexts()).toEqual(["Apple", "Grape", "Pineapple"]))
    expect(slot("status")!.textContent).toBe("3 found")
    expect(slot("empty")!.textContent).toBe("")
    expect(input().getAttribute("aria-expanded")).toBe("true")
    expect(document.querySelector("#typed")!.textContent).toBe("ap")

    const anchor = slot("input-group")!.getBoundingClientRect()
    await vi.waitFor(() => {
      const box = slot("positioner")!.getBoundingClientRect()
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(box.left).toBeCloseTo(anchor.left, 0)
      expect(box.width).toBeCloseTo(anchor.width, 0)
      expect(box.height).toBeGreaterThan(50)
    })

    await userEvent.click(item("Grape"))
    await vi.waitFor(() => expect(slot("positioner")).toBeNull())
    await vi.waitFor(() => expect(input().value).toBe("Grape"))
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    expect(new FormData(document.querySelector("form")!).get("fruit")).toBe("Grape")
  })

  it("shows the empty message when nothing matches", async () => {
    mounted = await mount(FruitSearch)
    await userEvent.click(input())
    await userEvent.keyboard("zzz")
    await vi.waitFor(() => expect(slot("empty")?.textContent).toBe("No fruit found."))
    expect(itemTexts()).toEqual([])
    expect(slot("empty")!.getBoundingClientRect().height).toBeGreaterThan(20)
    expect(slot("list")!.getBoundingClientRect().height).toBe(0)
  })

  it("moves with the arrow keys, wraps, picks with Enter and closes with Escape", async () => {
    mounted = await mount(FruitSearch)
    await userEvent.click(input())
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(itemTexts()).toHaveLength(10))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(highlighted()).toBe("Apple"))
    await vi.waitFor(() => expect(input().getAttribute("aria-activedescendant")).toBe(item("Apple").id))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(highlighted()).toBe("Banana"))
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}")
    await vi.waitFor(() => expect(highlighted()).toBe("Pear"))
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(slot("positioner")).toBeNull())
    await vi.waitFor(() => expect(input().value).toBe("Pear"))

    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(slot("positioner")).not.toBeNull())
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(slot("positioner")).toBeNull())
    await vi.waitFor(() => expect(input().value).toBe("Pear"))
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(input().value).toBe(""))
  })

  it("closes on a press outside", async () => {
    mounted = await mount(FruitSearch)
    await userEvent.click(input())
    await userEvent.keyboard("a")
    await vi.waitFor(() => expect(slot("positioner")).not.toBeNull())
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await vi.waitFor(() => expect(slot("positioner")).toBeNull())
    expect(input().value).toBe("a")
  })

  it("the trigger toggles the popup, and gives way to the clear button while there is text", async () => {
    mounted = await mount(FruitSearch)
    expect(slot("clear")).toBeNull()
    await userEvent.click(slot("trigger")!)
    await vi.waitFor(() => expect(itemTexts()).toHaveLength(10))
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    await userEvent.click(slot("trigger")!)
    await vi.waitFor(() => expect(slot("positioner")).toBeNull())

    await userEvent.keyboard("kiwi")
    await vi.waitFor(() => expect(slot("clear")).not.toBeNull())
    await vi.waitFor(() => expect(getComputedStyle(slot("trigger")!).display).toBe("none"))
    await userEvent.click(slot("clear")!)
    await vi.waitFor(() => expect(input().value).toBe(""))
    await vi.waitFor(() => expect(slot("clear")).toBeNull())
    await vi.waitFor(() => expect(getComputedStyle(slot("trigger")!).display).toBe("flex"))
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
  })

  it("autoHighlight: typing highlights the first match, so Enter picks it", async () => {
    mounted = await mount(FruitSearch, { autoHighlight: true })
    await userEvent.click(input())
    await userEvent.keyboard("pe")
    await vi.waitFor(() => expect(highlighted()).toBe("Grape"))
    await userEvent.keyboard("a")
    await vi.waitFor(() => expect(highlighted()).toBe("Peach"))
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(input().value).toBe("Peach"))
  })

  it("mode both: the arrow keys show the highlighted suggestion in the input", async () => {
    mounted = await mount(FruitSearch, { mode: "both" })
    await userEvent.click(input())
    await userEvent.keyboard("b")
    await vi.waitFor(() => expect(itemTexts()).toEqual(["Banana", "Strawberry"]))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(input().value).toBe("Banana"))
    expect(itemTexts()).toEqual(["Banana", "Strawberry"])
  })

  it("the mouse highlights a suggestion, and a disabled one can't be picked", async () => {
    mounted = await mount(FruitSearch, { disabledFruit: "Banana" })
    await userEvent.click(slot("trigger")!)
    await vi.waitFor(() => expect(itemTexts()).toHaveLength(10))
    await userEvent.hover(item("Apple"))
    await userEvent.hover(item("Mango"))
    await vi.waitFor(() => expect(highlighted()).toBe("Mango"))
    expect(getComputedStyle(item("Banana")).pointerEvents).toBe("none")
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}")
    await vi.waitFor(() => expect(highlighted()).toBe("Banana"))
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(slot("positioner")).not.toBeNull()
    expect(input().value).toBe("")
  })

  it("disabled: nothing opens it", async () => {
    mounted = await mount(FruitSearch, { disabled: true })
    expect(input().disabled).toBe(true)
    expect((slot("trigger") as HTMLButtonElement).disabled).toBe(true)
    await userEvent.click(slot("trigger")!, { force: true })
    await mounted.settle()
    expect(slot("positioner")).toBeNull()
  })

  it("a long list scrolls to the highlighted suggestion, and shows its scrollbar", async () => {
    mounted = await mount(FruitSearch, { fruits: Array.from({ length: 60 }, (_, index) => `Fruit ${index + 1}`) })
    await userEvent.click(slot("trigger")!)
    await vi.waitFor(() => expect(itemTexts()).toHaveLength(60))
    const viewport = document.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!
    await vi.waitFor(() => expect(viewport.hasAttribute("data-has-overflow-y")).toBe(true))
    expect(viewport.clientHeight).toBeLessThanOrEqual(23 * 16)
    await userEvent.keyboard("{ArrowUp}")
    await vi.waitFor(() => expect(highlighted()).toBe("Fruit 60"))
    await vi.waitFor(() => expect(viewport.scrollTop).toBeGreaterThan(500))
    await vi.waitFor(() =>
      expect(item("Fruit 60").getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(viewport.getBoundingClientRect().bottom + 1)
    )
  })

  it("keepMounted: the popup stays in the page, hidden", async () => {
    mounted = await mount(FruitSearch, { keepMounted: true })
    expect(getComputedStyle(slot("positioner")!).display).toBe("none")
    await userEvent.click(slot("trigger")!)
    await vi.waitFor(() => expect(getComputedStyle(slot("positioner")!).display).toBe("block"))
    await vi.waitFor(() => expect(slot("popup")!.getBoundingClientRect().height).toBeGreaterThan(50))
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(getComputedStyle(slot("positioner")!).display).toBe("none"))
  })

  it("marks the first and the last frames of the popup, and removes it after its exit transition", async () => {
    // The design's own classes animate nothing: these are a consumer's.
    mounted = await mount(
      FruitSearch,
      {
        popupClass:
          "duration-200 has-data-starting-style:scale-90 has-data-starting-style:opacity-0 has-data-ending-style:scale-90 has-data-ending-style:opacity-0"
      },
      { motion: true }
    )
    const seen: Array<string> = []
    const observer = new MutationObserver(() => {
      const popup = slot("popup")
      const state = popup === null
        ? "gone"
        : ["data-open", "data-closed", "data-starting-style", "data-ending-style"]
          .filter((name) => popup.hasAttribute(name)).join(" ")
      if (seen.at(-1) !== state) seen.push(state)
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    const moved: Array<string> = []
    const record = (event: TransitionEvent) => {
      if (event.target === slot("popup")?.parentElement) moved.push(event.propertyName)
    }
    document.addEventListener("transitionrun", record)
    await userEvent.click(slot("trigger")!)
    await vi.waitFor(() => expect(seen).toEqual(["data-open data-starting-style", "data-open"]))
    const box = slot("popup")!.parentElement!
    await vi.waitFor(() => expect(getComputedStyle(box).opacity).toBe("1"))
    expect(moved.sort()).toEqual(["opacity", "scale"])
    moved.length = 0
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(slot("popup")).toBeNull())
    observer.disconnect()
    document.removeEventListener("transitionrun", record)
    expect(moved.sort()).toEqual(["opacity", "scale"])
    expect(seen).toEqual([
      "data-open data-starting-style",
      "data-open",
      "data-closed data-ending-style",
      "gone"
    ])
  })
})

const tags = [
  { value: "open", label: "Open", group: "Status" },
  { value: "closed", label: "Closed", group: "Status" },
  { value: "low", label: "Low", group: "Priority" },
  { value: "high", label: "High", group: "Priority" }
]
const emoji = ["1", "2", "3", "4", "5", "6"].map((label, index) => ({
  value: label,
  label,
  row: Math.floor(index / 3)
}))

const PaletteMessage = UiSchema.TaggedEnum({
  UpdatedTag: { tag: Schema.String },
  UpdatedEmoji: { emoji: Schema.String }
})

const Palettes = Html.component({
  name: "Palettes",
  model: Schema.Struct({ tag: Schema.String, emoji: Schema.String }),
  message: PaletteMessage
}).make({
  init: () => ({ tag: "", emoji: "" }),
  update: {
    UpdatedTag: ($, { tag }) => $.evolve({ tag }),
    UpdatedEmoji: ($, { emoji }) => $.evolve({ emoji })
  },
  view: (h, model) =>
    h.div(
      Autocomplete(h, {
        key: "tags",
        props: { open: true, inline: true, value: model.tag, items: tags },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => undefined,
          Updated: ({ value }) => PaletteMessage.UpdatedTag({ tag: value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) =>
          h.div.id("tags").children(
            AutocompleteInput(h, autocomplete).attr("aria-label", "Tag"),
            AutocompleteList(h, autocomplete, {
              children: autocomplete.groups.flatMap((group, index) => [
                index > 0 && AutocompleteSeparator(h, autocomplete),
                AutocompleteGroup(h, autocomplete, { group: group.key! }).children(
                  AutocompleteGroupLabel(h, autocomplete, { group: group.key! }).children(group.key),
                  group.items.map((entry) =>
                    AutocompleteItem(h, autocomplete, { value: entry.value }).children(entry.label)
                  )
                )
              ])
            })
          )
      }),
      Autocomplete(h, {
        key: "emoji",
        props: { open: true, inline: true, grid: true, value: model.emoji, items: emoji },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => undefined,
          Updated: ({ value }) => PaletteMessage.UpdatedEmoji({ emoji: value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) =>
          h.div.id("emoji").children(
            AutocompleteInput(h, autocomplete).attr("aria-label", "Emoji"),
            AutocompleteList(h, autocomplete, {
              children: autocomplete.groups.flatMap((group) =>
                group.rows.map((row) =>
                  AutocompleteRow(h, autocomplete, { class: "flex" }).children(
                    row.map((entry) => AutocompleteItem(h, autocomplete, { value: entry.value }).children(entry.label))
                  )
                )
              )
            })
          )
      })
    )
})

describe("inline autocompletes in one view", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const within = (id: string, name: string) =>
    document.querySelector<HTMLElement>(`#${id} [data-slot=autocomplete-${name}]`)!

  it("filters groups, dropping the empty ones and their separator", async () => {
    mounted = await mount(Palettes)
    expect(document.querySelectorAll("#tags [role=group][data-slot=autocomplete-group]")).toHaveLength(2)
    expect(within("tags", "group").getAttribute("aria-labelledby")).toBe(within("tags", "group-label").id)
    await userEvent.click(within("tags", "input"))
    await userEvent.keyboard("lo")
    await vi.waitFor(() =>
      expect(Array.from(document.querySelectorAll("#tags [data-slot=autocomplete-item]"), (node) => node.textContent))
        .toEqual(["Closed", "Low"])
    )
    await userEvent.keyboard("w")
    await vi.waitFor(() => expect(document.querySelectorAll("#tags [data-slot=autocomplete-group]")).toHaveLength(1))
    expect(within("tags", "separator")).toBeNull()
    // The other list keeps its own.
    expect(document.querySelectorAll("#emoji [data-slot=autocomplete-item]")).toHaveLength(6)
  })

  it("moves through a grid in both directions", async () => {
    mounted = await mount(Palettes)
    await userEvent.click(within("emoji", "input"))
    const current = () => document.querySelector("#emoji [data-highlighted]")?.textContent
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(current()).toBe("1"))
    await userEvent.keyboard("{ArrowRight}")
    await vi.waitFor(() => expect(current()).toBe("2"))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(current()).toBe("5"))
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect((within("emoji", "input") as HTMLInputElement).value).toBe("5"))
  })
})
