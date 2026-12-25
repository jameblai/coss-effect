import { PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import { Input } from "#ui/input"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, NumberField, Select, Tooltip } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedItemName: { name: Schema.String },
  RequestedAddItem: {}
})

const AddItem = Html.component({
  name: "AddItem",
  model: Schema.Struct({ name: Schema.String, items: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ name: "", items: [] }),
  update: {
    UpdatedItemName: ($, { name }) => $.evolve({ name: () => name }),
    RequestedAddItem: ($) => $.evolve({ items: (items) => [...items, $.model.name], name: () => "" })
  },
  view: (h, model) =>
    h.div.children(
      Group(h).attr("aria-label", "Add item").children(
        Button(h, { size: "icon", variant: "outline", onPress: Message.RequestedAddItem() })
          .attr("aria-label", "Add")
          .children(PlusIcon(h)),
        GroupSeparator(h),
        Input(h, {
          props: { value: model.name },
          onUpdate: ({ value }) => Message.UpdatedItemName({ name: value })
        }).attrs({ "aria-label": "Item name", placeholder: "Enter item name", type: "text" })
      ),
      h.ul.children(model.items.map((item) => h.li.class("item").children(item)))
    )
})

const PopupMessage = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  RequestedProtocols: { open: Schema.Boolean },
  RequestedHint: { open: Schema.Boolean },
  PickedAction: { value: Schema.String },
  PickedProtocol: { value: Schema.String },
  UpdatedAddress: { value: Schema.String }
})

const protocols = [{ label: "https://", value: "https" }, { label: "http://", value: "http" }]

/** A select, an input, a button with a tooltip and a menu's trigger, joined in one form control. */
const AddressBar = Html.component({
  name: "AddressBar",
  model: Schema.Struct({
    menu: Schema.Boolean,
    protocols: Schema.Boolean,
    hint: Schema.Boolean,
    picked: Schema.String,
    protocol: Schema.String,
    address: Schema.String
  }),
  message: PopupMessage
}).make({
  init: () => ({ menu: false, protocols: false, hint: false, picked: "", protocol: "https", address: "" }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ menu: () => open }),
    RequestedProtocols: ($, { open }) => $.evolve({ protocols: () => open }),
    RequestedHint: ($, { open }) => $.evolve({ hint: () => open }),
    PickedAction: ($, { value }) => $.evolve({ picked: () => value }),
    PickedProtocol: ($, { value }) => $.evolve({ protocol: () => value }),
    UpdatedAddress: ($, { value }) => $.evolve({ address: () => value })
  },
  view: (h, model) =>
    Select(h, {
      props: { ...selectDefaults, items: protocols, open: model.protocols, value: model.protocol },
      onEmit: {
        Picked: ({ value }) => PopupMessage.PickedProtocol({ value: String(value) }),
        RequestedClose: () => PopupMessage.RequestedProtocols({ open: false }),
        RequestedOpen: () => PopupMessage.RequestedProtocols({ open: true }),
        Settled: () => undefined
      },
      view: (select) =>
        Tooltip(h, {
          props: { ...tooltipDefaults, delay: 0, open: model.hint },
          onEmit: {
            RequestedClose: () => PopupMessage.RequestedHint({ open: false }),
            RequestedOpen: () => PopupMessage.RequestedHint({ open: true })
          },
          view: (tooltip) =>
            Menu(h, {
              props: { ...menuDefaults, items: [{ label: "Copy", value: "copy" }], open: model.menu },
              onEmit: {
                Highlighted: () => undefined,
                Picked: ({ value }) => PopupMessage.PickedAction({ value: String(value) }),
                RequestedClose: () => PopupMessage.RequestedMenu({ open: false }),
                RequestedOpen: () => PopupMessage.RequestedMenu({ open: true }),
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (menu) =>
                h.form.class("p-8").children(
                  Group(h).attr("aria-label", "Address").children(
                    SelectTrigger(h, select, { class: "w-fit min-w-none" })
                      .attr("aria-label", "Protocol")
                      .children(SelectValue(h, select)),
                    SelectPopup(h, select).children(
                      protocols.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                    ),
                    GroupSeparator(h),
                    Input(h, {
                      props: { value: model.address },
                      onUpdate: ({ value }) => PopupMessage.UpdatedAddress({ value })
                    }).attrs({ "aria-label": "Address", name: "address", type: "text" }),
                    GroupSeparator(h),
                    Button(h, { element: TooltipTrigger(h, tooltip), size: "icon", variant: "outline" })
                      .attr("aria-label", "Go")
                      .children(PlusIcon(h)),
                    TooltipPopup(h, tooltip).children("Go"),
                    GroupSeparator(h),
                    Button(h, { element: MenuTrigger(h, menu), size: "icon", variant: "outline" })
                      .attr("aria-label", "More")
                      .children(PlusIcon(h)),
                    MenuPopup(h, menu).children(MenuItem(h, menu, { value: "copy" }).children("Copy"))
                  ),
                  // A named select wraps itself, and would be no direct child of the group.
                  h.input.attrs({ type: "hidden", name: "protocol", value: model.protocol }),
                  h.output.children(model.picked)
                )
            })
        })
    })
})

