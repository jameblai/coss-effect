import {
  Autocomplete as CossAutocomplete,
  AutocompleteClear as CossAutocompleteClear,
  AutocompleteCollection as CossAutocompleteCollection,
  AutocompleteEmpty as CossAutocompleteEmpty,
  AutocompleteGroup as CossAutocompleteGroup,
  AutocompleteGroupLabel as CossAutocompleteGroupLabel,
  AutocompleteInput as CossAutocompleteInput,
  AutocompleteItem as CossAutocompleteItem,
  AutocompleteList as CossAutocompleteList,
  AutocompletePopup as CossAutocompletePopup,
  AutocompleteRow as CossAutocompleteRow,
  AutocompleteSeparator as CossAutocompleteSeparator,
  AutocompleteStatus as CossAutocompleteStatus,
  AutocompleteTrigger as CossAutocompleteTrigger,
  AutocompleteValue as CossAutocompleteValue,
  useAutocompleteFilter
} from "@coss/ui/components/autocomplete"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { Spinner as CossSpinner } from "@coss/ui/components/spinner"
import type { Html } from "effect/ui/html"
import { Autocomplete, type AutocompleteProps, Field } from "effect/ui/kit"
import { MapPinIcon as CossMapPinIcon, SearchIcon as CossSearchIcon } from "lucide-react"
import { type ComponentProps, Fragment } from "react"
import { describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { Icon, SearchIcon } from "#lib/icons"
import {
  AutocompleteClear,
  autocompleteDefaults,
  AutocompleteEmpty,
  autocompleteFilter,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  type AutocompleteInputOptions,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  type AutocompletePopupOptions,
  AutocompleteRow,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteTrigger,
  AutocompleteValue
} from "#ui/autocomplete"
import { Button } from "#ui/button"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { Spinner } from "#ui/spinner"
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

const manyItems: ReadonlyArray<Item> = Array.from({ length: 30 }, (_, index) => ({
  label: `Tag ${index + 1}`,
  value: `tag-${index + 1}`
}))

const ignore = {
  RequestedOpen: () => undefined,
  RequestedClose: () => undefined,
  Updated: () => undefined,
  Highlighted: () => undefined,
  Settled: () => undefined
}

const MapPinIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "map-pin", [
    ["path", {
      d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"
    }],
    ["circle", { cx: "12", cy: "10", r: "3" }]
  ])

// Base UI moves the positioner to a portal at the end of <body>. The kit shows it as a popover, in place. Hence what
// every open popup pins, on the positioner alone: `popover`, `overlay`, the reset of the look a browser gives a popover,
// and placement with `inset` where Base UI writes a `transform`. The popup's box is equal.
const scope = ["[data-slot=autocomplete-input-group]", "[data-slot=autocomplete-positioner]"]

// The visually hidden button that closes the popup for a screen reader, at its end: Base UI draws it after the
// popup, the kit after the box around it. Base UI draws another one before the input while the popup is open: the
// port has an empty element there, `aria-hidden`, since the kit's one button is enough.
const dismiss = "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]"
const remove = { reference: [dismiss], effect: [dismiss] }

// The popup is drawn inside this on the Effect side alone, as in a styled heading, cell or addon: none of it may reach it.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

interface CossRootProps {
  readonly autoHighlight?: boolean | "always"
  readonly disabled?: boolean
  readonly filter?: (item: unknown, query: string) => boolean
  readonly limit?: number
  readonly mode?: "both"
  readonly name?: string
  readonly readOnly?: boolean
  readonly required?: boolean
  readonly value?: string
}

interface InputCase {
  /** coss's `AutocompleteInput` props. */
  readonly reference?: ComponentProps<typeof CossAutocompleteInput>
  readonly effect?: (h: Html.H<never>) => AutocompleteInputOptions<never>
  readonly root?: CossRootProps
  readonly props?: Partial<AutocompleteProps>
  readonly interact?: (body: HTMLElement) => Promise<void>
}

// The closed autocomplete, as every coss example starts.
const inputCase = (c: InputCase) =>
  parity({
    reference: (
      <div className="flex w-80 p-4">
        <CossAutocomplete items={items} {...c.root}>
          <CossAutocompleteInput aria-label="Search items" placeholder="Search items…" {...c.reference} />
          <CossAutocompletePopup>
            <CossAutocompleteEmpty>No items found.</CossAutocompleteEmpty>
          </CossAutocompletePopup>
        </CossAutocomplete>
      </div>
    ),
    effect: (h) =>
      Autocomplete(h, {
        props: { ...autocompleteDefaults, open: false, value: "", items, ...c.props },
        onEmit: ignore,
        view: (autocomplete) =>
          h.div.class("flex w-80 p-4").children(
            AutocompleteInput(h, autocomplete, c.effect?.(h)).attrs({
              "aria-label": "Search items",
              placeholder: "Search items…"
            }),
            AutocompletePopup(h, autocomplete)?.children(
              AutocompleteEmpty(h, autocomplete).children("No items found.")
            )
          )
      }),
    interact: c.interact
  })

