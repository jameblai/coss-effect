import { Effect, Schema } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox, Field } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { SearchIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  comboboxDefaults,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  type ComboboxParts,
  ComboboxPopup,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue
} from "#ui/combobox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { SelectButton } from "#ui/select"
import { mount, type Mounted } from "../support/mount.ts"

const fruits = ["Apple", "Banana", "Orange", "Grape", "Strawberry", "Mango", "Pineapple", "Kiwi", "Peach", "Pear"]
  .map((label, index) => ({ label, value: label.toLowerCase(), group: index < 5 ? "Popular" : "Others" }))

const Message = UiSchema.TaggedEnum({
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  PickedFruit: { fruit: Schema.Union([Schema.NullOr(Schema.String), Schema.Array(Schema.String)]) },
  RequestedInputValueFruit: { text: Schema.String },
  SubmittedFruit: {}
})

const popup = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: { readonly class?: string | undefined } = {}) =>
  ComboboxPopup(h, combobox, options)?.children(
    ComboboxEmpty(h, combobox).children("No fruit found."),
    ComboboxList(h, combobox, {
      children: combobox.groups.map((group) =>
        ComboboxGroup(h, combobox, { group: group.key! }).children(
          ComboboxGroupLabel(h, combobox, { group: group.key! }).children(group.key),
          group.items.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label))
        )
      )
    }),
    ComboboxStatus(h, combobox).children(`${combobox.items.length} found`)
  )

