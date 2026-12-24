import { type Effect, Layer, Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Menu, Popover, Select, Tooltip } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import { Input } from "#ui/input"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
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
      props: { ...selectDefaults, items: protocols, name: "protocol", open: model.protocols, value: model.protocol },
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
                    SelectPopup(h, select)?.children(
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
                    TooltipPopup(h, tooltip)?.children("Go"),
                    GroupSeparator(h),
                    Button(h, { element: MenuTrigger(h, menu), size: "icon", variant: "outline" })
                      .attr("aria-label", "More")
                      .children(PlusIcon(h)),
                    MenuPopup(h, menu)?.children(MenuItem(h, menu, { value: "copy" }).children("Copy"))
                  ),
                  h.output.children(model.picked)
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
    await expect.poll(() => slot("menu-popup")).not.toBeNull()
    expect(joined()).toEqual(closed)
    // Its place is measured once it shows.
    await expect.poll(() =>
      Math.round(slot("menu-popup")!.getBoundingClientRect().top - named("More").getBoundingClientRect().bottom)
    ).toBe(4)

    await userEvent.click(slot("menu-item")!)
    await expect.poll(() => slot("menu-popup")).toBeNull()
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
    await expect.poll(() => slot("tooltip-popup")).not.toBeNull()
    expect(joined()).toEqual(closed)
    await userEvent.unhover(named("Go"))
    await expect.poll(() => slot("tooltip-popup")).toBeNull()
    expect(address()).toBe(input)
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe("coss")
  })

  it("joins a named select, lights the separator after its focused trigger, and submits what is picked", async () => {
    mounted = await mount(AddressBar)
    const input = address()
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
    await expect.poll(() => slot("select-popup")).not.toBeNull()
    const separators = Array.from(document.querySelectorAll("[data-slot=group] > [data-slot=separator]"))
    expect(separators[0]).toBe(next)
    expect(address()).toBe(input)
    await userEvent.click(document.querySelectorAll("[data-slot=select-item]")[1]!)
    await expect.poll(() => slot("select-popup")).toBeNull()
    await expect.poll(() => trigger.textContent).toContain("http://")
    const data = new FormData(document.querySelector("form")!)
    expect([data.getAll("protocol"), data.get("address")]).toEqual([["http"], ""])
  })
})

const BarMessage = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  RequestedNote: { open: Schema.Boolean },
  RequestedHint: { open: Schema.Boolean },
  UpdatedTitle: { value: Schema.String }
})

/** Both popups written after the last control, and a tooltip on the control before the input. */
const PopupsTogether = Html.component({
  name: "PopupsTogether",
  model: Schema.Struct({ menu: Schema.Boolean, note: Schema.Boolean, hint: Schema.Boolean, title: Schema.String }),
  message: BarMessage
}).make({
  init: () => ({ menu: false, note: false, hint: false, title: "" }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ menu: () => open }),
    RequestedNote: ($, { open }) => $.evolve({ note: () => open }),
    RequestedHint: ($, { open }) => $.evolve({ hint: () => open }),
    UpdatedTitle: ($, { value }) => $.evolve({ title: () => value })
  },
  view: (h, model) =>
    h.div.class("p-8").children(
      h.button.class("open-both").on("click", BarMessage.RequestedNote({ open: true })).children("Both"),
      h.button.class("close-both").on("click", BarMessage.RequestedNote({ open: false })).children("Neither"),
      Tooltip(h, {
        props: { ...tooltipDefaults, delay: 0, open: model.hint },
        onEmit: {
          RequestedClose: () => BarMessage.RequestedHint({ open: false }),
          RequestedOpen: () => BarMessage.RequestedHint({ open: true })
        },
        view: (tooltip) =>
          Menu(h, {
            // The menu stays open while the note is, to have both in the page at once.
            props: { ...menuDefaults, items: [{ label: "Copy", value: "copy" }], open: model.menu || model.note, modal: false },
            onEmit: {
              Highlighted: () => undefined,
              Picked: () => undefined,
              RequestedClose: () => BarMessage.RequestedMenu({ open: false }),
              RequestedOpen: () => BarMessage.RequestedMenu({ open: true }),
              RequestedQuery: () => undefined,
              Settled: () => undefined
            },
            view: (menu) =>
              Popover(h, {
                props: { ...popoverDefaults, open: model.note },
                onEmit: {
                  RequestedClose: () => undefined,
                  RequestedOpen: () => BarMessage.RequestedNote({ open: true }),
                  Settled: () => undefined
                },
                view: (popover) =>
                  Group(h).children(
                    Button(h, { element: TooltipTrigger(h, tooltip), size: "icon", variant: "outline" })
                      .attr("aria-label", "Hint")
                      .children(PlusIcon(h)),
                    TooltipPopup(h, tooltip)?.children("Hint"),
                    GroupSeparator(h),
                    Input(h, {
                      props: { value: model.title },
                      onUpdate: ({ value }) => BarMessage.UpdatedTitle({ value })
                    }).attrs({ "aria-label": "Title", name: "address", type: "text" }),
                    GroupSeparator(h),
                    Button(h, { element: MenuTrigger(h, menu), size: "icon", variant: "outline" })
                      .attr("aria-label", "More")
                      .children(PlusIcon(h)),
                    GroupSeparator(h),
                    Button(h, { element: PopoverTrigger(h, popover), size: "icon", variant: "outline" })
                      .attr("aria-label", "Note")
                      .children(PlusIcon(h)),
                    MenuPopup(h, menu)?.children(MenuItem(h, menu, { value: "copy" }).children("Copy")),
                    PopoverPopup(h, popover)?.children("Note")
                  )
              })
          })
      })
    )
})

