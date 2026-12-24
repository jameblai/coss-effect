import { Button as CossButton } from "@coss/ui/components/button"
import {
  Combobox as CossCombobox,
  ComboboxChip as CossComboboxChip,
  ComboboxChips as CossComboboxChips,
  ComboboxChipsInput as CossComboboxChipsInput,
  ComboboxClear as CossComboboxClear,
  ComboboxCollection as CossComboboxCollection,
  ComboboxEmpty as CossComboboxEmpty,
  ComboboxGroup as CossComboboxGroup,
  ComboboxGroupLabel as CossComboboxGroupLabel,
  ComboboxInput as CossComboboxInput,
  ComboboxItem as CossComboboxItem,
  ComboboxList as CossComboboxList,
  ComboboxPopup as CossComboboxPopup,
  ComboboxRow as CossComboboxRow,
  ComboboxSeparator as CossComboboxSeparator,
  ComboboxStatus as CossComboboxStatus,
  ComboboxTrigger as CossComboboxTrigger,
  ComboboxValue as CossComboboxValue,
  useComboboxFilter
} from "@coss/ui/components/combobox"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { SelectButton as CossSelectButton } from "@coss/ui/components/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox, type ComboboxProps, Field } from "effect/ui/kit"
import { ChevronsUpDownIcon as CossChevronsUpDownIcon, SearchIcon as CossSearchIcon } from "lucide-react"
import { type ComponentProps, Fragment } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { ChevronsUpDownIcon, SearchIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  comboboxDefaults,
  ComboboxEmpty,
  comboboxFilter,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  type ComboboxInputOptions,
  ComboboxItem,
  ComboboxList,
  type ComboboxParts,
  ComboboxPopup,
  type ComboboxPopupOptions,
  ComboboxRow,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue
} from "#ui/combobox"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { SelectButton } from "#ui/select"
import { parity } from "../support/parity.tsx"

interface Item {
  readonly label: string
  readonly value: string
  readonly disabled?: boolean
}

const items: ReadonlyArray<Item> = [
  "Apple",
  "Banana",
  "Orange",
  "Grape",
  "Strawberry",
  "Mango",
  "Pineapple",
  "Kiwi",
  "Peach",
  "Pear"
].map((label) => ({ label, value: label.toLowerCase() }))
const [apple, banana, orange, grape, strawberry] = items as readonly [Item, Item, Item, Item, Item]

const manyItems: ReadonlyArray<Item> = Array.from({ length: 30 }, (_, index) => ({
  label: `Tag ${index + 1}`,
  value: `tag-${index + 1}`
}))

const ignore = {
  RequestedOpen: () => undefined,
  RequestedClose: () => undefined,
  Picked: () => undefined,
  RequestedInputValue: () => undefined,
  Highlighted: () => undefined,
  Settled: () => undefined
}

// The visually hidden button that closes the popup for a screen reader, at its end: Base UI draws it after the
// popup, the kit after the box around it. Base UI draws another one before the input while the popup is open: the
// port has an empty element there, `aria-hidden`, since the kit's one button is enough.
const dismiss = "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]"
// The live region in which the kit announces a chip that was removed.
const removedStatus = "[data-slot=combobox-chips] > [role=status]"
// The boxless span that holds the kit's hidden form inputs, where Base UI draws them on their own.
const formBox = "span[style=\"display: contents;\"]"
const remove = { reference: [dismiss], effect: [dismiss, removedStatus, formBox] }

// Base UI moves the positioner to a portal at the end of <body>. The kit shows it as a popover, in place. Hence what
// every open popup pins, on the positioner alone: `popover`, `overlay`, the reset of the look a browser gives a popover,
// and placement with `inset` where Base UI writes a `transform`. The popup's box is equal.
const scopeOf = (anchor: string) => [`[data-slot=${anchor}]`, "[data-slot=combobox-positioner]"]

// Base UI marks a live region's first text with an invisible word joiner for 200ms, so it is announced.
const unmarked = (body: HTMLElement) =>
  vi.waitFor(() => expect(body.textContent).not.toContain("\u2060"))

// The popup is drawn inside this on the Effect side alone, as in a styled heading, cell or addon: none of it may reach it.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

interface CossRootProps {
  readonly autoHighlight?: boolean
  readonly defaultValue?: Item | ReadonlyArray<Item>
  readonly disabled?: boolean
  readonly inputValue?: string
  readonly limit?: number
  readonly multiple?: boolean
  readonly name?: string
  readonly readOnly?: boolean
  readonly required?: boolean
}

const drawItems = (h: Html.H<never>, combobox: ComboboxParts, itemClass?: string) =>
  combobox.items.map((item) =>
    ComboboxItem(h, combobox, { class: itemClass, value: item.value }).children(item.label)
  )
const cossItem = (item: Item) => <CossComboboxItem key={item.value} value={item}>{item.label}</CossComboboxItem>

interface InputCase {
  /** coss's `ComboboxInput` props. */
  readonly reference?: ComponentProps<typeof CossComboboxInput>
  readonly effect?: (h: Html.H<never>) => ComboboxInputOptions<never>
  readonly root?: CossRootProps
  readonly props?: Partial<ComboboxProps>
  readonly interact?: (body: HTMLElement) => Promise<void>
}

// The closed combobox, as every coss example starts.
const inputCase = (c: InputCase) =>
  parity({
    reference: (
      <div className="flex w-80 p-4">
        <CossCombobox items={items} {...c.root}>
          <CossComboboxInput aria-label="Select an item" placeholder="Select an item…" {...c.reference} />
          <CossComboboxPopup>
            <CossComboboxEmpty>No items found.</CossComboboxEmpty>
          </CossComboboxPopup>
        </CossCombobox>
      </div>
    ),
    effect: (h) =>
      Combobox(h, {
        props: { ...comboboxDefaults, open: false, inputValue: "", items, value: null, ...c.props },
        onEmit: ignore,
        view: (combobox) =>
          h.div.class("flex w-80 p-4").children(
            ComboboxInput(h, combobox, c.effect?.(h)).attrs({
              "aria-label": "Select an item",
              placeholder: "Select an item…"
            }),
            ComboboxPopup(h, combobox)?.children(ComboboxEmpty(h, combobox).children("No items found."))
          )
      }),
    interact: c.interact,
    remove: { effect: [formBox] }
  })
const formBoxRemoved = `effect only: <span> (removed by "${formBox}")`

interface PopupCase {
  readonly items?: ReadonlyArray<Item>
  /** coss's `ComboboxPopup` props. */
  readonly popup?: ComponentProps<typeof CossComboboxPopup>
  readonly options?: ComboboxPopupOptions<never>
  readonly root?: CossRootProps
  readonly props?: Partial<ComboboxProps>
  readonly itemClass?: string
  readonly parts?: { readonly list?: string; readonly empty?: string }
  readonly frame?: string
  readonly interact?: (body: HTMLElement) => Promise<void>
}

