import { ChevronsUpDownIcon, SearchIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  comboboxDefaults,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  type ComboboxInputOptions,
  ComboboxItem,
  ComboboxList,
  type ComboboxParts,
  ComboboxPopup,
  ComboboxRow,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue
} from "#ui/combobox"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { SelectButton } from "#ui/select"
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
  ComboboxValue as CossComboboxValue
} from "@coss/ui/components/combobox"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { SelectButton as CossSelectButton } from "@coss/ui/components/select"
import type { Html } from "effect/ui/html"
import { Combobox, type ComboboxProps, Field } from "effect/ui/kit"
import { ChevronsUpDownIcon as CossChevronsUpDownIcon, SearchIcon as CossSearchIcon } from "lucide-react"
import { type ComponentProps, Fragment } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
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

// A styled heading, cell or addon around the combobox: none of it may reach the popup.
const styledAncestor =
  "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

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
  combobox.items.map((item) => ComboboxItem(h, combobox, { class: itemClass, value: item.value }).children(item.label))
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
            ComboboxPopup(h, combobox).children(ComboboxEmpty(h, combobox).children("No items found."))
          )
      }),
    interact: c.interact
  })

interface PopupCase {
  readonly items?: ReadonlyArray<Item>
  /** coss's `ComboboxPopup` props. */
  readonly popup?: ComponentProps<typeof CossComboboxPopup>
  readonly popupClass?: string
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
          <CossComboboxPopup {...c.popup} className={c.popupClass}>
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
            ComboboxPopup(h, combobox, { class: c.popupClass }).children(
              ComboboxEmpty(h, combobox, { class: c.parts?.empty }).children("No items found."),
              ComboboxList(h, combobox, { class: c.parts?.list, children: drawItems(h, combobox, c.itemClass) })
            )
          )
      }),
    interact: c.interact
  })

const inputOf = (body: HTMLElement) => body.querySelector<HTMLInputElement>("[data-slot=combobox-input]")!