const FruitPicker = Html.component({
  name: "FruitPicker",
  props: Schema.Struct({
    look: Schema.Literals(["input", "chips", "select", "button"]),
    multiple: Schema.optional(Schema.Boolean),
    fruit: Schema.optional(Schema.Union([Schema.String, Schema.Array(Schema.String)])),
    autoHighlight: Schema.optional(Schema.Boolean),
    disabled: Schema.optional(Schema.Boolean),
    readOnly: Schema.optional(Schema.Boolean),
    popupClass: Schema.optional(Schema.String)
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    fruit: Schema.Union([Schema.NullOr(Schema.String), Schema.Array(Schema.String)]),
    text: Schema.String,
    submitted: Schema.Boolean
  }),
  message: Message
}).make({
  init: ($) => ({
    open: false,
    fruit: $.props.fruit ?? ($.props.look === "chips" || $.props.multiple === true ? [] : null),
    text: $.props.look === "input" ? fruits.find((fruit) => fruit.value === $.props.fruit)?.label ?? "" : "",
    submitted: false
  }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit }),
    RequestedInputValueFruit: ($, { text }) => $.evolve({ text }),
    SubmittedFruit: ($) => $.evolve({ submitted: true })
  },
  view: (h, model) =>
    Combobox(h, {
      props: {
        ...comboboxDefaults,
        open: model.open,
        value: model.fruit,
        inputValue: model.text,
        items: fruits,
        name: "fruit",
        required: true,
        multiple: h.props.look === "chips" || h.props.multiple === true,
        inputInPopup: h.props.look === "select" || h.props.look === "button",
        autoHighlight: h.props.autoHighlight ?? false,
        disabled: h.props.disabled ?? false,
        readOnly: h.props.readOnly ?? false
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenFruits(),
        RequestedClose: () => Message.RequestedCloseFruits(),
        Picked: ({ value }) => Message.PickedFruit({ fruit: value }),
        RequestedInputValue: ({ inputValue }) => Message.RequestedInputValueFruit({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.form.class("w-96 p-20").on("submit", Message.SubmittedFruit()).children(
          h.props.look === "input"
            ? ComboboxInput(h, combobox, { showClear: true, startAddon: SearchIcon(h) }).attr("aria-label", "Fruit")
            : h.props.look === "chips"
            ? ComboboxChips(h, combobox).children(
              combobox.selectedItems.map((item) =>
                ComboboxChip(h, combobox, { value: item.value }).attr("aria-label", item.label).children(item.label)
              ),
              ComboboxChipsInput(h, combobox).attr("aria-label", "Fruits")
            )
            : h.props.look === "button"
            ? Button(h, { element: ComboboxTrigger(h, combobox), variant: "outline" })
              .attr("aria-label", "Fruit")
              .children(ComboboxValue(h, combobox, { placeholder: "Select a fruit" }), h.span.children("+"))
            : SelectButton(h, { element: ComboboxTrigger(h, combobox) })
              .attr("aria-label", "Fruit")
              .children(ComboboxValue(h, combobox, { placeholder: "Select a fruit" })),
          h.props.look === "select" || h.props.look === "button"
            ? ComboboxPopup(h, combobox)?.attr("aria-label", "Fruits").children(
              h.div.class("border-b p-2").children(
                ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Search fruits")
              ),
              ComboboxList(h, combobox, {
                children: combobox.items.map((item) =>
                  ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                )
              })
            )
            : popup(h, combobox, { class: h.props.popupClass }),
          h.button.attr("type", "submit").id("submit").children("Submit"),
          model.submitted && h.p.id("submitted").children("Submitted")
        )
    })
})

const FruitFieldMessage = UiSchema.TaggedEnum({
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  PickedFruit: { fruit: Schema.NullOr(Schema.String) },
  RequestedInputValueFruit: { text: Schema.String },
  ClickedTrigger: {}
})

const MarkTrigger = Mount.make("MarkTrigger", {}, (trigger: HTMLElement) =>
  Effect.sync(() => {
    trigger.title = "Marked"
    return Component.noop
  }))

// As `ComboboxTrigger`'s docs write it: the field and the combobox share an id.
const FruitField = Html.component({
  name: "FruitField",
  props: Schema.Struct({ ownMount: Schema.optional(Schema.Boolean) }),
  model: Schema.Struct({
    open: Schema.Boolean,
    fruit: Schema.NullOr(Schema.String),
    text: Schema.String,
    clicks: Schema.Number
  }),
  message: FruitFieldMessage
}).make({
  init: () => ({ open: false, fruit: null, text: "", clicks: 0 }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit }),
    RequestedInputValueFruit: ($, { text }) => $.evolve({ text }),
    ClickedTrigger: ($) => $.evolve({ clicks: $.model.clicks + 1 })
  },
  view: (h, model) =>
    h.form.class("w-96 p-20").attr("data-clicks", `${model.clicks}`).children(
      Field(h, {
        props: { id: "fruit" },
        view: (field) =>
          Combobox(h, {
            props: {
              ...comboboxDefaults,
              id: "fruit",
              inputInPopup: true,
              inputValue: model.text,
              items: fruits,
              name: "fruit",
              open: model.open,
              value: model.fruit
            },
            onEmit: {
              RequestedOpen: () => FruitFieldMessage.RequestedOpenFruits(),
              RequestedClose: () => FruitFieldMessage.RequestedCloseFruits(),
              Picked: ({ value }) => FruitFieldMessage.PickedFruit({ fruit: typeof value === "string" ? value : null }),
              RequestedInputValue: ({ inputValue }) => FruitFieldMessage.RequestedInputValueFruit({ text: inputValue }),
              Highlighted: () => undefined,
              Settled: () => undefined
            },
            view: (combobox) =>
              field.focusWithin(FieldRoot(h, field)).children(
                FieldLabel(h, field).children("Fruit"),
                SelectButton(h, {
                  element: ComboboxTrigger(h, combobox, {
                    element: field.member(h.props.ownMount === true ? h.button.onMount(MarkTrigger()) : h.button)
                  })
                })
                  .on("click", FruitFieldMessage.ClickedTrigger())
                  .children(ComboboxValue(h, combobox, { placeholder: "Select a fruit" })),
                ComboboxPopup(h, combobox)?.attr("aria-label", "Fruits").children(
                  h.div.class("border-b p-2").children(
                    ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Search fruits")
                  ),
                  ComboboxList(h, combobox, {
                    children: combobox.items.map((item) =>
                      ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                    )
                  })
                )
              )
          })
      })
    )
})

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=combobox-${name}]`)
const slots = (name: string) => Array.from(document.querySelectorAll<HTMLElement>(`[data-slot=combobox-${name}]`))
const input = () => slot("input") as HTMLInputElement
const chipsInput = () => slot("chips-input") as HTMLInputElement
const texts = (name: string) => slots(name).map((node) => node.textContent)
const highlighted = () => document.querySelector("[data-slot=combobox-item][data-highlighted]")?.textContent
const item = (label: string) => slots("item").find((candidate) => candidate.textContent === label)!
const submittedValues = () => new FormData(document.querySelector("form")!).getAll("fruit")

const opened = () => vi.waitFor(() => expect(slot("positioner")).not.toBeNull())
const closed = () => vi.waitFor(() => expect(slot("positioner")).toBeNull())

describe("combobox", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("opens on a press under its input, filters by typing, and a click selects", async () => {
    mounted = await mount(FruitPicker, { look: "input" })
    await userEvent.click(input())
    await opened()
    expect(slots("item")).toHaveLength(10)
    const anchor = input().getBoundingClientRect()
    await vi.waitFor(() => {
      const box = slot("positioner")!.getBoundingClientRect()
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(box.left).toBeCloseTo(anchor.left, 0)
      expect(box.width).toBeCloseTo(anchor.width, 0)
      expect(box.height).toBeGreaterThan(100)
    })

    await userEvent.keyboard("gr")
    await vi.waitFor(() => expect(texts("item")).toEqual(["Grape"]))
    // A group with no match goes, with its label.
    expect(texts("group-label")).toEqual(["Popular"])
    expect(slot("status")!.textContent).toBe("1 found")
    await userEvent.click(item("Grape"))
    await closed()
    await vi.waitFor(() => expect(input().value).toBe("Grape"))
    await vi.waitFor(() => expect(submittedValues()).toEqual(["grape"]))
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))

    // Opened again, every option shows, and the selected one is checked.
    await userEvent.click(input())
    await opened()
    await vi.waitFor(() => expect(slots("item")).toHaveLength(10))
    expect(item("Grape").getAttribute("aria-selected")).toBe("true")
    expect(item("Grape").querySelector("svg")!.getBoundingClientRect().width).toBe(16)
    expect(document.querySelectorAll("[data-slot=combobox-item] svg")).toHaveLength(1)
  })

  it("shows the empty message, and Escape puts the selected label back", async () => {
    mounted = await mount(FruitPicker, { look: "input", fruit: "kiwi" })
    await userEvent.click(input())
    await opened()
    await userEvent.fill(input(), "zzz")
    await vi.waitFor(() => expect(slot("empty")!.textContent).toBe("No fruit found."))
    expect(slots("item")).toHaveLength(0)
    expect(slot("list")!.getBoundingClientRect().height).toBe(0)
    await userEvent.keyboard("{Escape}")
    await closed()
    await vi.waitFor(() => expect(input().value).toBe("Kiwi"))
  })

  it("moves with the arrow keys and picks with Enter", async () => {
    mounted = await mount(FruitPicker, { look: "input" })
    await userEvent.tab()
    expect(document.activeElement).toBe(input())
    await userEvent.keyboard("{ArrowDown}")
    await opened()
    await vi.waitFor(() => expect(highlighted()).toBe("Apple"))
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await vi.waitFor(() => expect(highlighted()).toBe("Orange"))
    await vi.waitFor(() => expect(input().getAttribute("aria-activedescendant")).toBe(item("Orange").id))
    await userEvent.keyboard("{ArrowUp}{Enter}")
    await closed()
    await vi.waitFor(() => expect(input().value).toBe("Banana"))
    await vi.waitFor(() => expect(submittedValues()).toEqual(["banana"]))
  })

  it("autoHighlight: typing highlights the first match, so Enter picks it", async () => {
    mounted = await mount(FruitPicker, { look: "input", autoHighlight: true })
    await userEvent.click(input())
    await userEvent.keyboard("pea")
    await vi.waitFor(() => expect(highlighted()).toBe("Peach"))
    await userEvent.keyboard("{Enter}")
    await closed()
    await vi.waitFor(() => expect(input().value).toBe("Peach"))
  })

  it("the trigger toggles the popup, and gives way to the clear button once something is selected", async () => {
    mounted = await mount(FruitPicker, { look: "input" })
    expect(slot("clear")).toBeNull()
    await userEvent.click(slot("trigger")!)
    await opened()
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    // The popup is as wide as the input, not as the trigger.
    await vi.waitFor(() =>
      expect(slot("positioner")!.getBoundingClientRect().width).toBeCloseTo(input().getBoundingClientRect().width, 0)
    )
    await userEvent.click(slot("trigger")!)
    await closed()
    await userEvent.click(slot("trigger")!)
    await opened()
    await userEvent.click(item("Mango"))
    await closed()
    await vi.waitFor(() => expect(getComputedStyle(slot("trigger")!).display).toBe("none"))
    await userEvent.click(slot("clear")!)
    await vi.waitFor(() => expect(slot("clear")).toBeNull())
    await vi.waitFor(() => expect(input().value).toBe(""))
    await vi.waitFor(() => expect(submittedValues().filter((value) => value !== "")).toEqual([]))
    await vi.waitFor(() => expect(getComputedStyle(slot("trigger")!).display).toBe("flex"))
  })

  it("closes on a press outside", async () => {
    mounted = await mount(FruitPicker, { look: "input" })
    await userEvent.click(input())
    await opened()
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await closed()
  })

  it("required: a form without a value isn't submitted, and one with a value is", async () => {
    mounted = await mount(FruitPicker, { look: "input" })
    await userEvent.click(document.querySelector<HTMLElement>("#submit")!)
    await mounted.settle()
    expect(document.querySelector("#submitted")).toBeNull()
    await mounted.unmount()
    mounted = await mount(FruitPicker, { look: "input", fruit: "apple" })
    await userEvent.click(document.querySelector<HTMLElement>("#submit")!)
    await vi.waitFor(() => expect(document.querySelector("#submitted")).not.toBeNull())
  })

  it("disabled: nothing opens it", async () => {
    mounted = await mount(FruitPicker, { look: "input", fruit: "apple", disabled: true })
    expect(input().disabled).toBe(true)
    await userEvent.click(slot("clear")!, { force: true })
    await mounted.settle()
    expect(input().value).toBe("Apple")
    expect(slot("positioner")).toBeNull()
  })

  it("marks the first and the last frames of the popup, and removes it after its exit transition", async () => {
    // The design's own classes animate nothing: these are a consumer's.
    mounted = await mount(
      FruitPicker,
      {
        look: "input",
        popupClass:
          "duration-200 has-data-starting-style:scale-90 has-data-starting-style:opacity-0 has-data-ending-style:scale-90 has-data-ending-style:opacity-0"
      },
      { motion: true }
    )
    const seen: Array<string> = []
    const observer = new MutationObserver(() => {
      const element = slot("popup")
      const state = element === null
        ? "gone"
        : ["data-open", "data-closed", "data-starting-style", "data-ending-style"]
          .filter((name) => element.hasAttribute(name)).join(" ")
      if (seen.at(-1) !== state) seen.push(state)
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    const moved: Array<string> = []
    const record = (event: TransitionEvent) => {
      if (event.target === slot("popup")?.parentElement) moved.push(event.propertyName)
    }
    document.addEventListener("transitionrun", record)
    await userEvent.click(input())
    await vi.waitFor(() => expect(seen).toEqual(["data-open data-starting-style", "data-open"]))
    const box = slot("popup")!.parentElement!
    await vi.waitFor(() => expect(getComputedStyle(box).opacity).toBe("1"))
    expect(moved.sort()).toEqual(["opacity", "scale"])
    moved.length = 0
    await userEvent.keyboard("{Escape}")
    await closed()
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

describe("combobox with chips", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("adds a chip for each pick, under the frame, and submits every value", async () => {
    mounted = await mount(FruitPicker, { look: "chips" })
    await userEvent.click(chipsInput())
    await opened()
    await userEvent.click(item("Apple"))
    await vi.waitFor(() => expect(texts("chip")).toEqual(["Apple"]))
    // Several can be picked before it closes. The frame grows with the chips, and the popup follows it.
    expect(slot("positioner")).not.toBeNull()
    expect(document.activeElement).toBe(chipsInput())
    await userEvent.click(item("Kiwi"))
    await vi.waitFor(() => expect(texts("chip")).toEqual(["Apple", "Kiwi"]))
    expect(submittedValues()).toEqual(["apple", "kiwi"])
    await vi.waitFor(() => expect(item("Apple").querySelector("svg")).not.toBeNull())
    const frame = slot("chips")!.getBoundingClientRect()
    await vi.waitFor(() => {
      const box = slot("positioner")!.getBoundingClientRect()
      expect(box.left).toBeCloseTo(frame.left, 0)
      expect(box.width).toBeCloseTo(frame.width, 0)
      expect(box.top).toBeCloseTo(slot("chips")!.getBoundingClientRect().bottom + 4, 0)
    })
    // A second press takes it out again.
    await userEvent.click(item("Apple"))
    await vi.waitFor(() => expect(texts("chip")).toEqual(["Kiwi"]))
    await userEvent.keyboard("{Escape}")
    await closed()
  })

  it("the input sits beside the chips, as a child of the frame", async () => {
    mounted = await mount(FruitPicker, { look: "chips", fruit: ["apple"] })
    expect(chipsInput().parentElement).toBe(slot("chips"))
    expect(chipsInput().previousElementSibling).toBe(slot("chip"))
    expect(chipsInput().getBoundingClientRect().top).toBeCloseTo(slot("chip")!.getBoundingClientRect().top, 0)
    expect(chipsInput().getBoundingClientRect().height).toBe(24)
  })

  it("removes a chip with its button, and the last one with Backspace", async () => {
    mounted = await mount(FruitPicker, { look: "chips", fruit: ["apple", "kiwi", "pear"] })
    await userEvent.click(slots("chip-remove")[1]!)
    await vi.waitFor(() => expect(texts("chip")).toEqual(["Apple", "Pear"]))
    await userEvent.click(chipsInput())
    await userEvent.keyboard("{Backspace}")
    await vi.waitFor(() => expect(texts("chip")).toEqual(["Apple"]))
    await vi.waitFor(() => expect(submittedValues()).toEqual(["apple"]))
  })

  it("moves between the chips with the arrow keys", async () => {
    mounted = await mount(FruitPicker, { look: "chips", fruit: ["apple", "kiwi"] })
    chipsInput().focus()
    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(document.activeElement).toBe(slots("chip")[1]))
    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(document.activeElement).toBe(slots("chip")[0]))
    await userEvent.keyboard("{Delete}")
    await vi.waitFor(() => expect(texts("chip")).toEqual(["Kiwi"]))
    await userEvent.keyboard("{ArrowRight}")
    await vi.waitFor(() => expect(document.activeElement).toBe(chipsInput()))
  })

  it("read-only: a chip can't be removed", async () => {
    mounted = await mount(FruitPicker, { look: "chips", fruit: ["apple"], readOnly: true })
    await userEvent.click(slot("chip-remove")!, { force: true })
    await mounted.settle()
    expect(texts("chip")).toEqual(["Apple"])
  })
})

describe("combobox with its input in the popup", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("the button opens it, focus moves to the input, and the pick shows in the button", async () => {
    mounted = await mount(FruitPicker, { look: "select" })
    expect(slot("trigger")!.textContent).toBe("Select a fruit")
    expect(slot("trigger")!.hasAttribute("data-placeholder")).toBe(true)
    await userEvent.click(slot("trigger")!)
    await opened()
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    const anchor = slot("trigger")!.getBoundingClientRect()
    await vi.waitFor(() => {
      const box = slot("positioner")!.getBoundingClientRect()
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(box.width).toBeCloseTo(anchor.width, 0)
    })
    await userEvent.keyboard("ban")
    await vi.waitFor(() => expect(texts("item")).toEqual(["Banana"]))
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await closed()
    await vi.waitFor(() => expect(slot("trigger")!.textContent).toBe("Banana"))
    expect(slot("trigger")!.hasAttribute("data-placeholder")).toBe(false)
    await vi.waitFor(() => expect(submittedValues()).toEqual(["banana"]))
    await vi.waitFor(() => expect(document.activeElement).toBe(slot("trigger")))

    await userEvent.keyboard("{ArrowDown}")
    await opened()
    await vi.waitFor(() => expect(slots("item")).toHaveLength(10))
    await userEvent.keyboard("{Escape}")
    await closed()
    await vi.waitFor(() => expect(slot("trigger")!.textContent).toBe("Banana"))
  })

  it("the button stays the child of its container, and submits every value", async () => {
    mounted = await mount(FruitPicker, { look: "select", multiple: true, fruit: ["apple", "kiwi"] })
    expect(slot("trigger")!.parentElement).toBe(document.querySelector("form"))
    expect(submittedValues()).toEqual(["apple", "kiwi"])
    await userEvent.click(slot("trigger")!)
    await opened()
    await userEvent.click(item("Pear"))
    await vi.waitFor(() => expect(submittedValues()).toEqual(["apple", "kiwi", "pear"]))
    await vi.waitFor(() => expect(slot("trigger")!.textContent).toBe("Apple, Kiwi, Pear"))
    // The inputs are the button's last children, outside the span that cuts the label short.
    const children = Array.from(slot("trigger")!.children, (node) => node.tagName.toLowerCase())
    expect(children.slice(0, 2)).toEqual(["span", "svg"])
    expect(children.slice(2)).toEqual(Array.from(slot("trigger")!.querySelectorAll("input"), () => "input"))
    expect(children.length).toBeGreaterThan(4)
  })

  it("required: a form without a value isn't submitted, and one with a value is", async () => {
    mounted = await mount(FruitPicker, { look: "select" })
    await userEvent.click(document.querySelector<HTMLElement>("#submit")!)
    await vi.waitFor(() => expect(document.activeElement).toBe(slot("trigger")))
    expect(document.querySelector("#submitted")).toBeNull()
    await userEvent.keyboard("{ArrowDown}")
    await opened()
    await userEvent.click(item("Kiwi"))
    await closed()
    await userEvent.click(document.querySelector<HTMLElement>("#submit")!)
    await vi.waitFor(() => expect(document.querySelector("#submitted")).not.toBeNull())
    await vi.waitFor(() => expect(submittedValues()).toEqual(["kiwi"]))
  })

  it("a button's hidden form inputs are its last children, after its label", async () => {
    mounted = await mount(FruitPicker, { look: "button", fruit: "apple" })
    const parts = () =>
      Array.from(slot("trigger")!.childNodes, (node) =>
        node instanceof HTMLInputElement ? `input ${node.value}` : node.textContent)
    expect(slot("trigger")!.parentElement).toBe(document.querySelector("form"))
    expect(parts()).toEqual(["Apple", "+", "input apple"])
    await userEvent.click(slot("trigger")!)
    await opened()
    await userEvent.click(item("Pear"))
    await closed()
    await vi.waitFor(() => expect(parts()).toEqual(["Pear", "+", "input pear"]))
    await vi.waitFor(() => expect(submittedValues()).toEqual(["pear"]))
  })

  it("opens from a FieldLabel, and focus moves to the input", async () => {
    mounted = await mount(FruitField)
    const label = document.querySelector<HTMLLabelElement>("[data-slot=field-label]")!
    const clicks = () => document.querySelector("form")!.getAttribute("data-clicks")
    expect(label.control).toBe(slot("trigger"))
    await userEvent.click(label)
    await opened()
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    // It is one click for the consumer too.
    await vi.waitFor(() => expect(clicks()).toBe("1"))
    // While it's open, a click on the label leaves it open.
    await userEvent.click(label)
    await vi.waitFor(() => expect(clicks()).toBe("2"))
    await mounted.settle()
    expect(slot("trigger")!.getAttribute("aria-expanded")).toBe("true")
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    await userEvent.keyboard("ban")
    await vi.waitFor(() => expect(texts("item")).toEqual(["Banana"]))
    await userEvent.keyboard("{Escape}")
    await closed()
    await vi.waitFor(() => expect(document.activeElement).toBe(slot("trigger")))
    // A press of the trigger itself opens it once, and it stays open.
    await userEvent.click(slot("trigger")!)
    await opened()
    await vi.waitFor(() => expect(clicks()).toBe("3"))
    await mounted.settle()
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    await vi.waitFor(() => expect(texts("item")).toHaveLength(10))
    await userEvent.click(item("Pear"))
    await closed()
    await vi.waitFor(() => expect(submittedValues()).toEqual(["pear"]))
  })

  it("keeps a mount of the caller's own on the button", async () => {
    mounted = await mount(FruitField, { ownMount: true })
    expect(slot("trigger")!.title).toBe("Marked")
    await userEvent.click(slot("trigger")!)
    await opened()
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
  })
})