describe("a group whose popups are written together", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
  const title = () => document.querySelector<HTMLInputElement>("[aria-label=Title]")!

  it("shows two popups at once, each beside its own trigger", async () => {
    mounted = await mount(PopupsTogether)
    const input = title()
    await userEvent.click(document.querySelector(".open-both")!)
    await expect.poll(() => slot("menu-popup")).not.toBeNull()
    await expect.poll(() => slot("popover-popup")).not.toBeNull()
    await expect.poll(() => slot("menu-popup")!.getBoundingClientRect().height).toBeGreaterThan(0)
    await expect.poll(() => slot("popover-popup")!.getBoundingClientRect().height).toBeGreaterThan(0)
    // As in the page of the design: each popup's box right after its trigger.
    expect(slot("menu-trigger")!.nextElementSibling!.contains(slot("menu-popup"))).toBe(true)
    expect(slot("popover-trigger")!.nextElementSibling!.contains(slot("popover-popup"))).toBe(true)
    expect(title()).toBe(input)
  })

  it("moves no popup while it closes", async () => {
    mounted = await mount(PopupsTogether, {}, { motion: true })
    const closing = (name: string) => slot(name)?.hasAttribute("data-ending-style") === true
    await userEvent.click(document.querySelector(".open-both")!)
    await expect.poll(() => slot("menu-popup")).not.toBeNull()
    await expect.poll(() => slot("popover-popup")).not.toBeNull()
    const boxes = [slot("menu-trigger")!.nextElementSibling, slot("popover-trigger")!.nextElementSibling]

    let closed = false
    const gone: Array<Node> = []
    const added: Array<Node> = []
    const observer = new MutationObserver((records) => {
      closed ||= closing("menu-popup") || closing("popover-popup")
      for (const record of records) {
        if (record.target !== document.querySelector("[data-slot=group]")) continue
        gone.push(...record.removedNodes)
        added.push(...record.addedNodes)
      }
    })
    observer.observe(document.querySelector("[data-slot=group]")!, { attributes: true, childList: true, subtree: true })
    // Without a pointer, so that no popup asks to close by itself.
    document.querySelector<HTMLElement>(".close-both")!.click()
    await expect.poll(() => slot("menu-popup")).toBeNull()
    await expect.poll(() => slot("popover-popup")).toBeNull()
    observer.disconnect()
    expect(closed).toBe(true)
    expect(added).toEqual([])
    expect(new Set(gone)).toEqual(new Set(boxes))
    expect(gone).toHaveLength(2)
  })

  it("keeps the input after a tooltip, its focus and its lit separator while the tooltip comes and goes", async () => {
    mounted = await mount(PopupsTogether)
    const input = title()
    await userEvent.click(input)
    await userEvent.keyboard("coss")
    await expect.poll(() => input.value).toBe("coss")
    const separator = slot("separator")!
    const lit = getComputedStyle(separator).backgroundColor
    await userEvent.hover(document.querySelector("[aria-label=Hint]")!)
    await expect.poll(() => slot("tooltip-popup")).not.toBeNull()
    expect(slot("separator")).toBe(separator)
    expect(getComputedStyle(separator).backgroundColor).toBe(lit)
    expect(title()).toBe(input)
    expect(document.activeElement).toBe(input)
    await userEvent.unhover(document.querySelector("[aria-label=Hint]")!)
    await expect.poll(() => slot("tooltip-popup")).toBeNull()
    expect(title()).toBe(input)
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe("coss")
  })
})

const ToolsMessage = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  RemovedTool: {},
  SwappedTools: {}
})

const many = [{ label: "One", value: "one" }, { label: "Two", value: "two" }]