describe("combobox input", () => {
  const same = (name: string, c: InputCase) =>
    it(name, async () => {
      const result = await inputCase({
        ...c,
        reference: { showTrigger: false, ...c.reference },
        effect: (h) => ({ showTrigger: false, ...c.effect?.(h) })
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })

  it("default, with its trigger", async () => {
    const result = await inputCase({})
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("small, with its trigger", async () => {
    const result = await inputCase({ reference: { size: "sm" }, effect: () => ({ size: "sm" }) })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
  })
  // As coss's team picker, which lists what is selected under the input.
  same("several values, with the input alone", {
    root: { defaultValue: [apple, grape], multiple: true, name: "items" },
    props: { multiple: true, name: "items", value: ["apple", "grape"] }
  })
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("trigger, hovered", async () => {
    const result = await inputCase({
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=combobox-trigger]")!)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
    await userEvent.unhover(document.body)
  })

  it("trigger and clear button: the clear button takes the trigger's place", async () => {
    const result = await inputCase({
      reference: { showClear: true },
      effect: () => ({ showClear: true }),
      root: { defaultValue: apple },
      props: { inputValue: "Apple", value: "apple" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("trigger and clear button, small, named and required", async () => {
    const result = await inputCase({
      reference: { showClear: true, size: "sm" },
      effect: () => ({ showClear: true, size: "sm" }),
      root: { defaultValue: apple, name: "item", required: true },
      props: { inputValue: "Apple", name: "item", required: true, value: "apple" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("trigger and clear button with nothing selected: the trigger", async () => {
    const result = await inputCase({ reference: { showClear: true }, effect: () => ({ showClear: true }) })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        })
    })

  it("in a field", async () => {
    const result = await fieldCase(false, false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in an invalid field", async () => {
    const result = await fieldCase(true, false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in an invalid field with a description, with a trigger", async () => {
    const result = await fieldCase(true, false, true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in a disabled field", async () => {
    const result = await fieldCase(false, true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
              Button(h, { element: ComboboxTrigger(h, combobox), class: "px-2", variant: "outline" }).children(
                "Browse"
              ),
              ComboboxTrigger(h, combobox).children("Plain"),
              ComboboxClear(h, combobox, { class: "px-1" })?.children("Clear")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

describe("combobox popup", () => {
  it("open: every item", async () => {
    const result = await popupCase()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const bottom = "flex h-[45rem] items-end px-96"
  const withDisabled = items.map((item) => ({ ...item, disabled: item.value === "banana" }))
  it("a selected item has a check mark", async () => {
    const result = await popupCase({
      root: { defaultValue: banana },
      props: { inputValue: "Banana", value: "banana" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("no match: the empty message", async () => {
    const result = await popupCase({ root: { inputValue: "zzz" }, props: { inputValue: "zzz" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("above", async () => {
    const result = await popupCase({ popup: { side: "top" }, props: { side: "top" }, frame: bottom })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("above, end", async () => {
    const result = await popupCase({
      popup: { align: "end", side: "top" },
      props: { align: "end", side: "top" },
      frame: bottom
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("below, center", async () => {
    const result = await popupCase({ popup: { align: "center" }, props: { align: "center" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("below, end, wider than the input", async () => {
    const result = await popupCase({
      popup: { align: "end" },
      popupClass: "w-[40rem]",
      props: { align: "end" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("left", async () => {
    const result = await popupCase({ popup: { side: "left" }, props: { side: "left" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("right, center", async () => {
    const result = await popupCase({
      popup: { align: "center", side: "right" },
      props: { align: "center", side: "right" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("offsets", async () => {
    const result = await popupCase({
      popup: { alignOffset: 12, sideOffset: 16 },
      props: { alignOffset: 12, sideOffset: 16 }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("flips above when there is no room below", async () => {
    const result = await popupCase({ frame: bottom })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a long list scrolls", async () => {
    const result = await popupCase({
      items: manyItems
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a limit", async () => {
    const result = await popupCase({ items: manyItems, root: { limit: 7 }, props: { limit: 7 } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a disabled item", async () => {
    const result = await popupCase({ items: withDisabled })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("classes on every part", async () => {
    const result = await popupCase({
      itemClass: "gap-4 px-4",
      parts: { list: "gap-2", empty: "py-6" },
      popupClass: "rounded-xl"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the message's class, with no match", async () => {
    const result = await popupCase({
      parts: { list: "gap-2", empty: "py-6" },
      root: { inputValue: "zzz" },
      props: { inputValue: "zzz" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        <div>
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
        </div>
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
              ComboboxPopup(h, combobox).children(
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
        })
    })

  it("groups with labels and separators", async () => {
    const result = await groupCase(true, {})
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("groups without separators, with classes", async () => {
    const result = await groupCase(false, { group: "pb-2", label: "py-3" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("rows of a grid, with a status", async () => {
    const rows = [["1", "2", "3"], ["4", "5", "6"]]
    const result = await parity({
      reference: (
        <div>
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
        </div>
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
              ComboboxPopup(h, combobox).children(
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
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // While the popup is open, the reference has a hidden node between the addon and the input, so the addon's
  // `has-[+[data-size=sm]]` stops applying.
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
              ComboboxPopup(h, combobox).children(
                ComboboxList(h, combobox, {
                  children: combobox.items.map((item) =>
                    ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                  )
                })
              )
            )
        })
    })

  it("open, small, with a start addon", async () => {
    const result = await openInput("sm")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, default size, with a start addon", async () => {
    const result = await openInput("default")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, large, with a start addon", async () => {
    const result = await openInput("lg")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open with its trigger and a clear button", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossCombobox defaultValue={apple} items={items} open>
            <CossComboboxInput showClear />
            <CossComboboxPopup>
              <CossComboboxList>{cossItem}</CossComboboxList>
            </CossComboboxPopup>
          </CossCombobox>
        </div>
      ),
      effect: (h) =>
        Combobox(h, {
          props: { ...comboboxDefaults, items, inputValue: "Apple", open: true, value: "apple" },
          onEmit: ignore,
          view: (combobox) =>
            h.div(
              ComboboxInput(h, combobox, { showClear: true }),
              ComboboxPopup(h, combobox).children(ComboboxList(h, combobox, { children: drawItems(h, combobox) }))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
              ComboboxPopup(h, combobox).children(
                ComboboxEmpty(h, combobox).children("No items found."),
                ComboboxList(h, combobox, { children: drawItems(h, combobox) })
              )
            )
        }),
      interact: c.interact
    })

  it("two chips", async () => {
    const result = await chipsCase({ selected: [apple, strawberry] })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("none", async () => {
    const result = await chipsCase({ selected: [] })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("small", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], size: "sm" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("small, none", async () => {
    const result = await chipsCase({ selected: [], size: "sm" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("large", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], size: "lg" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a native size", async () => {
    const result = await chipsCase({ selected: [apple], size: 6 })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("start addon", async () => {
    const result = await chipsCase({ selected: [apple, grape], addon: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("start addon, none", async () => {
    const result = await chipsCase({ selected: [], addon: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("start addon, small", async () => {
    const result = await chipsCase({ selected: [apple, grape], addon: true, size: "sm" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("start addon, small, none", async () => {
    const result = await chipsCase({ selected: [], addon: true, size: "sm" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("start addon, large", async () => {
    const result = await chipsCase({ selected: [apple, grape], addon: true, size: "lg" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("chips wrap", async () => {
    const result = await chipsCase({ selected: items, width: "w-64 p-4" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      disabled: true
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("read-only", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], readOnly: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("invalid", async () => {
    const result = await chipsCase({ selected: [apple], invalid: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("invalid and focused", async () => {
    const result = await chipsCase({
      selected: [apple],
      invalid: true,
      interact: async (body) => body.querySelector<HTMLElement>("[data-slot=combobox-chips-input]")!.focus()
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("focused", async () => {
    const result = await chipsCase({
      selected: [apple],
      interact: async (body) => body.querySelector<HTMLElement>("[data-slot=combobox-chips-input]")!.focus()
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named and required: the hidden inputs change nothing", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      form: { name: "items", required: true }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named, none, with an addon", async () => {
    const result = await chipsCase({ selected: [], addon: true, form: { name: "items", required: false } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named, small, with an addon and chips that wrap", async () => {
    const result = await chipsCase({
      selected: items,
      addon: true,
      form: { name: "items", required: false },
      size: "sm",
      width: "w-56 p-4"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("focused and open, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    try {
      const result = await chipsCase({
        selected: [apple, strawberry],
        open: true,
        interact: async (body) => body.querySelector<HTMLElement>("[data-slot=combobox-chips-input]")!.focus()
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    } finally {
      document.documentElement.classList.remove("dark")
    }
  })

  it("invalid, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    try {
      const result = await chipsCase({ selected: [apple], invalid: true })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    } finally {
      document.documentElement.classList.remove("dark")
    }
  })

  it("classes on every part", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      chipClass: "flex rounded-full bg-muted px-2",
      chipsClass: "gap-2 rounded-xl",
      inputClass: "min-w-24 text-sm",
      removeClass: "px-3"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
                      ComboboxChip(h, combobox, { value: item.value }).attr("aria-label", item.label).children(
                        item.label
                      )
                    ),
                    ComboboxChipsInput(h, combobox, { element: field.control(h.input) }).attr(
                      "placeholder",
                      combobox.selectedItems.length > 0 ? undefined : "Select items…"
                    )
                  ),
                  FieldError(h, field)?.children("Please select at least one item.")
                )
            })
        })
    })

  it("in a field, none", async () => {
    const result = await chipsFieldCase([], false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in a field, two chips", async () => {
    const result = await chipsFieldCase([apple, strawberry], false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in an invalid field, none", async () => {
    const result = await chipsFieldCase([], true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in an invalid field, two chips", async () => {
    const result = await chipsFieldCase([apple, strawberry], true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, small and named", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      form: { name: "items", required: true },
      open: true,
      size: "sm"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open: placed against the frame around the chips", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], open: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, with an addon and a padding of the input's own", async () => {
    const result = await chipsCase({ selected: [apple, strawberry], addon: true, inputClass: "ps-6", open: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a remove button, hovered", async () => {
    const result = await chipsCase({
      selected: [apple, strawberry],
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=combobox-chip-remove]")!)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, inside a styled ancestor", async () => {
    const result = await chipsCase({ selected: [apple], open: true, width: `w-80 p-4 ${styledAncestor}` })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    readonly around?: string
  }
  const pickerCase = (c: PickerCase) =>
    parity({
      reference: (
        <div className={`w-80 p-4 ${c.around ?? ""}`}>
          <CossCombobox
            defaultValue={(c.multiple ?? c.value ?? null) as never}
            disabled={c.disabled}
            items={items}
            multiple={c.multiple !== undefined}
            open={c.open}
            {...c.form}
          >
            {c.look === "plain"
              ? (
                <CossComboboxTrigger>
                  <CossComboboxValue />
                </CossComboboxTrigger>
              )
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
            placeholder: c.look === "select" ? "Select a fruit" : undefined,
            value: c.multiple?.map((item) => item.value) ?? c.value?.value ?? null
          },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class(`w-80 p-4 ${c.around ?? ""}`).children(
              c.look === "plain"
                ? ComboboxTrigger(h, combobox).children(ComboboxValue(h, combobox))
                : c.look === "button"
                ? Button(h, {
                  class: "w-full justify-between font-normal",
                  element: ComboboxTrigger(h, combobox),
                  variant: "outline"
                }).children(ComboboxValue(h, combobox), ChevronsUpDownIcon(h, { class: "-me-1!" }))
                : SelectButton(h, { element: ComboboxTrigger(h, combobox) }).children(
                  ComboboxValue(h, combobox)
                ),
              ComboboxPopup(h, combobox).attr("aria-label", "Select a fruit").children(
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
        })
    })

  it("a button that shows the value", async () => {
    const result = await pickerCase({ look: "button", open: false, value: apple })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a select button with its placeholder", async () => {
    const result = await pickerCase({ look: "select", open: false })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a select button with a value, disabled", async () => {
    const result = await pickerCase({ disabled: true, look: "select", open: false, value: banana })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a select button with several values", async () => {
    const result = await pickerCase({ look: "select", multiple: [apple, banana], open: false })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open", async () => {
    const result = await pickerCase({ look: "button", open: true, value: apple })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, inside a styled ancestor", async () => {
    const result = await pickerCase({ around: styledAncestor, look: "button", open: true, value: apple })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    try {
      const result = await pickerCase({ look: "select", multiple: [apple, banana], open: true })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    } finally {
      document.documentElement.classList.remove("dark")
    }
  })

  it("open, from a select button", async () => {
    const result = await pickerCase({ look: "select", open: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named, without a look", async () => {
    const result = await pickerCase({ form: { name: "item" }, look: "plain", open: false, value: apple })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named and required, as a button", async () => {
    const result = await pickerCase({
      form: { name: "item", required: true },
      look: "button",
      open: false,
      value: apple
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("required, as a select button with its placeholder", async () => {
    const result = await pickerCase({ form: { required: true }, look: "select", open: false })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named, as a select button with several values", async () => {
    const result = await pickerCase({
      form: { name: "items", required: true },
      look: "select",
      multiple: [apple, banana],
      open: false
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("named and required, open", async () => {
    const result = await pickerCase({
      form: { name: "item", required: true },
      look: "select",
      open: true,
      value: apple
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
                placeholder: "Select a fruit",
                required: true,
                value: null
              },
              onEmit: ignore,
              view: (combobox) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Fruit"),
                  SelectButton(h, { element: ComboboxTrigger(h, combobox, { element: field.control(h.button) }) })
                    .children(ComboboxValue(h, combobox)),
                  FieldError(h, field)?.children("Please select a fruit.")
                )
            })
        })
    })

  it("in a field", async () => {
    const result = await fieldPickerCase(false, false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
  it("in an invalid field", async () => {
    const result = await fieldPickerCase(true, false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
  it("in a disabled field", async () => {
    const result = await fieldPickerCase(false, true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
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
  expect(result.pixels).toEqual([])
  expect(result.rendered).toEqual([])
})

describe("combobox inside a styled ancestor", () => {
  it("the popup takes none of its text styles", async () => {
    const result = await parity({
      reference: (
        <div className={`flex h-[45rem] items-center px-96 ${styledAncestor}`}>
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
          props: { ...comboboxDefaults, open: true, items, limit: 3, inputValue: "Apple", value: "apple" },
          onEmit: ignore,
          view: (combobox) =>
            h.div.class(`flex h-[45rem] items-center px-96 ${styledAncestor}`).children(
              ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Select an item"),
              ComboboxPopup(h, combobox).children(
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
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

describe("combobox in the dark theme", () => {
  beforeEach(() => document.documentElement.classList.add("dark"))
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("closed, with an addon, a trigger and a value to clear", async () => {
    const result = await inputCase({
      reference: { showClear: true, startAddon: <CossSearchIcon /> },
      effect: (h) => ({ showClear: true, startAddon: SearchIcon(h) }),
      root: { defaultValue: apple },
      props: { inputValue: "Apple", value: "apple" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, with a selected item", async () => {
    const result = await popupCase({ root: { defaultValue: banana }, props: { inputValue: "Banana", value: "banana" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