/** A round group whose controls each have a `name`, and an open tooltip that sets nothing back. */
const NamedControls = Html.component({
  name: "NamedControls",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Select(h, {
      props: { ...selectDefaults, items: protocols, name: "protocol", open: false, value: "https" },
      onEmit: () => undefined,
      view: (select) =>
        NumberField(h, {
          props: { name: "port", value: 80 },
          onEmit: () => undefined,
          view: (port) =>
            Tooltip(h, {
              props: { ...tooltipDefaults, open: true },
              onEmit: () => undefined,
              view: (tooltip) =>
                h.form.class("p-20").children(
                  Group(h, { class: "[--radius:9999px]" }).children(
                    SelectTrigger(h, select, { class: "w-fit min-w-none" })
                      .attr("aria-label", "Protocol")
                      .children(SelectValue(h, select)),
                    SelectPopup(h, select),
                    GroupSeparator(h),
                    NumberFieldRoot(h, port, { group: true }).children(
                      NumberFieldInput(h, port).attr("aria-label", "Port")
                    ),
                    GroupSeparator(h),
                    Button(h, { element: TooltipTrigger(h, tooltip), size: "icon", variant: "outline" })
                      .attr("aria-label", "Go")
                      .children(PlusIcon(h)),
                    TooltipPopup(h, tooltip).children("Go")
                  )
                )
            })
        })
    })
})

describe("a group with popups", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const group = () => document.querySelector<HTMLElement>("[data-slot=group]")!
  const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
  const shown = (name: string) => slot(name)?.checkVisibility() ?? false
  const named = (name: string) => document.querySelector<HTMLElement>(`[data-slot=group] > [aria-label=${name}]`)!
  const address = () => document.querySelector<HTMLInputElement>("input[name=address]")!
  /** Corners, borders and boxes of the controls: what a popup must not change. */
  const joined = () =>
    Array.from(group().querySelectorAll<HTMLElement>(":scope > [data-slot]")).map((control) => {
      const style = getComputedStyle(control)
      const { height, width, x, y } = control.getBoundingClientRect()
      return [control.dataset.slot, style.borderRadius, style.borderWidth, x, y, width, height].join(" ")
    })

  it("keeps its corners and borders when a menu opens at its end, and closes it with a pick", async () => {
    mounted = await mount(AddressBar)
    const closed = joined()
    expect(getComputedStyle(named("More")).borderStartEndRadius).not.toBe("0px")
    await userEvent.click(named("More"))
    await expect.poll(() => shown("menu-popup")).toBe(true)
    expect(joined()).toEqual(closed)
    // Its place is measured once it shows.
    await expect.poll(() =>
      Math.round(slot("menu-popup")!.getBoundingClientRect().top - named("More").getBoundingClientRect().bottom)
    ).toBe(4)

    await userEvent.click(slot("menu-item")!)
    await expect.poll(() => shown("menu-popup")).toBe(false)
    await expect.poll(() => document.querySelector("output")!.textContent).toBe("copy")
    expect(joined()).toEqual(closed)
  })

  it("keeps its corners and borders, the input and its focus while a tooltip comes and goes beside it", async () => {
    mounted = await mount(AddressBar)
    const input = address()
    await userEvent.click(input)
    await userEvent.keyboard("coss")
    await expect.poll(() => input.value).toBe("coss")
    const closed = joined()
    await userEvent.hover(named("Go"))
    await expect.poll(() => shown("tooltip-popup")).toBe(true)
    expect(joined()).toEqual(closed)
    await userEvent.unhover(named("Go"))
    await expect.poll(() => shown("tooltip-popup")).toBe(false)
    expect(address()).toBe(input)
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe("coss")
  })

  it("joins a select, lights the separator after its focused trigger, and submits what is picked", async () => {
    mounted = await mount(AddressBar)
    const trigger = named("Protocol")
    const next = slot("separator")!
    expect(getComputedStyle(trigger).borderStartEndRadius).toBe("0px")
    const idle = getComputedStyle(next).backgroundColor
    const left = next.getBoundingClientRect().left

    await userEvent.keyboard("{Tab}")
    await expect.poll(() => document.activeElement).toBe(trigger)
    expect(getComputedStyle(next).backgroundColor).not.toBe(idle)
    expect(next.getBoundingClientRect().left).toBe(left - 1)

    await userEvent.keyboard("{ArrowDown}")
    await expect.poll(() => shown("select-popup")).toBe(true)
    await userEvent.click(document.querySelectorAll("[data-slot=select-item]")[1]!)
    await expect.poll(() => shown("select-popup")).toBe(false)
    await expect.poll(() => trigger.textContent).toContain("http://")
    const data = new FormData(document.querySelector("form")!)
    expect([data.getAll("protocol"), data.get("address")]).toEqual([["http"], ""])
  })
})

