import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox, Field, Select } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { ComboboxTrigger, ComboboxValue } from "#ui/combobox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Group, GroupSeparator } from "#ui/group"
import {
  SelectButton,
  selectDefaults,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectPopup,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "#ui/select"
import { mount, type Mounted } from "../support/mount.ts"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { disabled: true, label: "Astro", value: "astro" },
  { label: "Remix", value: "remix" }
]

const FrameworkMessage = UiSchema.TaggedEnum({
  RequestedOpenFrameworks: {},
  RequestedCloseFrameworks: {},
  PickedFramework: { value: Schema.NullOr(Schema.String) }
})

const Framework = Html.component({
  name: "Framework",
  props: Schema.Struct({ aligned: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: FrameworkMessage
}).make({
  init: () => ({ open: false, value: null }),
  update: {
    RequestedOpenFrameworks: ($) => $.evolve({ open: true }),
    RequestedCloseFrameworks: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    h.form.children(
      Select(h, {
        props: {
          ...selectDefaults,
          alignItemWithTrigger: h.props.aligned,
          items: frameworks,
          name: "framework",
          open: model.open,
          value: model.value
        },
        onEmit: {
          Picked: ({ value }) => FrameworkMessage.PickedFramework({ value: typeof value === "string" ? value : null }),
          RequestedClose: () => FrameworkMessage.RequestedCloseFrameworks(),
          RequestedOpen: () => FrameworkMessage.RequestedOpenFrameworks(),
          Settled: () => undefined
        },
        view: (select) =>
          h.div.class("mx-auto flex h-[30rem] w-64 flex-col justify-center").children(
            SelectLabel(h, select).children("Framework"),
            SelectTrigger(h, select).children(SelectValue(h, select, { placeholder: "Select a framework" })),
            SelectPopup(h, select)?.children(
              SelectGroup(h, select, { group: "web" }).children(
                SelectGroupLabel(h, select, { group: "web" }).children("Web"),
                SelectSeparator(h, select),
                frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
              )
            )
          )
      })
    )
})

const LanguagesMessage = UiSchema.TaggedEnum({
  RequestedOpenLanguages: {},
  RequestedCloseLanguages: {},
  PickedLanguages: { languages: Schema.Array(Schema.String) }
})

const languages = ["Go", "Python", "Rust"].map((label) => ({ label, value: label.toLowerCase() }))

const Languages = Html.component({
  name: "Languages",
  model: Schema.Struct({ open: Schema.Boolean, languages: Schema.Array(Schema.String) }),
  message: LanguagesMessage
}).make({
  init: () => ({ open: false, languages: ["go"] }),
  update: {
    RequestedOpenLanguages: ($) => $.evolve({ open: true }),
    RequestedCloseLanguages: ($) => $.evolve({ open: false }),
    PickedLanguages: ($, { languages }) => $.evolve({ languages })
  },
  view: (h, model) =>
    h.form.children(
      Field(h, {
        view: (field) =>
          Select(h, {
            props: {
              ...selectDefaults,
              alignItemWithTrigger: false,
              items: languages,
              multiple: true,
              name: "languages",
              open: model.open,
              value: model.languages
            },
            onEmit: {
              Picked: ({ value }) => LanguagesMessage.PickedLanguages({ languages: Array.isArray(value) ? value : [] }),
              RequestedClose: () => LanguagesMessage.RequestedCloseLanguages(),
              RequestedOpen: () => LanguagesMessage.RequestedOpenLanguages(),
              Settled: () => undefined
            },
            view: (select) =>
              field.focusWithin(FieldRoot(h, field)).children(
                SelectLabel(h, select).children("Languages"),
                SelectTrigger(h, select, { element: field.member(h.button) }).children(
                  SelectValue(h, select).children(`${model.languages.length} picked`)
                ),
                SelectPopup(h, select)?.children(
                  languages.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                )
              )
          })
      })
    )
})

const options = Array.from({ length: 60 }, (_, index) => ({ label: `Option ${index + 1}`, value: `option-${index + 1}` }))

const LongList = Html.component({
  name: "LongList",
  props: Schema.Struct({ aligned: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.String }),
  message: FrameworkMessage
}).make({
  init: () => ({ open: false, value: "option-30" }),
  update: {
    RequestedOpenFrameworks: ($) => $.evolve({ open: true }),
    RequestedCloseFrameworks: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { value }) => $.evolve({ value: value ?? "" })
  },
  view: (h, model) =>
    Select(h, {
      props: { ...selectDefaults, alignItemWithTrigger: h.props.aligned, items: options, open: model.open, value: model.value },
      onEmit: {
        Picked: ({ value }) => FrameworkMessage.PickedFramework({ value: typeof value === "string" ? value : null }),
        RequestedClose: () => FrameworkMessage.RequestedCloseFrameworks(),
        RequestedOpen: () => FrameworkMessage.RequestedOpenFrameworks(),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.class("mx-auto flex h-[30rem] w-64 items-center").children(
          SelectTrigger(h, select).attr("aria-label", "Option").children(SelectValue(h, select)),
          SelectPopup(h, select)?.children(
            options.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
          )
        )
    })
})

const FrameworkFieldMessage = UiSchema.TaggedEnum({
  RequestedOpenFrameworks: {},
  RequestedCloseFrameworks: {},
  PickedFramework: { value: Schema.NullOr(Schema.String) },
  ClickedTrigger: {}
})

// As `SelectTrigger`'s docs write it: the field and the select share an id.
const FrameworkField = Html.component({
  name: "FrameworkField",
  props: Schema.Struct({ value: Schema.NullOr(Schema.String) }),
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String), clicks: Schema.Number }),
  message: FrameworkFieldMessage
}).make({
  init: ({ props }) => ({ open: false, value: props.value, clicks: 0 }),
  update: {
    RequestedOpenFrameworks: ($) => $.evolve({ open: true }),
    RequestedCloseFrameworks: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { value }) => $.evolve({ value }),
    ClickedTrigger: ($) => $.evolve({ clicks: $.model.clicks + 1 })
  },
  view: (h, model) =>
    h.form.class("mx-auto flex h-[30rem] w-64 flex-col justify-center").attr("data-clicks", `${model.clicks}`).children(
      Field(h, {
        props: { id: "framework" },
        view: (field) =>
          Select(h, {
            props: {
              ...selectDefaults,
              // Below the trigger, so it doesn't open under the pointer that is still on the label.
              alignItemWithTrigger: false,
              id: "framework",
              items: frameworks,
              name: "framework",
              open: model.open,
              required: true,
              value: model.value
            },
            onEmit: {
              Picked: ({ value }) =>
                FrameworkFieldMessage.PickedFramework({ value: typeof value === "string" ? value : null }),
              RequestedClose: () => FrameworkFieldMessage.RequestedCloseFrameworks(),
              RequestedOpen: () => FrameworkFieldMessage.RequestedOpenFrameworks(),
              Settled: () => undefined
            },
            view: (select) =>
              field.focusWithin(FieldRoot(h, field)).children(
                FieldLabel(h, field).children("Framework"),
                SelectTrigger(h, select, { element: field.member(h.button) })
                  .on("click", FrameworkFieldMessage.ClickedTrigger())
                  .children(SelectValue(h, select, { placeholder: "Select a framework" })),
                SelectPopup(h, select)?.children(
                  frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                )
              )
          })
      })
    )
})