/** Children of the caller's own: keyed buttons, a plain element around a menu, two selects of several values. */
const Tools = Html.component({
  name: "Tools",
  model: Schema.Struct({ menu: Schema.Boolean, tools: Schema.Array(Schema.String) }),
  message: ToolsMessage
}).make({
  init: () => ({ menu: false, tools: ["Cut", "Copy", "Paste"] }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ menu: () => open }),
    RemovedTool: ($) => $.evolve({ tools: (tools) => tools.slice(1) }),
    SwappedTools: ($) => $.evolve({ tools: (tools) => tools.toReversed() })
  },
  view: (h, model) => {
    const several = (name: string, draw: (trigger: View.Content<typeof ToolsMessage.Type>) => View.Content<typeof ToolsMessage.Type>) =>
      Select(h, {
        key: name,
        props: { ...selectDefaults, items: many, multiple: true, name, open: false, value: ["one", "two"] },
        onEmit: () => undefined,
        view: (select) =>
          draw(SelectTrigger(h, select, { class: "w-fit min-w-none" }).attr("aria-label", name).children(SelectValue(h, select)))
      })
    return h.form.class("p-8").children(
      h.button.attr("type", "button").class("swap").on("click", ToolsMessage.SwappedTools()).children("Swap"),
      h.button.attr("type", "button").class("remove").on("click", ToolsMessage.RemovedTool()).children("Remove"),
      Menu(h, {
        props: { ...menuDefaults, items: [{ label: "Copy", value: "copy" }], modal: false, open: model.menu },
        onEmit: {
          Highlighted: () => undefined,
          Picked: () => undefined,
          RequestedClose: () => ToolsMessage.RequestedMenu({ open: false }),
          RequestedOpen: () => ToolsMessage.RequestedMenu({ open: true }),
          RequestedQuery: () => undefined,
          Settled: () => undefined
        },
        view: (menu) =>
          several("rows", (rows) =>
            several("columns", (columns) =>
              Group(h).children(
                model.tools.map((tool) =>
                  Button(h, { variant: "outline" }).key(tool).attr("aria-label", tool).children(tool)
                ),
                h.div.class("plain").children(
                  Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).attr("aria-label", "More").children("More"),
                  MenuPopup(h, menu)?.children(MenuItem(h, menu, { value: "copy" }).children("Copy"))
                ),
                rows,
                columns
              )))
      })
    )
  }
})

describe("a group with children of the caller's own", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const tool = (name: string) => document.querySelector<HTMLElement>(`[data-slot=group] [aria-label=${name}]`)!
  const names = () =>
    Array.from(document.querySelectorAll("[data-slot=group] > [data-slot=button]"), (button) => button.textContent)

  it("keeps each keyed control's element when the list changes", async () => {
    mounted = await mount(Tools)
    const [copy, paste] = [tool("Copy"), tool("Paste")]
    await userEvent.click(document.querySelector(".swap")!)
    await expect.poll(names).toEqual(["Paste", "Copy", "Cut"])
    expect([tool("Copy"), tool("Paste")]).toEqual([copy, paste])
    await userEvent.click(document.querySelector(".remove")!)
    await expect.poll(names).toEqual(["Copy", "Cut"])
    expect(tool("Copy")).toBe(copy)
  })

  it("leaves a plain element around a trigger and its popup as it is", async () => {
    mounted = await mount(Tools)
    const [plain, more] = [document.querySelector(".plain")!, tool("More")]
    await userEvent.click(more)
    await expect.poll(() => document.querySelector("[data-slot=menu-popup]")).not.toBeNull()
    expect(document.querySelector(".plain")).toBe(plain)
    expect(tool("More")).toBe(more)
    expect(plain.parentElement).toBe(document.querySelector("[data-slot=group]"))
    await userEvent.keyboard("{Escape}")
    await expect.poll(() => document.querySelector("[data-slot=menu-popup]")).toBeNull()
    await expect.poll(() => document.activeElement).toBe(more)
  })

  it("submits two selects that have the same values", async () => {
    mounted = await mount(Tools)
    const data = new FormData(document.querySelector("form")!)
    expect([data.getAll("rows"), data.getAll("columns")]).toEqual([["one", "two"], ["one", "two"]])
  })
})

describe("the type of a group", () => {
  type IsAny<T> = 0 extends 1 & T ? true : false

  it("needs no service of its own, so an app with one mounts as any other", () => {
    // Checked by the compiler: `any` here would hide a service nobody provides.
    const requirements = <Msg, R>(_: View.BuilderRef<Msg, R>): IsAny<R> => false as IsAny<R>
    const drawn: { any: false } = { any: false }
    const Probe = Html.component({ name: "Probe", model: Schema.Struct({}), message: Schema.Never }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) => {
        const none: false = requirements(Group(h).children(Button(h).children("A")))
        drawn.any = none
        return Group(h).children(Button(h).children("A"), GroupSeparator(h), Input(h))
      }
    })
    const app = (container: HTMLElement): Effect.Effect<never> =>
      Layer.launch(BrowserHost.mount(Probe, {}, container))
    const appNeedsAny: IsAny<ReturnType<typeof app> extends Effect.Effect<never, never, infer R> ? R : 0> = false
    expect([typeof app, appNeedsAny, drawn.any]).toEqual(["function", false, false])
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
    await expect.poll(() => Array.from(document.querySelectorAll(".item")).map((item) => item.textContent)).toEqual(["Milk"])
    await expect.poll(() => getComputedStyle(separator()).backgroundColor).toBe(idle)
  })
})
