import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup, Toolbar } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ToggledAlign: { value: Schema.Array(Schema.String) },
  PressedCurrency: {},
  PressedSave: {}
})

const alignments = ["left", "center", "right"]

const Sheet = Html.component({
  name: "Sheet",
  model: Schema.Struct({ align: Schema.Array(Schema.String), currency: Schema.Number, saves: Schema.Number }),
  message: Message
}).make({
  init: () => ({ align: ["left"], currency: 0, saves: 0 }),
  update: {
    ToggledAlign: ($, { value }) => $.evolve({ align: value }),
    PressedCurrency: ($) => $.evolve({ currency: (count) => count + 1 }),
    PressedSave: ($) => $.evolve({ saves: (count) => count + 1 })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-start gap-4").children(
      Toolbar(h, {
        props: {
          items: [
            ...alignments.map((value) => ({ value })),
            { value: "currency", group: "format" },
            { value: "percent", group: "format", disabled: true },
            { value: "save", group: "actions" }
          ],
          groups: [{ value: "format" }, { value: "actions" }]
        },
        view: (toolbar) =>
          ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(
            ToggleGroup(h, {
              props: { value: model.align, items: alignments.map((value) => ({ value })) },
              onEmit: ({ value }) => Message.ToggledAlign({ value }),
              view: (toggleGroup) =>
                ToggleGroupRoot(h, toggleGroup, { class: "border-none p-0" }).children(
                  alignments.map((value) =>
                    ToolbarButton(h, toolbar, { value, element: ToggleGroupItem(h, toggleGroup, { value }) })
                      .attr("aria-label", `Align ${value}`)
                      .children(value[0]!.toUpperCase())
                  )
                )
            }),
            ToolbarSeparator(h, toolbar),
            ToolbarGroup(h, toolbar, { value: "format" }).children(
              Button(h, {
                element: ToolbarButton(h, toolbar, { value: "currency" }).attr("aria-label", "Format as currency"),
                size: "icon",
                variant: "ghost",
                onPress: Message.PressedCurrency()
              }).children("$"),
              Button(h, {
                element: ToolbarButton(h, toolbar, { value: "percent" }).attr("aria-label", "Format as percent"),
                size: "icon",
                variant: "ghost"
              }).children("%")
            ),
            ToolbarSeparator(h, toolbar),
            ToolbarGroup(h, toolbar, { value: "actions" }).children(
              Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }), onPress: Message.PressedSave() })
                .children("Save")
            )
          )
      }),
      h.p.attr("id", "state").children(
        `align=${model.align.join(",")} currency=${model.currency} saves=${model.saves}`
      )
    )
})

const SearchMessage = UiSchema.TaggedEnum({ PressedBack: {}, UpdatedQuery: { query: Schema.String } })

/** A button, a disabled button, a link and a search input, laid out and looped as the test says. */
const SearchBar = Html.component({
  name: "SearchBar",
  props: Schema.Struct({
    orientation: Schema.optional(Schema.Literals(["horizontal", "vertical"])),
    loopFocus: Schema.optional(Schema.Boolean),
    focusableWhenDisabled: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ backs: Schema.Number, query: Schema.String }),
  message: SearchMessage
}).make({
  init: () => ({ backs: 0, query: "abc" }),
  update: {
    PressedBack: ($) => $.evolve({ backs: (count) => count + 1 }),
    UpdatedQuery: ($, { query }) => $.evolve({ query })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-start gap-4").children(
      Toolbar(h, {
        props: {
          orientation: h.props.orientation,
          loopFocus: h.props.loopFocus,
          items: [
            { value: "back" },
            { value: "forward", disabled: true, focusableWhenDisabled: h.props.focusableWhenDisabled },
            { value: "docs" },
            { value: "search" }
          ]
        },
        view: (toolbar) =>
          ToolbarRoot(h, toolbar, { class: h.props.orientation === "vertical" ? "flex-col" : undefined }).children(
            Button(h, {
              element: ToolbarButton(h, toolbar, { value: "back" }).attr("aria-label", "Back"),
              onPress: SearchMessage.PressedBack()
            }).children("Back"),
            Button(h, { element: ToolbarButton(h, toolbar, { value: "forward" }).attr("aria-label", "Forward") })
              .children("Forward"),
            ToolbarLink(h, toolbar, { value: "docs" }).attrs({ "aria-label": "Docs", href: "#docs" }).children("Docs"),
            ToolbarInput(h, toolbar, { value: "search" })
              .attr("aria-label", "Search")
              .value(model.query)
              .on("input", ({ value }) => SearchMessage.UpdatedQuery({ query: value }))
          )
      }),
      h.p.attr("id", "state").children(`backs=${model.backs} query=${model.query}`)
    )
})