const ProtocolGroup = Html.component({
  name: "ProtocolGroup",
  model: Schema.Struct({}),
  message: FrameworkMessage
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.form.children(
      Select(h, {
        props: { ...selectDefaults, items: languages, multiple: true, name: "languages", open: false, value: ["go", "rust"] },
        onEmit: {
          Picked: () => undefined,
          RequestedClose: () => undefined,
          RequestedOpen: () => undefined,
          Settled: () => undefined
        },
        view: (select) =>
          Group(h).children(
            SelectTrigger(h, select).attr("aria-label", "Languages").children(SelectValue(h, select)),
            GroupSeparator(h),
            SelectButton(h).children("More")
          )
      })
    )
})

const PressMessage = UiSchema.TaggedEnum({ PressedOptions: {} })

const Presses = Html.component({
  name: "Presses",
  model: Schema.Struct({ presses: Schema.Number }),
  message: PressMessage
}).make({
  init: () => ({ presses: 0 }),
  update: { PressedOptions: ($) => $.evolve({ presses: $.model.presses + 1 }) },
  view: (h, model) => SelectButton(h).on("click", PressMessage.PressedOptions()).children(`${model.presses} presses`)
})

const LanguageButton = Html.component({
  name: "LanguageButton",
  props: Schema.Struct({ value: Schema.Union([Schema.String, Schema.Array(Schema.String)]) }),
  model: Schema.Struct({}),
  message: FrameworkMessage
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.form.children(
      Combobox(h, {
        props: {
          inputInPopup: true,
          inputValue: "",
          items: languages,
          multiple: Array.isArray(h.props.value),
          name: "language",
          open: false,
          required: true,
          value: h.props.value
        },
        onEmit: {
          Highlighted: () => undefined,
          Picked: () => undefined,
          RequestedClose: () => undefined,
          RequestedInputValue: () => undefined,
          RequestedOpen: () => undefined,
          Settled: () => undefined
        },
        view: (combobox) =>
          SelectButton(h, { element: ComboboxTrigger(h, combobox) }).attr("aria-label", "Language").children(
            ComboboxValue(h, combobox)
          )
      })
    )
})