// Open: an empty message and a list, as in most coss examples. The input sits in the middle, so any side fits.
const popupCase = (c: PopupCase = {}) =>
  parity({
    reference: (
      <div className={c.frame ?? "flex h-[45rem] items-center px-96"}>
        <CossCombobox items={c.items ?? items} open {...c.root}>
          <CossComboboxInput aria-label="Select an item" placeholder="Select an item…" showTrigger={false} />
          <CossComboboxPopup {...c.popup}>
            <CossComboboxEmpty className={c.parts?.empty}>No items found.</CossComboboxEmpty>
            <CossComboboxList className={c.parts?.list}>
              {(item: Item) => (
                <CossComboboxItem className={c.itemClass} disabled={item.disabled} key={item.value} value={item}>
                  {item.label}
                </CossComboboxItem>
              )}
            </CossComboboxList>
          </CossComboboxPopup>
        </CossCombobox>
      </div>
    ),
    effect: (h) =>
      Combobox(h, {
        props: { ...comboboxDefaults, open: true, inputValue: "", items: c.items ?? items, value: null, ...c.props },
        onEmit: ignore,
        view: (combobox) =>
          h.div.class(c.frame ?? "flex h-[45rem] items-center px-96").children(
            ComboboxInput(h, combobox, { showTrigger: false }).attrs({
              "aria-label": "Select an item",
              placeholder: "Select an item…"
            }),
            ComboboxPopup(h, combobox, c.options)?.children(
              ComboboxEmpty(h, combobox, { class: c.parts?.empty }).children("No items found."),
              ComboboxList(h, combobox, { class: c.parts?.list, children: drawItems(h, combobox, c.itemClass) })
            )
          )
      }),
    interact: async (body) => {
      await unmarked(body)
      await c.interact?.(body)
    },
    scope: scopeOf("combobox-input-group"),
    remove
  })

const inputOf = (body: HTMLElement) => body.querySelector<HTMLInputElement>("[data-slot=combobox-input]")!