describe("toolbar", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const byLabel = (label: string) => document.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!
  const save = () => Array.from(document.querySelectorAll<HTMLButtonElement>("[data-slot=toolbar-button]")).at(-1)!
  const state = () => document.querySelector("#state")!.textContent

  it("lays the items out in one bordered row, with separators between the groups", async () => {
    mounted = await mount(Sheet)
    const root = document.querySelector("[data-slot=toolbar]")!.getBoundingClientRect()
    const left = byLabel("Align left").getBoundingClientRect()
    const currency = byLabel("Format as currency").getBoundingClientRect()
    const separators = Array.from(document.querySelectorAll("[data-slot=toolbar-separator]"), (node) =>
      node.getBoundingClientRect())
    expect(root.height).toBeGreaterThan(30)
    expect(left.top).toBeCloseTo(currency.top, 0)
    expect(separators).toHaveLength(2)
    expect(separators[0]!.width).toBe(1)
    expect(separators[0]!.height).toBeGreaterThan(10)
    expect(separators[0]!.left).toBeGreaterThan(left.right)
    expect(separators[0]!.right).toBeLessThan(currency.left)
  })

  it("takes one tab stop and moves along the items with the arrow keys", async () => {
    mounted = await mount(Sheet)
    await userEvent.tab()
    expect(document.activeElement).toBe(byLabel("Align left"))
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(byLabel("Align center"))
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(byLabel("Format as currency"))
    // A disabled button stays focusable in a toolbar.
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(byLabel("Format as percent"))
    await userEvent.keyboard("{End}")
    await mounted.settle()
    expect(document.activeElement).toBe(save())
    await userEvent.keyboard("{Home}")
    await mounted.settle()
    expect(document.activeElement).toBe(byLabel("Align left"))

    await userEvent.tab()
    expect(document.querySelector("[data-slot=toolbar]")!.contains(document.activeElement)).toBe(false)
  })

  it("presses the toggle group's items and the buttons, and not the disabled one", async () => {
    mounted = await mount(Sheet)
    await userEvent.click(byLabel("Align right"))
    await mounted.settle()
    expect(byLabel("Align right").getAttribute("aria-pressed")).toBe("true")
    expect(byLabel("Align left").getAttribute("aria-pressed")).toBe("false")

    await userEvent.click(byLabel("Format as currency"))
    await mounted.settle()
    await userEvent.click(byLabel("Format as percent"), { force: true })
    await mounted.settle()
    expect(byLabel("Format as percent").getAttribute("aria-disabled")).toBe("true")

    save().focus()
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(state()).toBe("align=right currency=1 saves=1")
  })

  const focused = () => document.activeElement?.getAttribute("aria-label")
  const pressKey = async (key: string) => {
    await userEvent.keyboard(`{${key}}`)
    await mounted!.settle()
  }

  it("reaches a link and an input, whose text keeps the arrow keys until its ends", async () => {
    mounted = await mount(SearchBar)
    await userEvent.tab()
    await pressKey("ArrowRight")
    await pressKey("ArrowRight")
    expect(focused()).toBe("Docs")
    await pressKey("Enter")
    expect(location.hash).toBe("#docs")
    history.replaceState(null, "", location.pathname + location.search)

    await pressKey("ArrowRight")
    expect(focused()).toBe("Search")
    const search = byLabel("Search") as unknown as HTMLInputElement
    // Reached with the arrow keys, its text is selected, and typing replaces it.
    expect([search.selectionStart, search.selectionEnd]).toEqual([0, 3])
    await userEvent.keyboard("xy")
    await mounted.settle()
    expect(state()).toBe("backs=0 query=xy")
    // From the end of the text the caret walks back to its start, and only then leaves.
    await pressKey("ArrowLeft")
    await pressKey("ArrowLeft")
    expect(focused()).toBe("Search")
    expect(search.selectionStart).toBe(0)
    await pressKey("ArrowLeft")
    expect(focused()).toBe("Docs")
    // From its last item the toolbar goes round to the first.
    await pressKey("ArrowRight")
    await pressKey("End")
    await pressKey("ArrowRight")
    expect(focused()).toBe("Back")
  })

  it("stacks its items and moves with Up and Down when vertical", async () => {
    mounted = await mount(SearchBar, { orientation: "vertical" })
    expect(byLabel("Docs").getBoundingClientRect().top).toBeGreaterThan(byLabel("Back").getBoundingClientRect().bottom)
    await userEvent.tab()
    await pressKey("ArrowRight")
    expect(focused()).toBe("Back")
    await pressKey("ArrowDown")
    expect(focused()).toBe("Forward")
    await pressKey("ArrowDown")
    expect(focused()).toBe("Docs")
    await pressKey("ArrowUp")
    await pressKey("ArrowUp")
    expect(focused()).toBe("Back")
    await pressKey("Enter")
    expect(state()).toBe("backs=1 query=abc")
  })

  it("stops at its ends with `loopFocus: false`", async () => {
    mounted = await mount(SearchBar, { loopFocus: false })
    await userEvent.tab()
    await pressKey("ArrowLeft")
    expect(focused()).toBe("Back")
    await pressKey("End")
    expect(focused()).toBe("Search")
    await pressKey("ArrowRight")
    await pressKey("ArrowRight")
    expect(focused()).toBe("Search")
  })

  it("skips a disabled item with `focusableWhenDisabled: false`", async () => {
    mounted = await mount(SearchBar, { focusableWhenDisabled: false })
    await userEvent.tab()
    await pressKey("ArrowRight")
    expect(focused()).toBe("Docs")
    await pressKey("ArrowLeft")
    expect(focused()).toBe("Back")
  })
})