// Long enough for a busy machine: every step waits for what it leads to.
const until = <T>(check: () => T | Promise<T>) => vi.waitFor(check, { timeout: 8000 })

describe("select", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    document.documentElement.removeAttribute("dir")
  })

  const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
  const popup = () => slot("select-popup")
  const trigger = () => slot("select-trigger")!
  const value = () => slot("select-value")!.textContent
  const item = (label: string) =>
    Array.from(document.querySelectorAll<HTMLElement>("[data-slot=select-item]")).find((node) => node.textContent === label)!
  const opened = () => until(() => expect(popup()).not.toBeNull())
  const closed = () => until(() => expect(popup()).toBeNull())
  const focusBack = () => until(() => expect(document.activeElement).toBe(trigger()))
  const highlighted = (label: string) =>
    until(() => {
      expect(document.querySelector("[data-highlighted]")?.textContent).toBe(label)
      expect(document.activeElement?.textContent).toBe(label)
    })
  const center = (element: Element) => {
    const rect = element.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, left: rect.left }
  }

  it("opens over the trigger on a press and picks an item, with the text staying in place", async () => {
    mounted = await mount(Framework, { aligned: true })
    expect(value()).toBe("Select a framework")
    expect(trigger().hasAttribute("data-placeholder")).toBe(true)

    await userEvent.click(trigger())
    // The press that opened it moves focus into it, and leaves it open for the next one.
    await until(() => {
      expect(popup()!.contains(document.activeElement)).toBe(true)
      expect(trigger().getAttribute("aria-expanded")).toBe("true")
      expect(slot("select-positioner")!.getAttribute("data-side")).toBe("none")
    })

    await userEvent.click(item("Vite"))
    await until(() => {
      expect(popup()).toBeNull()
      expect(value()).toBe("Vite")
      expect(trigger().hasAttribute("data-placeholder")).toBe(false)
      expect(document.activeElement).toBe(trigger())
      expect(new FormData(document.querySelector("form")!).get("framework")).toBe("vite")
    })

    await userEvent.click(trigger())
    await opened()
    // The selected item's text covers the trigger's.
    await until(() => {
      const text = center(item("Vite").querySelector("[data-select-item-text]")!)
      const shown = center(slot("select-value")!)
      expect(text.left).toBeCloseTo(shown.left, 0)
      expect(text.y).toBeCloseTo(shown.y, 0)
    })
    expect(item("Vite").getAttribute("aria-selected")).toBe("true")
    expect(item("Vite").querySelector("svg")).not.toBeNull()
    expect(item("Next.js").querySelector("svg")).toBeNull()
  })

  it("moves with the arrow keys, Home, End and typing, and picks with Enter", async () => {
    mounted = await mount(Framework, { aligned: true })
    trigger().focus()
    await userEvent.keyboard("{ArrowDown}")
    await opened()
    await highlighted("Next.js")
    await userEvent.keyboard("{ArrowDown}")
    await highlighted("Vite")
    await userEvent.keyboard("{End}")
    await highlighted("Remix")
    await userEvent.keyboard("{ArrowUp}")
    await highlighted("Astro")
    // A disabled item can be reached, not picked: the popup is still there for the next key.
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard("{Home}")
    await highlighted("Next.js")
    expect(value()).toBe("Select a framework")
    await userEvent.keyboard("v")
    await highlighted("Vite")
    await userEvent.keyboard("{Enter}")
    await until(() => {
      expect(popup()).toBeNull()
      expect(value()).toBe("Vite")
      expect(document.activeElement).toBe(trigger())
    })
  })

  it("closes on Escape and on a press outside, picking nothing", async () => {
    mounted = await mount(Framework, { aligned: true })
    await userEvent.click(trigger())
    await opened()
    await userEvent.keyboard("{Escape}")
    await closed()
    await focusBack()

    await userEvent.click(trigger())
    await opened()
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await closed()
    expect(value()).toBe("Select a framework")
  })

  it("opens below the trigger when it isn't aligned with it, 4px away", async () => {
    mounted = await mount(Framework, { aligned: false })
    await userEvent.click(trigger())
    await opened()
    await until(() => {
      const box = popup()!.getBoundingClientRect()
      const anchor = trigger().getBoundingClientRect()
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(box.left).toBeCloseTo(anchor.left, 0)
      expect(box.width).toBeCloseTo(anchor.width, 0)
      expect(box.height).toBeGreaterThan(100)
    })
    await until(() => expect(trigger().getAttribute("data-popup-side")).toBe("bottom"))
    // Hovering highlights.
    await userEvent.hover(item("Remix"))
    await highlighted("Remix")
  })

  it("focuses the trigger from its label, which names it", async () => {
    mounted = await mount(Framework, { aligned: true })
    await userEvent.click(slot("select-label")!)
    await until(() => expect(document.activeElement).toBe(trigger()))
    expect(popup()).toBeNull()
    expect(trigger().getAttribute("aria-labelledby")).toBe(slot("select-label")!.id)
  })

  it("stays open while several values are toggled, in a field", async () => {
    mounted = await mount(Languages)
    await userEvent.click(trigger())
    await opened()
    await userEvent.click(item("Rust"))
    await until(() => {
      expect(value()).toBe("2 picked")
      expect(new FormData(document.querySelector("form")!).getAll("languages")).toEqual(["go", "rust"])
    })
    await userEvent.click(item("Go"))
    await until(() => expect(value()).toBe("1 picked"))
    expect(popup()).not.toBeNull()
    expect(item("Rust").querySelector("svg")).not.toBeNull()
    expect(item("Go").querySelector("svg")).toBeNull()
    // Focus in the popup is still focus in the field.
    expect(slot("field")!.hasAttribute("data-touched")).toBe(false)
    await userEvent.keyboard("{Escape}")
    await closed()
    expect(new FormData(document.querySelector("form")!).getAll("languages")).toEqual(["rust"])
  })

  it("scrolls a long list from its arrows and keeps its place as they come and go", async () => {
    mounted = await mount(LongList, { aligned: false })
    await userEvent.click(trigger())
    await opened()
    const list = slot("select-list")!
    // The selected item is scrolled into view, with more above and below.
    await until(() => {
      expect(slot("select-scroll-up-arrow")).not.toBeNull()
      expect(slot("select-scroll-down-arrow")).not.toBeNull()
    })
    const before = list.scrollTop
    await userEvent.hover(slot("select-scroll-up-arrow")!)
    await until(() => expect(list.scrollTop).toBeLessThan(before))
    // All the way up, where its arrow goes and the list is the same element, still at its place.
    await until(() => {
      expect(list.scrollTop).toBe(0)
      expect(slot("select-scroll-up-arrow")).toBeNull()
    })
    expect(slot("select-list")).toBe(list)
    // Off the arrow, or it would scroll on.
    await userEvent.hover(item("Option 5"))
    list.scrollTop = 300
    await until(() => expect(slot("select-scroll-up-arrow")).not.toBeNull())
    expect(slot("select-list")).toBe(list)
    expect(list.scrollTop).toBe(300)
  })

  it("keeps the 10px gap to the page's edges as an aligned list grows", async () => {
    mounted = await mount(LongList, { aligned: true })
    await userEvent.click(trigger())
    await opened()
    await until(() => {
      const box = popup()!.getBoundingClientRect()
      expect(box.top).toBeGreaterThanOrEqual(10)
      expect(box.bottom).toBeLessThanOrEqual(window.innerHeight - 10)
      expect(box.height).toBeGreaterThan(300)
      expect(slot("select-scroll-down-arrow")).not.toBeNull()
    })
    slot("select-list")!.scrollTop = 1200
    await until(() => {
      const box = popup()!.getBoundingClientRect()
      expect(box.top).toBeCloseTo(10, 0)
      expect(box.bottom).toBeCloseTo(window.innerHeight - 10, 0)
    })
  })

  it("marks the open and the closed popup, and leaves once it is closed", async () => {
    mounted = await mount(Framework, { aligned: false }, { motion: true })
    const seen = new Set<string>()
    const observer = new MutationObserver(() => {
      const node = popup()
      for (const name of ["data-open", "data-closed", "data-starting-style", "data-ending-style"]) {
        if (node?.hasAttribute(name) === true) seen.add(name)
      }
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    await userEvent.click(trigger())
    await until(() => {
      expect(popup()!.hasAttribute("data-open")).toBe(true)
      expect(popup()!.hasAttribute("data-starting-style")).toBe(false)
    })
    await userEvent.keyboard("{Escape}")
    await closed()
    observer.disconnect()
    expect(seen).toEqual(new Set(["data-open", "data-closed", "data-starting-style", "data-ending-style"]))
  })

  it("sends a press of a SelectButton, and keeps its label up to date", async () => {
    mounted = await mount(Presses)
    const button = slot("select-button")!
    expect(button.getAttribute("type")).toBe("button")
    await userEvent.click(button)
    await until(() => expect(button.textContent).toBe("1 presses"))
    expect(button.querySelector("svg")).not.toBeNull()
  })

  for (const { value, submitted } of [{ value: "go", submitted: ["go"] }, { value: ["go", "rust"], submitted: ["go", "rust"] }]) {
    it(`submits ${submitted.join(" and ")} from a SelectButton on a combobox's trigger, with no input in its label`, async () => {
      mounted = await mount(LanguageButton, { value })
      const button = slot("combobox-trigger")!
      const [label, chevrons, ...inputs] = Array.from(button.children)
      expect(label!.className).toContain("truncate")
      expect(label!.querySelector("input")).toBeNull()
      expect(label!.textContent).toBe(submitted.length === 1 ? "Go" : "Go, Rust")
      expect(chevrons!.tagName).toBe("svg")
      expect(inputs.length).toBeGreaterThan(0)
      expect(inputs.every((input) => input.tagName === "INPUT")).toBe(true)
      expect(button.lastElementChild!.tagName).toBe("INPUT")
      expect(new FormData(document.querySelector("form")!).getAll("language")).toEqual(submitted)
    })
  }

  it("covers the trigger's text with the selected item's right to left too", async () => {
    document.documentElement.dir = "rtl"
    mounted = await mount(Framework, { aligned: true })
    await userEvent.click(trigger())
    await opened()
    await userEvent.click(item("Vite"))
    await closed()
    await userEvent.click(trigger())
    await opened()
    await until(() => {
      expect(slot("select-positioner")!.getAttribute("data-side")).toBe("none")
      const text = item("Vite").querySelector("[data-select-item-text]")!.getBoundingClientRect()
      const shown = slot("select-value")!.getBoundingClientRect()
      expect(text.right).toBeCloseTo(shown.right, 0)
      expect(text.top + text.height / 2).toBeCloseTo(shown.top + shown.height / 2, 0)
      const box = popup()!.getBoundingClientRect()
      const anchor = trigger().getBoundingClientRect()
      expect(box.left).toBeLessThan(anchor.left)
      expect(box.right).toBeGreaterThan(anchor.right)
      expect(box.right).toBeLessThan(anchor.right + 30)
    })
  })

  for (const { picked, first } of [{ picked: "vite", first: "Vite" }, { picked: null, first: "Next.js" }]) {
    it(`opens from a FieldLabel, which names it, with ${first} highlighted`, async () => {
      mounted = await mount(FrameworkField, { value: picked })
      const label = slot("field-label") as HTMLLabelElement
      expect(label.control).toBe(trigger())
      await userEvent.click(label)
      await opened()
      await highlighted(first)
      // It is one click for the consumer too.
      await until(() => expect(document.querySelector("form")!.getAttribute("data-clicks")).toBe("1"))
      await userEvent.keyboard("{Escape}")
      await closed()
      await focusBack()
      // A press of the trigger itself opens it once, and stays open.
      await userEvent.click(trigger())
      await opened()
      await until(() => expect(document.querySelector("form")!.getAttribute("data-clicks")).toBe("2"))
      await userEvent.click(item("Remix"))
      await closed()
      await userEvent.click(label)
      await opened()
      await highlighted("Remix")
    })
  }

  it("submits its value, and blocks the form while a required one is missing, as a direct child of the field", async () => {
    mounted = await mount(FrameworkField, { value: null })
    const form = document.querySelector("form")!
    expect(trigger().parentElement).toBe(slot("field"))
    expect(form.checkValidity()).toBe(false)
    form.reportValidity()
    // The browser focuses the input it reports, which hands the focus to the trigger.
    await until(() => expect(document.activeElement).toBe(trigger()))
    await userEvent.click(trigger())
    await opened()
    await userEvent.click(item("Vite"))
    await until(() => {
      expect(popup()).toBeNull()
      expect(form.checkValidity()).toBe(true)
      expect(Array.from(new FormData(form))).toEqual([["framework", "vite"]])
    })
  })

  it("submits every value from a group, as its direct child", async () => {
    mounted = await mount(ProtocolGroup)
    expect(trigger().parentElement).toBe(slot("group"))
    expect(Array.from(new FormData(document.querySelector("form")!))).toEqual([["languages", "go"], ["languages", "rust"]])
  })
})