// The `aria-label`s are the kit's names for buttons that hold only an icon.
describe("combobox input", () => {
  const same = (name: string, c: InputCase, extra: ReadonlyArray<string> = []) =>
    it(name, async () => {
      const result = await inputCase({
        ...c,
        reference: { showTrigger: false, ...c.reference },
        effect: (h) => ({ showTrigger: false, ...c.effect?.(h) })
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual(extra)
    })

  it("default, with its trigger", async () => {
    const result = await inputCase({})
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("small, with its trigger", async () => {
    const result = await inputCase({ reference: { size: "sm" }, effect: () => ({ size: "sm" }) })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  same("without its trigger", {})
  same("small, without its trigger", { reference: { size: "sm" }, effect: () => ({ size: "sm" }) })
  same("large", { reference: { size: "lg" }, effect: () => ({ size: "lg" }) })
  same("a native size", { reference: { size: 12 }, effect: () => ({ size: 12 }) })
  same("with a value", { root: { defaultValue: apple }, props: { inputValue: "Apple", value: "apple" } })
  same("read-only", {
    root: { defaultValue: apple, readOnly: true },
    props: { inputValue: "Apple", readOnly: true, value: "apple" }
  })
  same("required and named: the hidden inputs change nothing", {
    reference: { startAddon: <CossSearchIcon /> },
    effect: (h) => ({ startAddon: SearchIcon(h) }),
    root: { name: "item", required: true },
    props: { name: "item", required: true }
  }, [formBoxRemoved])
  // As coss's team picker, which lists what is selected under the input.
  same("several values, with the input alone", {
    root: { defaultValue: [apple, grape], multiple: true, name: "items" },
    props: { multiple: true, name: "items", value: ["apple", "grape"] }
  }, [formBoxRemoved])
  same("clear button with nothing selected", { reference: { showClear: true }, effect: () => ({ showClear: true }) })
  same("start addon", {
    reference: { startAddon: <CossSearchIcon /> },
    effect: (h) => ({ startAddon: SearchIcon(h) })
  })
  same("start addon, small", {
    reference: { size: "sm", startAddon: <CossSearchIcon /> },
    effect: (h) => ({ size: "sm", startAddon: SearchIcon(h) })
  })
  same("start addon, large", {
    reference: { size: "lg", startAddon: <CossSearchIcon /> },
    effect: (h) => ({ size: "lg", startAddon: SearchIcon(h) })
  })
  same("pill shape", {
    reference: { className: "[--radius-lg:9999px] [--radius:9999px]" },
    effect: () => ({ class: "[--radius-lg:9999px] [--radius:9999px]" })
  })
  same("a width of its own: the group shrinks to it", {
    reference: { className: "w-40" },
    effect: () => ({ class: "w-40" })
  })
  same("focused", { interact: async (body) => inputOf(body).focus() })

  it("disabled, with a value", async () => {
    const result = await inputCase({
      root: { defaultValue: orange, disabled: true },
      props: { disabled: true, inputValue: "Orange", value: "orange" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("trigger, hovered", async () => {
    const result = await inputCase({
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=combobox-trigger]")!)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
    await userEvent.unhover(document.body)
  })

  it("trigger and clear button: the clear button takes the trigger's place", async () => {
    const result = await inputCase({
      reference: { showClear: true },
      effect: () => ({ showClear: true }),
      root: { defaultValue: apple },
      props: { inputValue: "Apple", value: "apple" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "div > combobox-input-group > combobox-clear: aria-label (absent) is "Clear"",
      ]
    `)
  })

  it("trigger and clear button, small, named and required", async () => {
    const result = await inputCase({
      reference: { showClear: true, size: "sm" },
      effect: () => ({ showClear: true, size: "sm" }),
      root: { defaultValue: apple, name: "item", required: true },
      props: { inputValue: "Apple", name: "item", required: true, value: "apple" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "div > combobox-input-group > combobox-clear: aria-label (absent) is "Clear"",
      ]
    `)
  })

  it("trigger and clear button with nothing selected: the trigger", async () => {
    const result = await inputCase({ reference: { showClear: true }, effect: () => ({ showClear: true }) })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("triggerProps and clearProps: labels, classes and keepMounted", async () => {
    const result = await inputCase({
      reference: {
        clearProps: { "aria-label": "Clear fruit", className: "absolute end-8 top-2", keepMounted: true },
        showClear: true,
        triggerProps: { "aria-label": "Show fruits", className: "absolute end-1 top-2" }
      },
      effect: (h) => ({
        clearProps: {
          class: "absolute end-8 top-2",
          element: h.button.attr("aria-label", "Clear fruit"),
          keepMounted: true
        },
        showClear: true,
        triggerProps: { class: "absolute end-1 top-2", element: h.button.attr("aria-label", "Show fruits") }
      })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("with a label", async () => {
    const result = await parity({
      reference: (
        <CossCombobox items={items}>
          <div className="flex flex-col items-start gap-2">
            <CossLabel htmlFor="fruits">Fruits</CossLabel>
            <CossComboboxInput id="fruits" placeholder="Select an item..." showTrigger={false} />
          </div>
        </CossCombobox>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, open: false, inputValue: "", items, value: null },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class("flex flex-col items-start gap-2").children(
              Label(h).attr("for", "fruits").children("Fruits"),
              ComboboxInput(h, combobox, { showTrigger: false }).attrs({
                id: "fruits",
                placeholder: "Select an item..."
              })
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  const fieldCase = (invalid: boolean, disabled: boolean, described = false) =>
    parity({
      reference: (
        <CossField disabled={disabled} invalid={invalid} name="item">
          <CossFieldLabel>Favorite item</CossFieldLabel>
          <CossCombobox items={items} required>
            <CossComboboxInput placeholder="Select an item..." />
          </CossCombobox>
          {described && <CossFieldDescription>One only.</CossFieldDescription>}
          <CossFieldError match={invalid}>Please select a item.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described, disabled, invalid: invalid ? true : undefined },
          view: (field) =>
            Combobox(h, {
              props: {
                ...comboboxDefaults,
                open: false,
                inputValue: "",
                items,
                name: "item",
                required: true,
                value: null,
                disabled: field.disabled
              },
              onEmit: ignore,
              view: (combobox) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Favorite item"),
                  ComboboxInput(h, combobox, { element: field.control(h.input) }).attr(
                    "placeholder",
                    "Select an item..."
                  ),
                  described && FieldDescription(h, field).children("One only."),
                FieldError(h, field)?.children("Please select a item.")
                )
            })
        }),
      remove: { effect: [formBox] }
    })

  it("in a field", async () => {
    const result = await fieldCase(false, false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-input-group > input-control > combobox-input: aria-labelledby "@field-label" is (absent)",
        "field > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "field > combobox-input-group > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in an invalid field", async () => {
    const result = await fieldCase(true, false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-input-group > input-control > combobox-input: aria-labelledby "@field-label" is (absent)",
        "field > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "field > combobox-input-group > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in an invalid field with a description, with a trigger", async () => {
    const result = await fieldCase(true, false, true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-input-group > input-control > combobox-input: aria-labelledby "@field-label" is (absent)",
        "field > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "field > combobox-input-group > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in a disabled field", async () => {
    const result = await fieldCase(false, true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-input-group > input-control > combobox-input: aria-labelledby "@field-label" is (absent)",
        "field > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "field > combobox-input-group > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("trigger and clear button on their own", async () => {
    const result = await parity({
      reference: (
        <CossCombobox defaultValue={apple} items={items}>
          <div className="flex w-80 gap-2">
            <CossComboboxInput showTrigger={false} />
            <CossComboboxTrigger className="px-2" render={<CossButton variant="outline" />}>Browse</CossComboboxTrigger>
            <CossComboboxTrigger>Plain</CossComboboxTrigger>
            <CossComboboxClear className="px-1">Clear</CossComboboxClear>
          </div>
        </CossCombobox>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, open: false, inputValue: "Apple", items, value: "apple" },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class("flex w-80 gap-2").children(
              ComboboxInput(h, combobox, { showTrigger: false }),
              Button(h, { element: ComboboxTrigger(h, combobox), class: "px-2", variant: "outline" }).children("Browse"),
              ComboboxTrigger(h, combobox).children("Plain"),
              ComboboxClear(h, combobox, { class: "px-1" })?.children("Clear")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })
})

describe("combobox popup", () => {
  it("open: every item", async () => {
    const result = await popupCase()
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  const bottom = "flex h-[45rem] items-end px-96"
  const withDisabled = items.map((item) => ({ ...item, disabled: item.value === "banana" }))
  it("a selected item has a check mark", async () => {
    const result = await popupCase({
      root: { defaultValue: banana },
      props: { inputValue: "Banana", value: "banana" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("no match: the empty message", async () => {
    const result = await popupCase({ root: { inputValue: "zzz" }, props: { inputValue: "zzz" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "762px" is "383px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("above", async () => {
    const result = await popupCase({ popup: { side: "top" }, props: { side: "top" }, frame: bottom })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "115px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "395px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 395)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "395px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 395px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("above, end", async () => {
    const result = await popupCase({ popup: { align: "end", side: "top" }, props: { align: "end", side: "top" }, frame: bottom })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "115px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "395px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 395)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "395px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 395px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("below, center", async () => {
    const result = await popupCase({ popup: { align: "center" }, props: { align: "center" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("below, end, wider than the input", async () => {
    const result = await popupCase({
      popup: { align: "end", className: "w-[40rem]" },
      props: { align: "end" },
      options: { class: "w-[40rem]" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "640px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "255px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 255, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 255px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(255px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("left", async () => {
    const result = await popupCase({ popup: { side: "left" }, props: { side: "left" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "165px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "345px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "899px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "-129px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, -129, 345)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "345px auto auto -129px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(-129px, 345px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("right, center", async () => {
    const result = await popupCase({ popup: { align: "center", side: "right" }, props: { align: "center", side: "right" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "295px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "215px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "-129px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "899px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 899, 215)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "215px auto auto 899px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(899px, 215px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("offsets", async () => {
    const result = await popupCase({ popup: { alignOffset: 12, sideOffset: 16 }, props: { alignOffset: 12, sideOffset: 16 } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "119px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "391px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "373px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "397px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 397, 391)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "391px auto auto 397px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(397px, 391px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("flips above when there is no room below", async () => {
    const result = await popupCase({ frame: bottom })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "115px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "395px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 395)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "395px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 395px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("a long list scrolls", async () => {
    const result = await popupCase({
      items: manyItems
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "430px" is "51px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "tag-1"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "tag-2"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "tag-3"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "tag-4"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "tag-5"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "tag-6"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "tag-7"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "tag-8"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "tag-9"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "tag-10"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[11]: data-combobox-item (absent) is "tag-11"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[12]: data-combobox-item (absent) is "tag-12"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[13]: data-combobox-item (absent) is "tag-13"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[14]: data-combobox-item (absent) is "tag-14"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[15]: data-combobox-item (absent) is "tag-15"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[16]: data-combobox-item (absent) is "tag-16"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[17]: data-combobox-item (absent) is "tag-17"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[18]: data-combobox-item (absent) is "tag-18"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[19]: data-combobox-item (absent) is "tag-19"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[20]: data-combobox-item (absent) is "tag-20"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[21]: data-combobox-item (absent) is "tag-21"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[22]: data-combobox-item (absent) is "tag-22"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[23]: data-combobox-item (absent) is "tag-23"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[24]: data-combobox-item (absent) is "tag-24"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[25]: data-combobox-item (absent) is "tag-25"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[26]: data-combobox-item (absent) is "tag-26"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[27]: data-combobox-item (absent) is "tag-27"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[28]: data-combobox-item (absent) is "tag-28"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[29]: data-combobox-item (absent) is "tag-29"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[30]: data-combobox-item (absent) is "tag-30"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("a limit", async () => {
    const result = await popupCase({ items: manyItems, root: { limit: 7 }, props: { limit: 7 } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "594px" is "215px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "tag-1"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "tag-2"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "tag-3"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "tag-4"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "tag-5"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "tag-6"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "tag-7"",
      ]
    `)
  })

  it("a disabled item", async () => {
    const result = await popupCase({ items: withDisabled })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("classes on every part", async () => {
    const result = await popupCase({
      itemClass: "gap-4 px-4",
      options: { class: "rounded-xl" },
      parts: { list: "gap-2", empty: "py-6" },
      popup: { className: "rounded-xl" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "462px" is "83px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("the message's class, with no match", async () => {
    const result = await popupCase({
      parts: { list: "gap-2", empty: "py-6" },
      root: { inputValue: "zzz" },
      props: { inputValue: "zzz" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "762px" is "383px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("highlighted with the keyboard", async () => {
    const result = await popupCase({
      interact: async (body) => {
        inputOf(body).focus()
        await userEvent.keyboard("{ArrowDown}{ArrowDown}")
        await vi.waitFor(() =>
          expect(body.querySelector("[data-slot=combobox-item][data-highlighted]")?.textContent).toBe("Banana")
        )
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("highlighted with the mouse", async () => {
    const result = await popupCase({
      interact: async (body) => {
        // The kit waits for the pointer to move over the list before it follows it.
        const [first, , item] = Array.from(body.querySelectorAll<HTMLElement>("[data-slot=combobox-item]"))
        await userEvent.hover(first!)
        await userEvent.hover(item!)
        await vi.waitFor(() => expect(item!.hasAttribute("data-highlighted")).toBe(true))
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })


  interface Group {
    readonly value: string
    readonly items: ReadonlyArray<Item>
  }
  const groups: ReadonlyArray<Group> = [
    { value: "Status", items: ["Open", "In progress", "Closed"].map((label) => ({ label, value: label })) },
    { value: "Priority", items: ["Low", "High"].map((label) => ({ label, value: label })) },
    { value: "Team", items: ["Design", "Frontend"].map((label) => ({ label, value: label })) }
  ]
  const groupedItems = groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.value })))

  const groupCase = (separated: boolean, classes: { readonly label?: string; readonly group?: string }) =>
    parity({
      reference: (
        <CossCombobox items={groups} open>
          <CossComboboxInput aria-label="Search tags" placeholder="e.g. feature" showTrigger={false} />
          <CossComboboxPopup>
            <CossComboboxEmpty>No tags found.</CossComboboxEmpty>
            <CossComboboxList>
              {(group: Group) => (
                <Fragment key={group.value}>
                  <CossComboboxGroup className={classes.group} items={group.items}>
                    <CossComboboxGroupLabel className={classes.label}>{group.value}</CossComboboxGroupLabel>
                    <CossComboboxCollection>{cossItem}</CossComboboxCollection>
                  </CossComboboxGroup>
                  {separated && group.value !== "Team" && <CossComboboxSeparator className="my-2" />}
                </Fragment>
              )}
            </CossComboboxList>
          </CossComboboxPopup>
        </CossCombobox>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, open: true, inputValue: "", items: groupedItems, value: null },
          onEmit: ignore,
          view: (combobox) =>
            h.div(
              ComboboxInput(h, combobox, { showTrigger: false }).attrs({
                "aria-label": "Search tags",
                placeholder: "e.g. feature"
              }),
              ComboboxPopup(h, combobox)?.children(
                ComboboxEmpty(h, combobox).children("No tags found."),
                ComboboxList(h, combobox, {
                  children: combobox.groups.flatMap((group) => [
                    ComboboxGroup(h, combobox, { class: classes.group, group: group.key! }).children(
                      ComboboxGroupLabel(h, combobox, { class: classes.label, group: group.key! }).children(group.key),
                      group.items.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label))
                    ),
                    separated && group.key !== "Team" && ComboboxSeparator(h, combobox, { class: "my-2" })
                  ])
                })
              )
            )
        }),
      interact: unmarked,
      scope: scopeOf("combobox-input-group"),
      remove
    })

  it("groups with labels and separators", async () => {
    const result = await groupCase(true, {})
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "476px" is "441px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "35px"",
        "div[2] > combobox-positioner: inset-inline-end, right "2px" is "-3px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 5, 35)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "combobox-input-group > span: aria-hidden (absent) is "true"",
        "combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "35px auto auto 5px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(5px, 35px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[1] > combobox-item[1]: data-combobox-item (absent) is "Open"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[1] > combobox-item[2]: data-combobox-item (absent) is "In progress"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[1] > combobox-item[3]: data-combobox-item (absent) is "Closed"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[2] > combobox-item[1]: data-combobox-item (absent) is "Low"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[2] > combobox-item[2]: data-combobox-item (absent) is "High"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[3] > combobox-item[1]: data-combobox-item (absent) is "Design"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[3] > combobox-item[2]: data-combobox-item (absent) is "Frontend"",
      ]
    `)
  })

  it("groups without separators, with classes", async () => {
    const result = await groupCase(false, { group: "pb-2", label: "py-3" })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "438px" is "403px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "35px"",
        "div[2] > combobox-positioner: inset-inline-end, right "2px" is "-3px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 5, 35)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "combobox-input-group > span: aria-hidden (absent) is "true"",
        "combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "35px auto auto 5px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(5px, 35px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[1] > combobox-item[1]: data-combobox-item (absent) is "Open"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[1] > combobox-item[2]: data-combobox-item (absent) is "In progress"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[1] > combobox-item[3]: data-combobox-item (absent) is "Closed"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[2] > combobox-item[1]: data-combobox-item (absent) is "Low"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[2] > combobox-item[2]: data-combobox-item (absent) is "High"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[3] > combobox-item[1]: data-combobox-item (absent) is "Design"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-group[3] > combobox-item[2]: data-combobox-item (absent) is "Frontend"",
      ]
    `)
  })

  it("rows of a grid, with a status", async () => {
    const rows = [["1", "2", "3"], ["4", "5", "6"]]
    const result = await parity({
      reference: (
        <CossCombobox grid items={rows.flat()} open>
          <CossComboboxInput aria-label="Search" showTrigger={false} />
          <CossComboboxPopup>
            <CossComboboxStatus className="py-1">6 found</CossComboboxStatus>
            <CossComboboxStatus />
            <CossComboboxList>
              {rows.map((row, index) => (
                <CossComboboxRow className={index === 0 ? "flex gap-1" : undefined} key={index}>
                  {row.map((value) => <CossComboboxItem key={value} value={value}>{value}</CossComboboxItem>)}
                </CossComboboxRow>
              ))}
            </CossComboboxList>
          </CossComboboxPopup>
        </CossCombobox>
      ),
      effect: (h) =>
        Combobox(h, {
          props: {
            ...comboboxDefaults,
            grid: true,
            inputValue: "",
            items: rows.flatMap((row, index) => row.map((value) => ({ label: value, value, row: index }))),
            open: true,
            value: null
          },
          onEmit: ignore,
          view: (combobox) =>
            h.div(
              ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Search"),
              ComboboxPopup(h, combobox)?.children(
                ComboboxStatus(h, combobox, { class: "py-1" }).children("6 found"),
                ComboboxStatus(h, combobox),
                ComboboxList(h, combobox, {
                  children: combobox.groups.flatMap((group) => group.rows).map((row, index) =>
                    ComboboxRow(h, combobox, { class: index === 0 ? "flex gap-1" : undefined }).children(
                      row.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label))
                    )
                  )
                })
              )
            )
        }),
      interact: unmarked,
      scope: scopeOf("combobox-input-group"),
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "654px" is "619px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "35px"",
        "div[2] > combobox-positioner: inset-inline-end, right "2px" is "-3px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 5, 35)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "combobox-input-group > span: aria-hidden (absent) is "true"",
        "combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "combobox-input-group > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "35px auto auto 5px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(5px, 35px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-row[1] > combobox-item[1]: data-combobox-item (absent) is "1"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-row[1] > combobox-item[2]: data-combobox-item (absent) is "2"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-row[1] > combobox-item[3]: data-combobox-item (absent) is "3"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-row[2] > combobox-item[1]: data-combobox-item (absent) is "4"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-row[2] > combobox-item[2]: data-combobox-item (absent) is "5"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-row[2] > combobox-item[3]: data-combobox-item (absent) is "6"",
      ]
    `)
  })

  // The addon and what Base UI draws between it and the input while the popup is open: coss's
  // `has-[+[data-size=sm]]` stops applying to the addon then.
  const openInput = (size: "sm" | "default" | "lg") =>
    parity({
      reference: (
        <div className="flex h-[45rem] items-center px-96">
          <CossCombobox items={items} open>
            <CossComboboxInput aria-label="Search" showClear showTrigger size={size} startAddon={<CossSearchIcon />} />
            <CossComboboxPopup>
              <CossComboboxList>
                {(item: Item) => <CossComboboxItem key={item.value} value={item}>{item.label}</CossComboboxItem>}
              </CossComboboxList>
            </CossComboboxPopup>
          </CossCombobox>
        </div>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, items, open: true, inputValue: "", value: null },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class("flex h-[45rem] items-center px-96").children(
              ComboboxInput(h, combobox, { showClear: true, showTrigger: true, size, startAddon: SearchIcon(h) }).attr(
                "aria-label",
                "Search"
              ),
              ComboboxPopup(h, combobox)?.children(
                ComboboxList(h, combobox, {
                  children: combobox.items.map((item) =>
                    ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                  )
                })
              )
            )
        }),
      interact: unmarked,
      scope: scopeOf("combobox-input-group"),
      remove
    })

  it("open, small, with a start addon", async () => {
    const result = await openInput("sm")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "133px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "377px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 377)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div > combobox-input-group > combobox-trigger: aria-hidden "true" is (absent)",
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "377px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 377px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open, default size, with a start addon", async () => {
    const result = await openInput("default")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "131px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "379px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 379)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div > combobox-input-group > combobox-trigger: aria-hidden "true" is (absent)",
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "379px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 379px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open, large, with a start addon", async () => {
    const result = await openInput("lg")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "129px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "381px"",
        "div[2] > combobox-positioner: inset-inline-end, right "770px" is "385px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "385px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 385, 381)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div > combobox-input-group > span: aria-hidden (absent) is "true"",
        "div > combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "div > combobox-input-group > span: role "button" is (absent)",
        "div > combobox-input-group > combobox-trigger: aria-hidden "true" is (absent)",
        "div > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "381px auto auto 385px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(385px, 381px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open with its trigger and a clear button", async () => {
    const result = await parity({
      reference: (
        <CossCombobox defaultValue={apple} items={items} open>
          <CossComboboxInput showClear />
          <CossComboboxPopup>
            <CossComboboxList>{cossItem}</CossComboboxList>
          </CossComboboxPopup>
        </CossCombobox>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, items, inputValue: "Apple", open: true, value: "apple" },
          onEmit: ignore,
          view: (combobox) =>
            h.div(
              ComboboxInput(h, combobox, { showClear: true }),
              ComboboxPopup(h, combobox)?.children(ComboboxList(h, combobox, { children: drawItems(h, combobox) }))
            )
        }),
      scope: scopeOf("combobox-input-group"),
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "475px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "35px"",
        "div[2] > combobox-positioner: inset-inline-end, right "2px" is "-3px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 5, 35)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "combobox-input-group > span: aria-hidden (absent) is "true"",
        "combobox-input-group > span: aria-label "Dismiss" is (absent)",
        "combobox-input-group > span: role "button" is (absent)",
        "combobox-input-group > combobox-trigger: aria-hidden "true" is (absent)",
        "combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
        "combobox-input-group > combobox-clear: aria-hidden "true" is (absent)",
        "combobox-input-group > combobox-clear: aria-label (absent) is "Clear"",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "35px auto auto 5px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(5px, 35px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  // Neither is displayed. Base UI places the hidden positioner already, the kit once it opens.
  it("kept in the page while closed", async () => {
    const result = await parity({
      reference: (
        <CossCombobox items={items}>
          <CossComboboxInput showTrigger={false} />
          <CossComboboxPopup portalProps={{ keepMounted: true }}>
            <CossComboboxStatus>10 items</CossComboboxStatus>
          </CossComboboxPopup>
        </CossCombobox>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, items, inputValue: "", open: false, value: null },
          onEmit: ignore,
          view: (combobox) =>
            h.div(
              ComboboxInput(h, combobox, { showTrigger: false }),
              ComboboxPopup(h, combobox, { portalProps: { keepMounted: true } })?.children(
                ComboboxStatus(h, combobox).children("10 items")
              )
            )
        }),
      interact: unmarked,
      scope: scopeOf("combobox-input-group"),
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: block-size, height, inline-size, width "auto" is "fit-content"",
        "div[2] > combobox-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > combobox-positioner: opacity "0" is "1"",
        "div[2] > combobox-positioner: pointer-events "none" is "auto"",
        "div[2] > combobox-positioner: position "fixed" is "absolute"",
        "div[2] > combobox-positioner: --transform-origin "1px -4px" is undefined",
        "div[2] > combobox-positioner > span: transform-origin "1px -4px" is "50% 50%"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss" hidden> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style --transform-origin "1px -4px" is (absent)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "auto"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style opacity "0" is (absent)",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style pointer-events "none" is (absent)",
        "div[2] > combobox-positioner: style position "fixed" is "absolute"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
      ]
    `)
  })
})

describe("combobox chips", () => {
  interface ChipsCase {
    readonly selected: ReadonlyArray<Item>
    readonly open?: boolean
    readonly size?: "sm" | "default" | "lg" | number
    readonly addon?: boolean
    readonly disabled?: boolean
    readonly invalid?: true
    readonly readOnly?: boolean
    readonly form?: { readonly name: string; readonly required: boolean }
    readonly chipsClass?: string
    readonly inputClass?: string
    readonly chipClass?: string
    readonly removeClass?: string
    readonly width?: string
    readonly interact?: (body: HTMLElement) => Promise<void>
  }

  const chipsCase = (c: ChipsCase) =>
    parity({
      reference: (
        <div className={c.width ?? "w-80 p-4"}>
          <CossCombobox
            defaultValue={c.selected as Array<Item>}
            disabled={c.disabled}
            items={items}
            multiple
            open={c.open ?? false}
            readOnly={c.readOnly}
            {...c.form}
          >
            <CossComboboxChips className={c.chipsClass} startAddon={c.addon ? <CossSearchIcon /> : undefined}>
              <CossComboboxValue>
                {(value: ReadonlyArray<Item>) => (
                  <>
                    {value.map((item) => (
                      <CossComboboxChip
                        aria-label={item.label}
                        key={item.value}
                        {...(c.chipClass === undefined ? {} : { className: c.chipClass })}
                        removeProps={{
                          "aria-label": `Remove ${item.label}`,
                          ...(c.removeClass === undefined ? {} : { className: c.removeClass })
                        }}
                      >
                        {item.label}
                      </CossComboboxChip>
                    ))}
                    <CossComboboxChipsInput
                      aria-invalid={c.invalid}
                      aria-label="Select a item"
                      className={c.inputClass}
                      placeholder={value.length > 0 ? undefined : "Select a item..."}
                      {...(c.size === undefined ? {} : { size: c.size })}
                    />
                  </>
                )}
              </CossComboboxValue>
            </CossComboboxChips>
            <CossComboboxPopup>
              <CossComboboxEmpty>No items found.</CossComboboxEmpty>
              <CossComboboxList>{cossItem}</CossComboboxList>
            </CossComboboxPopup>
          </CossCombobox>
        </div>
      ),
      effect: (h) =>
        Combobox(h, {
          props: {
            ...comboboxDefaults,
            ...c.form,
            disabled: c.disabled,
            inputValue: "",
            items,
            multiple: true,
            open: c.open ?? false,
            readOnly: c.readOnly,
            value: c.selected.map((item) => item.value)
          },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class(c.width ?? "w-80 p-4").children(
              ComboboxChips(h, combobox, { class: c.chipsClass, startAddon: c.addon ? SearchIcon(h) : undefined })
                .children(
                  combobox.selectedItems.map((item) =>
                    ComboboxChip(h, combobox, {
                      class: c.chipClass,
                      removeProps: {
                        class: c.removeClass,
                        element: h.button.attr("aria-label", `Remove ${item.label}`)
                      },
                      value: item.value
                    }).attr("aria-label", item.label).children(item.label)
                  ),
                  ComboboxChipsInput(h, combobox, { class: c.inputClass, size: c.size }).attrs({
                    "aria-invalid": c.invalid && "true",
                    "aria-label": "Select a item",
                    placeholder: combobox.selectedItems.length > 0 ? undefined : "Select a item..."
                  })
                ),
              ComboboxPopup(h, combobox)?.children(
                ComboboxEmpty(h, combobox).children("No items found."),
                ComboboxList(h, combobox, { children: drawItems(h, combobox) })
              )
            )
        }),
      interact: c.interact,
      scope: c.open === true ? scopeOf("combobox-chips") : undefined,
      remove
    })

  it("two chips", async () => {
    const result = await chipsCase({ selected: [apple, strawberry] })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
      ]
    `)
  })

  it("none", async () => {
    const result = await chipsCase({ selected: [] })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
      ]
    `)
  })

  it("small", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], size: "sm" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
      ]
    `)
  })

  it("small, none", async () => {
    const result = await chipsCase({ selected: [], size: "sm" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
      ]
    `)
  })

  it("large", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], size: "lg" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
      ]
    `)
  })

  it("a native size", async () => {
    const result = await chipsCase({ selected: [apple], size: 6 })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip: data-combobox-chip (absent) is "apple"",
      ]
    `)
  })

  it("start addon", async () => {
    const result = await chipsCase({ selected: [apple, grape], addon: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "grape"",
      ]
    `)
  })

  it("start addon, none", async () => {
    const result = await chipsCase({ selected: [], addon: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
      ]
    `)
  })

  it("start addon, small", async () => {
    const result = await chipsCase({ selected: [apple, grape], addon: true, size: "sm" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "grape"",
      ]
    `)
  })

  it("start addon, small, none", async () => {
    const result = await chipsCase({ selected: [], addon: true, size: "sm" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
      ]
    `)
  })

  it("start addon, large", async () => {
    const result = await chipsCase({ selected: [apple, grape], addon: true, size: "lg" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "grape"",
      ]
    `)
  })

  it("chips wrap", async () => {
    const result = await chipsCase({ selected: items, width: "w-64 p-4" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "banana"",
        "div > combobox-chips > combobox-chip[3]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[3]: data-combobox-chip (absent) is "orange"",
        "div > combobox-chips > combobox-chip[4]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[4]: data-combobox-chip (absent) is "grape"",
        "div > combobox-chips > combobox-chip[5]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[5]: data-combobox-chip (absent) is "strawberry"",
        "div > combobox-chips > combobox-chip[6]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[6]: data-combobox-chip (absent) is "mango"",
        "div > combobox-chips > combobox-chip[7]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[7]: data-combobox-chip (absent) is "pineapple"",
        "div > combobox-chips > combobox-chip[8]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[8]: data-combobox-chip (absent) is "kiwi"",
        "div > combobox-chips > combobox-chip[9]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[9]: data-combobox-chip (absent) is "peach"",
        "div > combobox-chips > combobox-chip[10]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[10]: data-combobox-chip (absent) is "pear"",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      disabled: true
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[1] > combobox-chip-remove: disabled (absent) is """,
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
        "div > combobox-chips > combobox-chip[2] > combobox-chip-remove: disabled (absent) is """,
      ]
    `)
  })

  it("read-only", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], readOnly: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
      ]
    `)
  })

  it("invalid", async () => {
    const result = await chipsCase({ selected: [apple], invalid: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip: data-combobox-chip (absent) is "apple"",
      ]
    `)
  })

  it("invalid and focused", async () => {
    const result = await chipsCase({
      selected: [apple],
      invalid: true,
      interact: async (body) => body.querySelector<HTMLElement>("[data-slot=combobox-chips-input]")!.focus()
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip: data-combobox-chip (absent) is "apple"",
      ]
    `)
  })

  it("focused", async () => {
    const result = await chipsCase({
      selected: [apple],
      interact: async (body) => body.querySelector<HTMLElement>("[data-slot=combobox-chips-input]")!.focus()
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip: data-combobox-chip (absent) is "apple"",
      ]
    `)
  })

  it("named and required: the hidden inputs change nothing", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      form: { name: "items", required: true }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
      ]
    `)
  })

  it("classes on every part", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      chipClass: "flex rounded-full bg-muted px-2",
      chipsClass: "gap-2 rounded-xl",
      inputClass: "min-w-24 text-sm",
      removeClass: "px-3"
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
      ]
    `)
  })


  // As coss's form with several items.
  const chipsFieldCase = (selected: ReadonlyArray<Item>, invalid: boolean) =>
    parity({
      reference: (
        <CossField invalid={invalid} name="items">
          <CossFieldLabel>Favorite items</CossFieldLabel>
          <CossCombobox defaultValue={selected as Array<Item>} items={items} multiple required>
            <CossComboboxChips>
              <CossComboboxValue>
                {(value: ReadonlyArray<Item>) => (
                  <>
                    {value.map((item) => (
                      <CossComboboxChip aria-label={item.label} key={item.value}>{item.label}</CossComboboxChip>
                    ))}
                    <CossComboboxChipsInput placeholder={value.length > 0 ? undefined : "Select items…"} />
                  </>
                )}
              </CossComboboxValue>
            </CossComboboxChips>
          </CossCombobox>
          <CossFieldError match={invalid}>Please select at least one item.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { filled: selected.length > 0, invalid: invalid ? true : undefined },
          view: (field) =>
            Combobox(h, {
              props: {
                ...comboboxDefaults,
                inputValue: "",
                items,
                multiple: true,
                name: "items",
                open: false,
                required: true,
                value: selected.map((item) => item.value)
              },
              onEmit: ignore,
              view: (combobox) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Favorite items"),
                  ComboboxChips(h, combobox).children(
                    combobox.selectedItems.map((item) =>
                      ComboboxChip(h, combobox, { value: item.value }).attr("aria-label", item.label).children(item.label)
                    ),
                    ComboboxChipsInput(h, combobox, { element: field.control(h.input) }).attr(
                      "placeholder",
                      combobox.selectedItems.length > 0 ? undefined : "Select items…"
                    )
                  ),
                  FieldError(h, field)?.children("Please select at least one item.")
                )
            })
        }),
      remove
    })

  it("in a field, none", async () => {
    const result = await chipsFieldCase([], false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-chips > combobox-chips-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in a field, two chips", async () => {
    const result = await chipsFieldCase([apple, strawberry], false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "field > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "field > combobox-chips > combobox-chip[1] > combobox-chip-remove: aria-label (absent) is "Remove"",
        "field > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "field > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
        "field > combobox-chips > combobox-chip[2] > combobox-chip-remove: aria-label (absent) is "Remove"",
        "field > combobox-chips > combobox-chips-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in an invalid field, none", async () => {
    const result = await chipsFieldCase([], true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-chips > combobox-chips-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in an invalid field, two chips", async () => {
    const result = await chipsFieldCase([apple, strawberry], true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "effect only: <span> (removed by "span[style="display: contents;"]")",
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "field > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "field > combobox-chips > combobox-chip[1] > combobox-chip-remove: aria-label (absent) is "Remove"",
        "field > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "field > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
        "field > combobox-chips > combobox-chip[2] > combobox-chip-remove: aria-label (absent) is "Remove"",
        "field > combobox-chips > combobox-chips-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("open: placed against the frame around the chips", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], open: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "510px" is "458px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "52px"",
        "div[2] > combobox-positioner: inset-inline-end, right "992px" is "976px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "16px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 16, 52)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span role="status"> (removed by "[data-slot=combobox-chips] > [role=status]")",
        "div > combobox-chips > combobox-chip[1]: aria-hidden "true" is (absent)",
        "div > combobox-chips > combobox-chip[1]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[1]: data-combobox-chip (absent) is "apple"",
        "div > combobox-chips > combobox-chip[2]: aria-hidden "true" is (absent)",
        "div > combobox-chips > combobox-chip[2]: aria-keyshortcuts (absent) is "Backspace Delete"",
        "div > combobox-chips > combobox-chip[2]: data-combobox-chip (absent) is "strawberry"",
        "div > combobox-chips > span: aria-hidden (absent) is "true"",
        "div > combobox-chips > span: aria-label "Dismiss" is (absent)",
        "div > combobox-chips > span: role "button" is (absent)",
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "52px auto auto 16px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(16px, 52px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })
})

describe("combobox with its input in the popup", () => {
  // A trigger that shows the value, as coss's country and timezone pickers.
  interface PickerCase {
    readonly look: "button" | "select" | "plain"
    readonly open: boolean
    /** The combobox in a form, whose hidden inputs submit the value. */
    readonly form?: { readonly name?: string; readonly required?: boolean }
    readonly value?: Item
    readonly disabled?: boolean
    readonly multiple?: ReadonlyArray<Item>
  }
  const pickerCase = (c: PickerCase) =>
    parity({
      reference: (
        <div className="w-80 p-4">
          <CossCombobox
            defaultValue={(c.multiple ?? c.value ?? null) as never}
            disabled={c.disabled}
            items={items}
            multiple={c.multiple !== undefined}
            open={c.open}
            {...c.form}
          >
            {c.look === "plain"
              ? <CossComboboxTrigger><CossComboboxValue /></CossComboboxTrigger>
              : c.look === "button"
              ? (
                <CossComboboxTrigger
                  render={<CossButton className="w-full justify-between font-normal" variant="outline" />}
                >
                  <CossComboboxValue />
                  <CossChevronsUpDownIcon className="-me-1!" />
                </CossComboboxTrigger>
              )
              : (
                <CossComboboxTrigger render={<CossSelectButton />}>
                  <CossComboboxValue placeholder="Select a fruit" />
                </CossComboboxTrigger>
              )}
            <CossComboboxPopup aria-label="Select a fruit">
              <div className="border-b p-2">
                <CossComboboxInput
                  className="rounded-md before:rounded-[calc(var(--radius-md)-1px)]"
                  placeholder="Search fruits..."
                  showTrigger={false}
                  startAddon={<CossSearchIcon />}
                />
              </div>
              <CossComboboxEmpty>No items found.</CossComboboxEmpty>
              <CossComboboxList>{cossItem}</CossComboboxList>
            </CossComboboxPopup>
          </CossCombobox>
        </div>
      ),
      effect: (h) =>
        Combobox(h, {
          props: {
            ...comboboxDefaults,
            ...c.form,
            disabled: c.disabled,
            inputInPopup: true,
            inputValue: "",
            items,
            multiple: c.multiple !== undefined,
            open: c.open,
            value: c.multiple?.map((item) => item.value) ?? c.value?.value ?? null
          },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class("w-80 p-4").children(
              c.look === "plain"
                ? ComboboxTrigger(h, combobox).children(ComboboxValue(h, combobox))
                : c.look === "button"
                ? Button(h, {
                  class: "w-full justify-between font-normal",
                  element: ComboboxTrigger(h, combobox),
                  variant: "outline"
                }).children(ComboboxValue(h, combobox), ChevronsUpDownIcon(h, { class: "-me-1!" }))
                : SelectButton(h, { element: ComboboxTrigger(h, combobox) }).children(
                  ComboboxValue(h, combobox, { placeholder: "Select a fruit" })
                ),
              ComboboxPopup(h, combobox)?.attr("aria-label", "Select a fruit").children(
                h.div.class("border-b p-2").children(
                  ComboboxInput(h, combobox, {
                    class: "rounded-md before:rounded-[calc(var(--radius-md)-1px)]",
                    showTrigger: false,
                    startAddon: SearchIcon(h)
                  }).attr("placeholder", "Search fruits...")
                ),
                ComboboxEmpty(h, combobox).children("No items found."),
                ComboboxList(h, combobox, { children: drawItems(h, combobox) })
              )
            )
        }),
      scope: c.open ? scopeOf("combobox-trigger") : undefined,
      remove
    })

  it("a button that shows the value", async () => {
    const result = await pickerCase({ look: "button", open: false, value: apple })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("a select button with its placeholder", async () => {
    const result = await pickerCase({ look: "select", open: false })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("a select button with a value, disabled", async () => {
    const result = await pickerCase({ disabled: true, look: "select", open: false, value: banana })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("a select button with several values", async () => {
    const result = await pickerCase({ look: "select", multiple: [apple, banana], open: false })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("open", async () => {
    const result = await pickerCase({ look: "button", open: true, value: apple })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "461px" is "409px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "52px"",
        "div[2] > combobox-positioner: inset-inline-end, right "992px" is "976px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "16px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 16, 52)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "52px auto auto 16px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(16px, 52px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open, from a select button", async () => {
    const result = await pickerCase({ look: "select", open: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "461px" is "409px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "52px"",
        "div[2] > combobox-positioner: inset-inline-end, right "992px" is "976px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "16px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 16, 52)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "52px auto auto 16px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(16px, 52px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  // The kit draws the hidden inputs in a span around the button. The port draws them in the button: a part is one
  // element, and the button stays the child of its container, as coss's is.
  it("named, without a look", async () => {
    const result = await pickerCase({ form: { name: "item" }, look: "plain", open: false, value: apple })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("named and required, as a button", async () => {
    const result = await pickerCase({ form: { name: "item", required: true }, look: "button", open: false, value: apple })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("required, as a select button with its placeholder", async () => {
    const result = await pickerCase({ form: { required: true }, look: "select", open: false })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("named, as a select button with several values", async () => {
    const result = await pickerCase({ form: { name: "items", required: true }, look: "select", multiple: [apple, banana], open: false })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("named and required, open", async () => {
    const result = await pickerCase({ form: { name: "item", required: true }, look: "select", open: true, value: apple })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: bottom, inset-block-end "461px" is "409px"",
        "div[2] > combobox-positioner: inset-block-start, top "0px" is "52px"",
        "div[2] > combobox-positioner: inset-inline-end, right "992px" is "976px"",
        "div[2] > combobox-positioner: inset-inline-start, left "0px" is "16px"",
        "div[2] > combobox-positioner: overlay "none" is "auto"",
        "div[2] > combobox-positioner: transform "matrix(1, 0, 0, 1, 16, 52)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > combobox-positioner: popover (absent) is "manual"",
        "div[2] > combobox-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > combobox-positioner: style background-color (absent) is "transparent"",
        "div[2] > combobox-positioner: style color (absent) is "inherit"",
        "div[2] > combobox-positioner: style inset (absent) is "52px auto auto 16px"",
        "div[2] > combobox-positioner: style left "0px" is (absent)",
        "div[2] > combobox-positioner: style margin (absent) is "0px"",
        "div[2] > combobox-positioner: style overflow (absent) is "visible"",
        "div[2] > combobox-positioner: style top "0px" is (absent)",
        "div[2] > combobox-positioner: style transform "translate(16px, 52px)" is (absent)",
        "div[2] > combobox-positioner: style user-select (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > combobox-positioner > span > combobox-popup > div[2] > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  const fieldPickerCase = (invalid: boolean, disabled: boolean) =>
    parity({
      reference: (
        <CossField disabled={disabled} invalid={invalid} name="item">
          <CossFieldLabel>Fruit</CossFieldLabel>
          <CossCombobox items={items} required>
            <CossComboboxTrigger render={<CossSelectButton />}>
              <CossComboboxValue placeholder="Select a fruit" />
            </CossComboboxTrigger>
          </CossCombobox>
          <CossFieldError match={invalid}>Please select a fruit.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled, invalid: invalid ? true : undefined },
          view: (field) =>
            Combobox(h, {
              props: {
                ...comboboxDefaults,
                disabled: field.disabled,
                inputInPopup: true,
                inputValue: "",
                items,
                name: "item",
                open: false,
                required: true,
                value: null
              },
              onEmit: ignore,
              view: (combobox) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Fruit"),
                  SelectButton(h, { element: ComboboxTrigger(h, combobox, { element: field.control(h.button) }) })
                    .children(ComboboxValue(h, combobox, { placeholder: "Select a fruit" })),
                  FieldError(h, field)?.children("Please select a fruit.")
                )
            })
        })
    })

  it("in a field", async () => {
    const result = await fieldPickerCase(false, false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })
  it("in an invalid field", async () => {
    const result = await fieldPickerCase(true, false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })
  it("in a disabled field", async () => {
    const result = await fieldPickerCase(false, true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > combobox-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })
})

type FieldLook = "input" | "chips" | "picker"

const FieldMessage = UiSchema.TaggedEnum({ RequestedOpenFruits: {}, RequestedCloseFruits: {} })

// The effect side of a click on a field's label: a component of its own keeps the open state, as the reference does.
const FruitField = Html.component({
  name: "FruitField",
  props: Schema.Struct({ look: Schema.Literals(["input", "chips", "picker"]) }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: FieldMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false })
  },
  view: (html, model) => {
    const h = html as unknown as Html.H<never>
    const { look } = html.props
    return Field(html, {
      props: { id: "fruit" },
      view: (field) =>
        Combobox(html, {
          props: {
            ...comboboxDefaults,
            id: "fruit",
            inputInPopup: look === "picker",
            inputValue: "",
            items,
            multiple: look === "chips",
            open: model.open,
            value: look === "chips" ? [] : null
          },
          onEmit: {
            ...ignore,
            RequestedOpen: () => FieldMessage.RequestedOpenFruits(),
            RequestedClose: () => FieldMessage.RequestedCloseFruits()
          },
          view: (combobox) =>
            field.focusWithin(FieldRoot(h, field)).children(
              FieldLabel(h, field).children("Fruit"),
              look === "picker"
                ? SelectButton(h, { element: ComboboxTrigger(h, combobox, { element: field.member(h.button) }) })
                  .children(ComboboxValue(h, combobox, { placeholder: "Select a fruit" }))
                : look === "chips"
                ? ComboboxChips(h, combobox).children(
                  ComboboxChipsInput(h, combobox, { element: field.control(h.input) })
                )
                : ComboboxInput(h, combobox, { element: field.control(h.input) }),
              ComboboxPopup(h, combobox)?.children(
                look === "picker" && ComboboxInput(h, combobox, { showTrigger: false }),
                ComboboxList(h, combobox, { children: drawItems(h, combobox) })
              )
            )
        })
    })
  }
})

describe("a click on a field's label", () => {
  const labelClick = async (look: FieldLook) => {
    const focused: Array<Array<string | undefined>> = []
    const listening = new AbortController()
    document.addEventListener("focusin", (event) => {
      focused.at(-1)?.push((event.target as HTMLElement).dataset["slot"])
    }, { capture: true, signal: listening.signal })
    const list = (
      <CossComboboxPopup>
        {look === "picker" && <CossComboboxInput showTrigger={false} />}
        <CossComboboxList>{cossItem}</CossComboboxList>
      </CossComboboxPopup>
    )
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldLabel>Fruit</CossFieldLabel>
          <CossCombobox items={items} multiple={look === "chips"}>
            {look === "picker"
              ? (
                <CossComboboxTrigger render={<CossSelectButton />}>
                  <CossComboboxValue placeholder="Select a fruit" />
                </CossComboboxTrigger>
              )
              : look === "chips"
              ? <CossComboboxChips><CossComboboxChipsInput /></CossComboboxChips>
              : <CossComboboxInput />}
            {list}
          </CossCombobox>
        </CossField>
      ),
      effect: (h) => FruitField(h, { props: { look } }),
      interact: async (body) => {
        focused.push([])
        await userEvent.click(body.querySelector<HTMLElement>("[data-slot=field-label]")!)
      }
    })
    listening.abort()
    const outcome = (html: string, slots: ReadonlyArray<string | undefined> | undefined) => ({
      focused: slots?.at(-1),
      open: html.includes("data-slot=\"combobox-popup\"")
    })
    return {
      reference: outcome(result.referenceHtml, focused[0]),
      effect: outcome(result.effectHtml, focused[1])
    }
  }

  it("focuses an input, and leaves its options closed", async () => {
    const { effect, reference } = await labelClick("input")
    expect(reference).toEqual({ focused: "combobox-input", open: false })
    expect(effect).toEqual(reference)
  })

  it("focuses the input of the chips, and leaves its options closed", async () => {
    const { effect, reference } = await labelClick("chips")
    expect(reference).toEqual({ focused: "combobox-chips-input", open: false })
    expect(effect).toEqual(reference)
  })

  it("opens a popup with the input in it, and focuses that input", async () => {
    const { effect, reference } = await labelClick("picker")
    expect(reference).toEqual({ focused: "combobox-input", open: true })
    expect(effect).toEqual(reference)
  })
})

it("comboboxFilter matches as useComboboxFilter does", () => {
  const texts = ["Crème brûlée", "creme", "Résumé", "Zürich", "Ångström", "Hello, world", ""]
  const queries = ["", "c", "CREME", "É", "lée", "zur", "o, w", "ld", "xyz", "a longer query than any text"]
  const cases = [
    {},
    { sensitivity: "accent" },
    { sensitivity: "variant" },
    { locale: "sv" },
    { value: "Crème" },
    { value: "creme" },
    { value: null },
    { multiple: true, value: "Crème" }
  ] as const
  for (const options of cases) {
    const port = comboboxFilter(options)
    const calls = (["contains", "startsWith", "endsWith"] as const).flatMap((method) =>
      texts.flatMap((text) => queries.map((query) => [method, text, query] as const))
    )
    const expected: Array<unknown> = []
    const Probe = () => {
      const reference = useComboboxFilter(options)
      for (const [method, text, query] of calls) expected.push([method, text, query, reference[method](text, query)])
      return null
    }
    const root = createRoot(document.createElement("div"))
    flushSync(() => root.render(<Probe />))
    root.unmount()
    expect(expected).toHaveLength(calls.length)
    expect(calls.map(([method, text, query]) => [method, text, query, port[method](text, query)])).toEqual(expected)
  }
})

it("combobox, inline: the list without a popup", async () => {
  const result = await parity({
    reference: (
      <CossCombobox inline items={items} limit={3} open>
        <div className="w-80 rounded-xl border">
          <CossComboboxInput aria-label="Search" showTrigger={false} />
          <CossComboboxList>{cossItem}</CossComboboxList>
        </div>
      </CossCombobox>
    ),
    effect: (h) =>
      Combobox(h, {
        props: { ...comboboxDefaults, inline: true, inputValue: "", items, limit: 3, open: true, value: null },
        onEmit: ignore,
        view: (combobox) =>
          h.div.class("w-80 rounded-xl border").children(
            ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Search"),
            ComboboxList(h, combobox, { children: drawItems(h, combobox) })
          )
      }),
    interact: async (body) => {
      inputOf(body).focus()
      await userEvent.keyboard("{ArrowDown}")
      await vi.waitFor(() => expect(body.querySelector("[data-slot=combobox-item][data-highlighted]")).not.toBeNull())
    }
  })
  expect(result.design).toEqual([])
  expect(result.rendered).toEqual([])
  expect(result.deviations).toMatchInlineSnapshot(`
    [
      "div > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      "div > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
      "div > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
      "div > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
    ]
  `)
})

describe("combobox inside a styled ancestor", () => {
  it("the popup takes none of its text styles", async () => {
    const result = await parity({
      reference: (
        <div className="flex h-[45rem] items-center px-96">
          <CossCombobox items={items} limit={3} open defaultValue={apple}>
            <CossComboboxInput aria-label="Select an item" showTrigger={false} />
            <CossComboboxPopup>
              Plain text
              <CossComboboxEmpty>No items found.</CossComboboxEmpty>
              <CossComboboxList>
                {(item: Item) => <CossComboboxItem key={item.value} value={item}>{item.label}</CossComboboxItem>}
              </CossComboboxList>
              <CossComboboxStatus>3 shown</CossComboboxStatus>
            </CossComboboxPopup>
          </CossCombobox>
        </div>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, open: true, items, limit: 3, inputValue: "", value: "apple" },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class(styledAncestor).children(
              h.div.class("flex h-[45rem] items-center px-96").children(
                ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Select an item"),
                ComboboxPopup(h, combobox)?.children(
                  "Plain text",
                  ComboboxEmpty(h, combobox).children("No items found."),
                  ComboboxList(h, combobox, {
                    children: combobox.items.map((item) =>
                      ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                    )
                  }),
                  ComboboxStatus(h, combobox).children("3 shown")
                )
              )
            )
        }),
      interact: unmarked,
      // The box around the popup is what a plain element of the positioner is.
      scope: ["[data-slot=combobox-positioner] > span"],
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=combobox-positioner] [role=button][aria-label=Dismiss]")",
        "div[2] > combobox-positioner > span > combobox-popup: id (absent) is "(generated)"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > combobox-positioner > span > combobox-popup > div > scroll-area-viewport > scroll-area-content > combobox-list > combobox-item[3]: data-combobox-item (absent) is "orange"",
      ]
    `)
  })
})