interface PopupCase {
  readonly items?: ReadonlyArray<Item>
  /** coss's `AutocompletePopup` props. */
  readonly popup?: ComponentProps<typeof CossAutocompletePopup>
  readonly options?: AutocompletePopupOptions<never>
  readonly root?: CossRootProps
  readonly props?: Partial<AutocompleteProps>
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
        <CossAutocomplete items={c.items ?? items} open {...c.root}>
          <CossAutocompleteInput aria-label="Search items" placeholder="Search items…" />
          <CossAutocompletePopup {...c.popup}>
            <CossAutocompleteEmpty className={c.parts?.empty}>No items found.</CossAutocompleteEmpty>
            <CossAutocompleteList className={c.parts?.list}>
              {(item: Item) => (
                <CossAutocompleteItem className={c.itemClass} disabled={item.disabled} key={item.value} value={item}>
                  {item.label}
                </CossAutocompleteItem>
              )}
            </CossAutocompleteList>
          </CossAutocompletePopup>
        </CossAutocomplete>
      </div>
    ),
    effect: (h) =>
      Autocomplete(h, {
        props: { ...autocompleteDefaults, open: true, value: "", items: c.items ?? items, ...c.props },
        onEmit: ignore,
        view: (autocomplete) =>
          h.div.class(c.frame ?? "flex h-[45rem] items-center px-96").children(
            AutocompleteInput(h, autocomplete).attrs({ "aria-label": "Search items", placeholder: "Search items…" }),
            AutocompletePopup(h, autocomplete, c.options)?.children(
              AutocompleteEmpty(h, autocomplete, { class: c.parts?.empty }).children("No items found."),
              AutocompleteList(h, autocomplete, {
                class: c.parts?.list,
                children: autocomplete.items.map((item) =>
                  AutocompleteItem(h, autocomplete, { class: c.itemClass, value: item.value }).children(item.label)
                )
              })
            )
          )
      }),
    interact: async (body) => {
      await unmarked(body)
      await c.interact?.(body)
    },
    scope,
    remove
  })

const inputOf = (body: HTMLElement) => body.querySelector<HTMLInputElement>("[data-slot=autocomplete-input]")!

// Base UI marks a live region's first text with an invisible word joiner for 200ms, so it is announced.
const unmarked = (body: HTMLElement) =>
  vi.waitFor(() => expect(body.textContent).not.toContain("\u2060"))

const pressKeys = (keys: string, highlighted: string) => async (body: HTMLElement) => {
  inputOf(body).focus()
  await userEvent.keyboard(keys)
  await vi.waitFor(() =>
    expect(body.querySelector("[data-slot=autocomplete-item][data-highlighted]")?.textContent).toBe(highlighted)
  )
}