describe("a group whose controls have a name", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
  const corners = (name: string) => {
    const { borderEndEndRadius, borderStartStartRadius } = getComputedStyle(slot(name))
    return { start: borderStartStartRadius !== "0px", end: borderEndEndRadius !== "0px" }
  }

  it("joins a named number field, and not a named select, which the kit wraps", async () => {
    mounted = await mount(NamedControls)
    expect(corners("number-field")).toEqual({ start: false, end: false })
    // The kit's boxless span around a select with a `name` hides it from the group.
    expect(slot("select-trigger").parentElement).not.toBe(slot("group"))
    expect(corners("select-trigger")).toEqual({ start: true, end: true })
    const data = new FormData(document.querySelector("form")!)
    expect([data.getAll("protocol"), data.getAll("port")]).toEqual([["https"], ["80"]])
  })

  it("hands a variable set on it to a popup drawn in it", async () => {
    mounted = await mount(NamedControls)
    // A tooltip has the theme's small corners. The group's `--radius` makes it a pill.
    expect(Number.parseFloat(getComputedStyle(slot("tooltip-popup")).borderRadius)).toBeGreaterThan(1000)
  })
})

describe("group", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const separator = () => document.querySelector<HTMLElement>("[data-slot=separator]")!
  const button = () => document.querySelector<HTMLElement>("[aria-label=Add]")!
  const input = () => document.querySelector<HTMLInputElement>("input")!

  it("joins its controls into one, the separator between them", async () => {
    mounted = await mount(AddItem)
    const buttonBox = button().getBoundingClientRect()
    const separatorBox = separator().getBoundingClientRect()
    const inputBox = document.querySelector("[data-slot=input-control]")!.getBoundingClientRect()
    expect(separatorBox.width).toBe(1)
    expect(separatorBox.height).toBeGreaterThan(20)
    expect(separatorBox.left).toBeCloseTo(buttonBox.right, 0)
    expect(inputBox.left).toBeCloseTo(separatorBox.right, 0)
    expect(getComputedStyle(button()).borderTopRightRadius).toBe("0px")
    expect(getComputedStyle(button()).borderRightWidth).toBe("0px")
  })

  it("lights the separator while the input beside it has focus, and adds what was typed", async () => {
    mounted = await mount(AddItem)
    const idle = getComputedStyle(separator()).backgroundColor

    await userEvent.click(input())
    await expect.poll(() => getComputedStyle(separator()).backgroundColor).not.toBe(idle)

    await userEvent.keyboard("Milk")
    await expect.poll(() => input().value).toBe("Milk")
    await userEvent.click(button())
    await expect.poll(() => Array.from(document.querySelectorAll(".item")).map((item) => item.textContent)).toEqual([
      "Milk"
    ])
    await expect.poll(() => getComputedStyle(separator()).backgroundColor).toBe(idle)
  })
})