// The `aria-label`s are the kit's names for buttons that hold only an icon.
describe("autocomplete input", () => {
  const same = (name: string, c: InputCase) =>
    it(name, async () => {
      const result = await inputCase(c)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })

  same("default", {})
  same("small", { reference: { size: "sm" }, effect: () => ({ size: "sm" }) })
  same("large", { reference: { size: "lg" }, effect: () => ({ size: "lg" }) })
  same("a native size", { reference: { size: 12 }, effect: () => ({ size: 12 }) })
  same("with text", { root: { value: "Apple" }, props: { value: "Apple" } })
  same("disabled", { root: { disabled: true }, props: { disabled: true } })
  same("read-only", { root: { readOnly: true, value: "Apple" }, props: { readOnly: true, value: "Apple" } })
  same("required and named", { root: { required: true, name: "item" }, props: { required: true, name: "item" } })
  same("mode both", { root: { mode: "both" }, props: { mode: "both" } })
  same("clear button without text", { reference: { showClear: true }, effect: () => ({ showClear: true }) })
  same("start addon", {
    reference: { startAddon: <CossSearchIcon /> },
    effect: (h) => ({ startAddon: SearchIcon(h) })
  })
  same("start addon, small", {
    reference: { size: "sm", startAddon: <CossSearchIcon /> },
    effect: (h) => ({ size: "sm", startAddon: SearchIcon(h) })
  })
  same("start addon, large, disabled", {
    reference: { size: "lg", startAddon: <CossSearchIcon /> },
    effect: (h) => ({ size: "lg", startAddon: SearchIcon(h) }),
    root: { disabled: true },
    props: { disabled: true }
  })
  same("pill shape", {
    reference: { className: "[--radius-lg:9999px] [--radius:9999px]" },
    effect: () => ({ class: "[--radius-lg:9999px] [--radius:9999px]" })
  })
  same("address: a truncating input with an addon", {
    reference: { className: "min-w-0 *:[input]:truncate", startAddon: <CossMapPinIcon /> },
    effect: (h) => ({ class: "min-w-0 *:[input]:truncate", startAddon: MapPinIcon(h) })
  })
  same("a width of its own: the group shrinks to it", {
    reference: { className: "w-40" },
    effect: () => ({ class: "w-40" })
  })
  same("focused", {
    interact: async (body) => inputOf(body).focus()
  })

  it("trigger", async () => {
    const result = await inputCase({ reference: { showTrigger: true }, effect: () => ({ showTrigger: true }) })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("trigger, small", async () => {
    const result = await inputCase({
      reference: { showTrigger: true, size: "sm" },
      effect: () => ({ showTrigger: true, size: "sm" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("trigger, disabled", async () => {
    const result = await inputCase({
      reference: { showTrigger: true },
      effect: () => ({ showTrigger: true }),
      root: { disabled: true },
      props: { disabled: true }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("trigger, hovered", async () => {
    const result = await inputCase({
      reference: { showTrigger: true },
      effect: () => ({ showTrigger: true }),
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=autocomplete-trigger]")!)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
    await userEvent.unhover(document.body)
  })

  it("clear button with text", async () => {
    const result = await inputCase({
      reference: { showClear: true },
      effect: () => ({ showClear: true }),
      root: { value: "Apple" },
      props: { value: "Apple" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-clear: aria-label (absent) is "Clear"",
      ]
    `)
  })

  it("clear button with text, small, disabled", async () => {
    const result = await inputCase({
      reference: { showClear: true, size: "sm" },
      effect: () => ({ showClear: true, size: "sm" }),
      root: { value: "Apple", disabled: true },
      props: { value: "Apple", disabled: true }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-clear: aria-label (absent) is "Clear"",
      ]
    `)
  })

  it("trigger and clear button: the clear button takes the trigger's place", async () => {
    const result = await inputCase({
      reference: { showClear: true, showTrigger: true },
      effect: () => ({ showClear: true, showTrigger: true }),
      root: { value: "Apple" },
      props: { value: "Apple" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "div > autocomplete-input-group > autocomplete-clear: aria-label (absent) is "Clear"",
      ]
    `)
  })

  it("trigger and clear button without text: the trigger", async () => {
    const result = await inputCase({
      reference: { showClear: true, showTrigger: true },
      effect: () => ({ showClear: true, showTrigger: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
      ]
    `)
  })

  it("triggerProps and clearProps: labels, classes and keepMounted", async () => {
    const result = await inputCase({
      reference: {
        clearProps: { "aria-label": "Clear search", className: "end-8", keepMounted: true },
        showClear: true,
        showTrigger: true,
        triggerProps: { "aria-label": "Show items", className: "absolute end-1 top-2" }
      },
      effect: (h) => ({
        clearProps: { class: "end-8", element: h.button.attr("aria-label", "Clear search"), keepMounted: true },
        showClear: true,
        showTrigger: true,
        triggerProps: { class: "absolute end-1 top-2", element: h.button.attr("aria-label", "Show items") }
      })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("with a label", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete items={items}>
          <div className="flex flex-col items-start gap-2">
            <CossLabel htmlFor="fruits">Fruits</CossLabel>
            <CossAutocompleteInput id="fruits" placeholder="Search items…" />
          </div>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, open: false, value: "", items },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div.class("flex flex-col items-start gap-2").children(
              Label(h).attr("for", "fruits").children("Fruits"),
              AutocompleteInput(h, autocomplete).attrs({ id: "fruits", placeholder: "Search items…" })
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
          <CossAutocomplete items={items} required>
            <CossAutocompleteInput placeholder="Search items…" showTrigger={described} />
          </CossAutocomplete>
          {described && <CossFieldDescription>One only.</CossFieldDescription>}
          <CossFieldError match={invalid}>Please select a item.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described, disabled, invalid: invalid ? true : undefined },
          view: (field) =>
            Autocomplete(h, {
              props: {
                ...autocompleteDefaults,
                open: false,
                value: "",
                items,
                name: "item",
                required: true,
                disabled: field.disabled
              },
              onEmit: ignore,
              view: (autocomplete) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Favorite item"),
                  AutocompleteInput(h, autocomplete, { element: field.control(h.input), showTrigger: described }).attr(
                    "placeholder",
                    "Search items…"
                  ),
                  described && FieldDescription(h, field).children("One only."),
                  FieldError(h, field)?.children("Please select a item.")
                )
            })
        })
    })

  it("in a field", async () => {
    const result = await fieldCase(false, false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > autocomplete-input-group > input-control > autocomplete-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in an invalid field", async () => {
    const result = await fieldCase(true, false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > autocomplete-input-group > input-control > autocomplete-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in an invalid field with a description, with a trigger", async () => {
    const result = await fieldCase(true, false, true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > autocomplete-input-group > input-control > autocomplete-input: aria-labelledby "@field-label" is (absent)",
        "field > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "field > autocomplete-input-group > autocomplete-trigger: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("in a disabled field", async () => {
    const result = await fieldCase(false, true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > autocomplete-input-group > input-control > autocomplete-input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("trigger, clear button and value on their own", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete items={items} value="Apple">
          <div className="relative flex h-10 w-80 gap-2">
            <CossAutocompleteInput />
            <CossAutocompleteTrigger className="px-2" render={<CossButton variant="outline" />}>
              Browse
            </CossAutocompleteTrigger>
            <CossAutocompleteTrigger>Plain</CossAutocompleteTrigger>
            <p>
              <CossAutocompleteValue />
            </p>
            <CossAutocompleteClear />
          </div>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, open: false, value: "Apple", items },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div.class("relative flex h-10 w-80 gap-2").children(
              AutocompleteInput(h, autocomplete),
              Button(h, { element: AutocompleteTrigger(h, autocomplete), class: "px-2", variant: "outline" })
                .children("Browse"),
              AutocompleteTrigger(h, autocomplete).children("Plain"),
              h.p(AutocompleteValue(h, autocomplete)),
              AutocompleteClear(h, autocomplete)
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > autocomplete-clear: aria-label (absent) is "Clear"",
      ]
    `)
  })
})

describe("autocomplete popup", () => {
  it("open: every item", async () => {
    const result = await popupCase()
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  const top = "flex h-[45rem] items-end px-96"
  it("filtered by the text", async () => {
    const result = await popupCase({ root: { value: "ap" }, props: { value: "ap" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "706px" is "326px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "pineapple"",
      ]
    `)
  })

  it("a filter of its own", async () => {
    const startsWith = autocompleteFilter({ sensitivity: "base" }).startsWith
    const result = await popupCase({
      root: { filter: (item, query) => useAutocompleteFilter({ sensitivity: "base" }).startsWith((item as Item).label, query), value: "p" },
      props: { filteredItems: items.filter((item) => startsWith(item.label, "p")), value: "p" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "706px" is "326px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })
  it("no match: the empty message", async () => {
    const result = await popupCase({ root: { value: "zzz" }, props: { value: "zzz" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "762px" is "382px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("above, start", async () => {
    const result = await popupCase({ popup: { side: "top" }, props: { side: "top" }, frame: top })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "116px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "394px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 394)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "394px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 394px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("above, end", async () => {
    const result = await popupCase({ popup: { align: "end", side: "top" }, props: { align: "end", side: "top" }, frame: top })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "116px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "394px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 394)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "394px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 394px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("below, center", async () => {
    const result = await popupCase({ popup: { align: "center" }, props: { align: "center" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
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
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "640px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "256px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 256, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 256px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(256px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("left", async () => {
    const result = await popupCase({ popup: { side: "left" }, props: { side: "left" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "166px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "344px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "900px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "-132px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, -132, 344)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "344px auto auto -132px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(-132px, 344px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("right, center", async () => {
    const result = await popupCase({ popup: { align: "center", side: "right" }, props: { align: "center", side: "right" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "295px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "215px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "-132px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "900px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 900, 215)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "215px auto auto 900px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(900px, 215px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("offsets", async () => {
    const result = await popupCase({
      popup: { alignOffset: 12, sideOffset: 16 },
      props: { alignOffset: 12, sideOffset: 16 }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "118px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "392px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "372px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "396px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 396, 392)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "392px auto auto 396px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(396px, 392px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("flips above when there is no room below", async () => {
    const result = await popupCase({ frame: top })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "116px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "394px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 394)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "394px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 394px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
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
        "div[2] > autocomplete-positioner: bottom, inset-block-end "430px" is "50px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "tag-1"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "tag-2"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "tag-3"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "tag-4"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "tag-5"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "tag-6"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "tag-7"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "tag-8"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "tag-9"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "tag-10"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[11]: data-combobox-item (absent) is "tag-11"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[12]: data-combobox-item (absent) is "tag-12"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[13]: data-combobox-item (absent) is "tag-13"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[14]: data-combobox-item (absent) is "tag-14"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[15]: data-combobox-item (absent) is "tag-15"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[16]: data-combobox-item (absent) is "tag-16"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[17]: data-combobox-item (absent) is "tag-17"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[18]: data-combobox-item (absent) is "tag-18"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[19]: data-combobox-item (absent) is "tag-19"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[20]: data-combobox-item (absent) is "tag-20"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[21]: data-combobox-item (absent) is "tag-21"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[22]: data-combobox-item (absent) is "tag-22"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[23]: data-combobox-item (absent) is "tag-23"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[24]: data-combobox-item (absent) is "tag-24"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[25]: data-combobox-item (absent) is "tag-25"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[26]: data-combobox-item (absent) is "tag-26"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[27]: data-combobox-item (absent) is "tag-27"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[28]: data-combobox-item (absent) is "tag-28"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[29]: data-combobox-item (absent) is "tag-29"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[30]: data-combobox-item (absent) is "tag-30"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("a limit", async () => {
    const result = await popupCase({ items: manyItems, root: { limit: 7 }, props: { limit: 7 } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "594px" is "214px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "tag-1"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "tag-2"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "tag-3"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "tag-4"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "tag-5"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "tag-6"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "tag-7"",
      ]
    `)
  })

  it("a disabled item", async () => {
    const result = await popupCase({
      items: items.map((item) => ({ ...item, disabled: item.value === "banana" })),
      props: { items: items.map((item) => ({ ...item, disabled: item.value === "banana" })) }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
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
        "div[2] > autocomplete-positioner: bottom, inset-block-end "462px" is "82px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("the message's class, with no match", async () => {
    const result = await popupCase({
      parts: { list: "gap-2", empty: "py-6" },
      root: { value: "zzz" },
      props: { value: "zzz" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "762px" is "382px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })


  it("highlighted with the keyboard", async () => {
    const result = await popupCase({ interact: pressKeys("{ArrowDown}{ArrowDown}", "Banana") })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("highlighted with the mouse", async () => {
    const result = await popupCase({
      interact: async (body) => {
        // The kit waits for the pointer to move over the list before it follows it.
        const [first, , item] = Array.from(body.querySelectorAll<HTMLElement>("[data-slot=autocomplete-item]"))
        await userEvent.hover(first!)
        await userEvent.hover(item!)
        await vi.waitFor(() => expect(item!.hasAttribute("data-highlighted")).toBe(true))
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("autoHighlight always: the first item is highlighted", async () => {
    const result = await popupCase({ root: { autoHighlight: "always" }, props: { autoHighlight: "always" } })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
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
  const separate = {
    reference: (separator: string | undefined, label: string | undefined, group: string | undefined) => (
      <CossAutocomplete items={groups} open>
        <CossAutocompleteInput aria-label="Search tags" placeholder="e.g. feature" />
        <CossAutocompletePopup>
          <CossAutocompleteEmpty>No tags found.</CossAutocompleteEmpty>
          <CossAutocompleteList>
            {(entry: Group) => (
              <Fragment key={entry.value}>
                <CossAutocompleteGroup className={group} items={entry.items}>
                  <CossAutocompleteGroupLabel className={label}>{entry.value}</CossAutocompleteGroupLabel>
                  <CossAutocompleteCollection>
                    {(item: Item) => (
                      <CossAutocompleteItem key={item.value} value={item}>
                        {item.label}
                      </CossAutocompleteItem>
                    )}
                  </CossAutocompleteCollection>
                </CossAutocompleteGroup>
                {separator !== undefined && entry.value !== "Team" && (
                  <CossAutocompleteSeparator className={separator} />
                )}
              </Fragment>
            )}
          </CossAutocompleteList>
        </CossAutocompletePopup>
      </CossAutocomplete>
    ),
    effect: (h: Html.H<never>, separator: string | undefined, label: string | undefined, group: string | undefined) =>
      Autocomplete(h, {
        props: { ...autocompleteDefaults, open: true, value: "", items: groupedItems },
        onEmit: ignore,
        view: (autocomplete) =>
          h.div(
            AutocompleteInput(h, autocomplete).attrs({ "aria-label": "Search tags", placeholder: "e.g. feature" }),
            AutocompletePopup(h, autocomplete)?.children(
              AutocompleteEmpty(h, autocomplete).children("No tags found."),
              AutocompleteList(h, autocomplete, {
                children: autocomplete.groups.flatMap((entry) => [
                  AutocompleteGroup(h, autocomplete, { class: group, group: entry.key! }).children(
                    AutocompleteGroupLabel(h, autocomplete, { class: label, group: entry.key! }).children(entry.key),
                    entry.items.map((item) =>
                      AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                    )
                  ),
                  separator !== undefined && entry.key !== "Team" &&
                  AutocompleteSeparator(h, autocomplete, { class: separator })
                ])
              })
            )
          )
      })
  }

  it("groups with labels and separators", async () => {
    const result = await parity({
      reference: separate.reference("", undefined, undefined),
      effect: (h) => separate.effect(h, "", undefined, undefined),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "492px" is "456px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[1] > autocomplete-item[1]: data-combobox-item (absent) is "Open"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[1] > autocomplete-item[2]: data-combobox-item (absent) is "In progress"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[1] > autocomplete-item[3]: data-combobox-item (absent) is "Closed"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[2] > autocomplete-item[1]: data-combobox-item (absent) is "Low"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[2] > autocomplete-item[2]: data-combobox-item (absent) is "High"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[3] > autocomplete-item[1]: data-combobox-item (absent) is "Design"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[3] > autocomplete-item[2]: data-combobox-item (absent) is "Frontend"",
      ]
    `)
  })

  it("groups without separators, with classes", async () => {
    const result = await parity({
      reference: separate.reference(undefined, "py-3", "pb-2"),
      effect: (h) => separate.effect(h, undefined, "py-3", "pb-2"),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "438px" is "402px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[1] > autocomplete-item[1]: data-combobox-item (absent) is "Open"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[1] > autocomplete-item[2]: data-combobox-item (absent) is "In progress"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[1] > autocomplete-item[3]: data-combobox-item (absent) is "Closed"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[2] > autocomplete-item[1]: data-combobox-item (absent) is "Low"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[2] > autocomplete-item[2]: data-combobox-item (absent) is "High"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[3] > autocomplete-item[1]: data-combobox-item (absent) is "Design"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-group[3] > autocomplete-item[2]: data-combobox-item (absent) is "Frontend"",
      ]
    `)
  })

  it("rows of a grid", async () => {
    const rows = [["1", "2", "3"], ["4", "5", "6"]]
    const result = await parity({
      reference: (
        <CossAutocomplete grid items={rows.flat()} open>
          <CossAutocompleteInput aria-label="Search" />
          <CossAutocompletePopup>
            <CossAutocompleteList>
              {rows.map((row, index) => (
                <CossAutocompleteRow className={index === 0 ? "flex gap-1" : undefined} key={index}>
                  {row.map((value) => <CossAutocompleteItem key={value} value={value}>{value}</CossAutocompleteItem>)}
                </CossAutocompleteRow>
              ))}
            </CossAutocompleteList>
          </CossAutocompletePopup>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: {
            ...autocompleteDefaults,
            grid: true,
            items: rows.flatMap((row, index) => row.map((value) => ({ label: value, value, row: index }))),
            open: true,
            value: ""
          },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div(
              AutocompleteInput(h, autocomplete).attr("aria-label", "Search"),
              AutocompletePopup(h, autocomplete)?.children(
                AutocompleteList(h, autocomplete, {
                  children: autocomplete.groups.flatMap((group) => group.rows).map((row, index) =>
                    AutocompleteRow(h, autocomplete, { class: index === 0 ? "flex gap-1" : undefined }).children(
                      row.map((item) =>
                        AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                      )
                    )
                  )
                })
              )
            )
        }),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "678px" is "642px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-row[1] > autocomplete-item[1]: data-combobox-item (absent) is "1"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-row[1] > autocomplete-item[2]: data-combobox-item (absent) is "2"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-row[1] > autocomplete-item[3]: data-combobox-item (absent) is "3"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-row[2] > autocomplete-item[1]: data-combobox-item (absent) is "4"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-row[2] > autocomplete-item[2]: data-combobox-item (absent) is "5"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-row[2] > autocomplete-item[3]: data-combobox-item (absent) is "6"",
      ]
    `)
  })

  it("a status under the list, as with a limit", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete items={manyItems} limit={7} open>
          <CossAutocompleteInput placeholder="e.g. feature" />
          <CossAutocompletePopup>
            <CossAutocompleteEmpty>No tags found.</CossAutocompleteEmpty>
            <CossAutocompleteList>
              {(item: Item) => <CossAutocompleteItem key={item.value} value={item}>{item.label}</CossAutocompleteItem>}
            </CossAutocompleteList>
            <CossAutocompleteStatus>+23 more (keep typing to narrow down)</CossAutocompleteStatus>
          </CossAutocompletePopup>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, items: manyItems, limit: 7, open: true, value: "" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div(
              AutocompleteInput(h, autocomplete).attr("placeholder", "e.g. feature"),
              AutocompletePopup(h, autocomplete)?.children(
                AutocompleteEmpty(h, autocomplete).children("No tags found."),
                AutocompleteList(h, autocomplete, {
                  children: autocomplete.items.map((item) =>
                    AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                  )
                }),
                AutocompleteStatus(h, autocomplete).children("+23 more (keep typing to narrow down)")
              )
            )
        }),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "562px" is "526px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "tag-1"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "tag-2"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "tag-3"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "tag-4"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "tag-5"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "tag-6"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "tag-7"",
      ]
    `)
  })

  it("searching: a status with a spinner, and rich items", async () => {
    const movies = [
      { id: "2", title: "The Godfather", year: 1972 },
      { id: "4", title: "The Godfather Part II", year: 1974 }
    ]
    const result = await parity({
      reference: (
        <CossAutocomplete
          filter={null}
          items={movies}
          itemToStringValue={(movie) => movie.title}
          open
          value="godfather"
        >
          <CossAutocompleteInput placeholder="e.g. Pulp Fiction or 1994" startAddon={<CossMapPinIcon />} />
          <CossAutocompletePopup aria-busy className="max-w-(--anchor-width) *:min-w-0">
            <CossAutocompleteStatus className="text-muted-foreground">
              <span className="flex items-center justify-between gap-2 text-muted-foreground">
                Searching...
                <CossSpinner className="size-4.5 sm:size-4" />
              </span>
            </CossAutocompleteStatus>
            <CossAutocompleteList>
              {(movie: (typeof movies)[number]) => (
                <CossAutocompleteItem key={movie.id} value={movie}>
                  <div className="flex w-full flex-col gap-1">
                    <div className="font-medium">{movie.title}</div>
                    <div className="text-muted-foreground text-xs">{movie.year}</div>
                  </div>
                </CossAutocompleteItem>
              )}
            </CossAutocompleteList>
          </CossAutocompletePopup>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: {
            ...autocompleteDefaults,
            filter: "none",
            items: movies.map((movie) => ({ label: movie.title, value: movie.id })),
            open: true,
            value: "godfather"
          },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div(
              AutocompleteInput(h, autocomplete, { startAddon: MapPinIcon(h) }).attr(
                "placeholder",
                "e.g. Pulp Fiction or 1994"
              ),
              AutocompletePopup(h, autocomplete, { class: "max-w-(--anchor-width) *:min-w-0" })
                ?.attr("aria-busy", "true")
                .children(
                  AutocompleteStatus(h, autocomplete, { class: "text-muted-foreground" }).children(
                    h.span.class("flex items-center justify-between gap-2 text-muted-foreground").children(
                      "Searching...",
                      Spinner(h, { class: "size-4.5 sm:size-4" })
                    )
                  ),
                  AutocompleteList(h, autocomplete, {
                    children: movies.map((movie) =>
                      AutocompleteItem(h, autocomplete, { value: movie.id }).children(
                        h.div.class("flex w-full flex-col gap-1").children(
                          h.div.class("font-medium").children(movie.title),
                          h.div.class("text-muted-foreground text-xs").children(String(movie.year))
                        )
                      )
                    )
                  })
                )
            )
        }),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "662px" is "626px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "2"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "4"",
      ]
    `)
  })

  it("an empty status takes no room", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete items={items} open>
          <CossAutocompleteInput />
          <CossAutocompletePopup>
            <CossAutocompleteStatus />
            <CossAutocompleteList>
              {(item: Item) => <CossAutocompleteItem key={item.value} value={item}>{item.label}</CossAutocompleteItem>}
            </CossAutocompleteList>
          </CossAutocompletePopup>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, items, open: true, value: "" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div(
              AutocompleteInput(h, autocomplete),
              AutocompletePopup(h, autocomplete)?.children(
                AutocompleteStatus(h, autocomplete),
                AutocompleteList(h, autocomplete, {
                  children: autocomplete.items.map((item) =>
                    AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                  )
                })
              )
            )
        }),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "474px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  // The addon and what Base UI draws between it and the input while the popup is open: coss's
  // `has-[+[data-size=sm]]` stops applying to the addon then.
  const openInput = (size: "sm" | "default" | "lg") =>
    parity({
      reference: (
        <div className="flex h-[45rem] items-center px-96">
          <CossAutocomplete items={items} open>
            <CossAutocompleteInput aria-label="Search" showClear showTrigger size={size} startAddon={<CossSearchIcon />} />
            <CossAutocompletePopup>
              <CossAutocompleteList>
                {(item: Item) => <CossAutocompleteItem key={item.value} value={item}>{item.label}</CossAutocompleteItem>}
              </CossAutocompleteList>
            </CossAutocompletePopup>
          </CossAutocomplete>
        </div>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, items, open: true, value: "" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div.class("flex h-[45rem] items-center px-96").children(
              AutocompleteInput(h, autocomplete, { showClear: true, showTrigger: true, size, startAddon: SearchIcon(h) }).attr(
                "aria-label",
                "Search"
              ),
              AutocompletePopup(h, autocomplete)?.children(
                AutocompleteList(h, autocomplete, {
                  children: autocomplete.items.map((item) =>
                    AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                  )
                })
              )
            )
        }),
      interact: unmarked,
      scope: scope,
      remove
    })

  it("open, small, with a start addon", async () => {
    const result = await openInput("sm")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "132px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "378px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 378)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div > autocomplete-input-group > autocomplete-trigger: aria-hidden "true" is (absent)",
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "378px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 378px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open, default size, with a start addon", async () => {
    const result = await openInput("default")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "130px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "380px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 380)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div > autocomplete-input-group > autocomplete-trigger: aria-hidden "true" is (absent)",
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "380px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 380px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open, large, with a start addon", async () => {
    const result = await openInput("lg")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "510px" is "128px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "382px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "768px" is "384px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "384px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 384, 382)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div > autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "div > autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "div > autocomplete-input-group > span: role "button" is (absent)",
        "div > autocomplete-input-group > autocomplete-trigger: aria-hidden "true" is (absent)",
        "div > autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "382px auto auto 384px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(384px, 382px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })

  it("open with a trigger and a clear button", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete items={items} open value="ap">
          <CossAutocompleteInput showClear showTrigger />
          <CossAutocompletePopup>
            <CossAutocompleteEmpty>None</CossAutocompleteEmpty>
          </CossAutocompletePopup>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, items, open: true, value: "ap" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div(
              AutocompleteInput(h, autocomplete, { showClear: true, showTrigger: true }),
              AutocompletePopup(h, autocomplete)?.children(AutocompleteEmpty(h, autocomplete).children("None"))
            )
        }),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: bottom, inset-block-end "798px" is "762px"",
        "div[2] > autocomplete-positioner: inset-block-start, top "0px" is "36px"",
        "div[2] > autocomplete-positioner: inset-inline-end, right "0px" is "-5px"",
        "div[2] > autocomplete-positioner: inset-inline-start, left "0px" is "5px"",
        "div[2] > autocomplete-positioner: overlay "none" is "auto"",
        "div[2] > autocomplete-positioner: transform "matrix(1, 0, 0, 1, 5, 36)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "autocomplete-input-group > span: aria-hidden (absent) is "true"",
        "autocomplete-input-group > span: aria-label "Dismiss" is (absent)",
        "autocomplete-input-group > span: role "button" is (absent)",
        "autocomplete-input-group > input-control > autocomplete-input: aria-controls (absent) is "(missing)"",
        "autocomplete-input-group > autocomplete-trigger: aria-controls (absent) is "(missing)"",
        "autocomplete-input-group > autocomplete-trigger: aria-hidden "true" is (absent)",
        "autocomplete-input-group > autocomplete-trigger: aria-label (absent) is "Open popup"",
        "autocomplete-input-group > autocomplete-clear: aria-hidden "true" is (absent)",
        "autocomplete-input-group > autocomplete-clear: aria-label (absent) is "Clear"",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "36px auto auto 5px"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style transform "translate(5px, 36px)" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
      ]
    `)
  })

  // Neither is displayed. Base UI places the hidden positioner already, the kit once it opens.
  it("kept in the page while closed", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete items={items}>
          <CossAutocompleteInput />
          <CossAutocompletePopup portalProps={{ keepMounted: true }}>
            <CossAutocompleteStatus>10 items</CossAutocompleteStatus>
          </CossAutocompletePopup>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, items, open: false, value: "" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div(
              AutocompleteInput(h, autocomplete),
              AutocompletePopup(h, autocomplete, { portalProps: { keepMounted: true } })?.children(
                AutocompleteStatus(h, autocomplete).children("10 items")
              )
            )
        }),
      interact: unmarked,
      scope,
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > autocomplete-positioner: block-size, height, inline-size, width "auto" is "fit-content"",
        "div[2] > autocomplete-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > autocomplete-positioner: opacity "0" is "1"",
        "div[2] > autocomplete-positioner: pointer-events "none" is "auto"",
        "div[2] > autocomplete-positioner: position "fixed" is "absolute"",
        "div[2] > autocomplete-positioner: --transform-origin "1px -4px" is undefined",
        "div[2] > autocomplete-positioner > span: transform-origin "1px -4px" is "50% 50%"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss" hidden> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div[2] > autocomplete-positioner: popover (absent) is "manual"",
        "div[2] > autocomplete-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > autocomplete-positioner: style --transform-origin "1px -4px" is (absent)",
        "div[2] > autocomplete-positioner: style background-color (absent) is "transparent"",
        "div[2] > autocomplete-positioner: style color (absent) is "inherit"",
        "div[2] > autocomplete-positioner: style inset (absent) is "auto"",
        "div[2] > autocomplete-positioner: style left "0px" is (absent)",
        "div[2] > autocomplete-positioner: style margin (absent) is "0px"",
        "div[2] > autocomplete-positioner: style opacity "0" is (absent)",
        "div[2] > autocomplete-positioner: style overflow (absent) is "visible"",
        "div[2] > autocomplete-positioner: style pointer-events "none" is (absent)",
        "div[2] > autocomplete-positioner: style position "fixed" is "absolute"",
        "div[2] > autocomplete-positioner: style top "0px" is (absent)",
        "div[2] > autocomplete-positioner: style user-select (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
      ]
    `)
  })

  it("inline: the list without a popup", async () => {
    const result = await parity({
      reference: (
        <CossAutocomplete autoHighlight="always" inline items={items} open>
          <div className="w-80 rounded-xl border">
            <CossAutocompleteInput aria-label="Search" />
            <CossAutocompleteList>
              {(item: Item) => <CossAutocompleteItem key={item.value} value={item}>{item.label}</CossAutocompleteItem>}
            </CossAutocompleteList>
          </div>
        </CossAutocomplete>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, autoHighlight: "always", inline: true, items, open: true, value: "" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div.class("w-80 rounded-xl border").children(
              AutocompleteInput(h, autocomplete).attr("aria-label", "Search"),
              AutocompleteList(h, autocomplete, {
                children: autocomplete.items.map((item) =>
                  AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                )
              })
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[4]: data-combobox-item (absent) is "grape"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[5]: data-combobox-item (absent) is "strawberry"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[6]: data-combobox-item (absent) is "mango"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[7]: data-combobox-item (absent) is "pineapple"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[8]: data-combobox-item (absent) is "kiwi"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[9]: data-combobox-item (absent) is "peach"",
        "div > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[10]: data-combobox-item (absent) is "pear"",
      ]
    `)
  })
})

it("autocompleteFilter matches as useAutocompleteFilter does", () => {
  const texts = ["Crème brûlée", "creme", "Résumé", "resume", "Zürich", "Ångström", "Hello, world", ""]
  const queries = ["", "c", "CREME", "crème", "É", "lée", "zur", "ang", "o, w", "ld", "xyz", "a longer query than any text"]
  for (const options of [{}, { sensitivity: "base" }, { sensitivity: "accent" }, { sensitivity: "variant" }, { locale: "sv" }] as const) {
    const port = autocompleteFilter(options)
    const reference = useAutocompleteFilter(options)
    for (const method of ["contains", "startsWith", "endsWith"] as const) {
      for (const text of texts) {
        for (const query of queries) {
          expect([options, method, text, query, port[method](text, query)])
            .toEqual([options, method, text, query, reference[method](text, query)])
        }
      }
    }
  }
})

describe("autocomplete inside a styled ancestor", () => {
  it("the popup takes none of its text styles", async () => {
    const result = await parity({
      reference: (
        <div className="flex h-[45rem] items-center px-96">
          <CossAutocomplete items={items} limit={3} open>
            <CossAutocompleteInput aria-label="Search items" />
            <CossAutocompletePopup>
              Plain text
              <CossAutocompleteEmpty>No items found.</CossAutocompleteEmpty>
              <CossAutocompleteList>
                {(item: Item) => <CossAutocompleteItem key={item.value} value={item}>{item.label}</CossAutocompleteItem>}
              </CossAutocompleteList>
              <CossAutocompleteStatus>3 shown</CossAutocompleteStatus>
            </CossAutocompletePopup>
          </CossAutocomplete>
        </div>
      ),
      effect: (h) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, open: true, items, limit: 3, value: "" },
          onEmit: ignore,
          view: (autocomplete) =>
            h.div.class(styledAncestor).children(
              h.div.class("flex h-[45rem] items-center px-96").children(
                AutocompleteInput(h, autocomplete).attr("aria-label", "Search items"),
                AutocompletePopup(h, autocomplete)?.children(
                  "Plain text",
                  AutocompleteEmpty(h, autocomplete).children("No items found."),
                  AutocompleteList(h, autocomplete, {
                    children: autocomplete.items.map((item) =>
                      AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)
                    )
                  }),
                  AutocompleteStatus(h, autocomplete).children("3 shown")
                )
              )
            )
        }),
      interact: unmarked,
      // The box around the popup is what a plain element of the positioner is.
      scope: ["[data-slot=autocomplete-positioner] > span"],
      remove
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "effect only: <span data-combobox-inside="…" role="button" aria-label="Dismiss"> (removed by "[data-slot=autocomplete-positioner] [role=button][aria-label=Dismiss]")",
        "div[2] > autocomplete-positioner > span > autocomplete-popup: id (absent) is "(generated)"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[1]: data-combobox-item (absent) is "apple"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[2]: data-combobox-item (absent) is "banana"",
        "div[2] > autocomplete-positioner > span > autocomplete-popup > div > scroll-area-viewport > scroll-area-content > autocomplete-list > autocomplete-item[3]: data-combobox-item (absent) is "orange"",
      ]
    `)
  })
})
