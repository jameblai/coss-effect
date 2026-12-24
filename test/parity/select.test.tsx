import { DirectionProvider as CossDirectionProvider } from "@base-ui/react/direction-provider"
import {
  Avatar as CossAvatar,
  AvatarFallback as CossAvatarFallback,
  AvatarImage as CossAvatarImage
} from "@coss/ui/components/avatar"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Group as CossGroup, GroupSeparator as CossGroupSeparator } from "@coss/ui/components/group"
import { Input as CossInput } from "@coss/ui/components/input"
import { Popover as CossPopover, PopoverTrigger as CossPopoverTrigger } from "@coss/ui/components/popover"
import {
  Select as CossSelect,
  SelectButton as CossSelectButton,
  SelectContent as CossSelectContent,
  SelectGroup as CossSelectGroup,
  SelectGroupLabel as CossSelectGroupLabel,
  SelectItem as CossSelectItem,
  SelectLabel as CossSelectLabel,
  SelectPopup as CossSelectPopup,
  SelectSeparator as CossSelectSeparator,
  SelectTrigger as CossSelectTrigger,
  selectTriggerIconClassName as cossSelectTriggerIconClassName,
  selectTriggerVariants as cossSelectTriggerVariants,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar, Field, Popover, Select, type SelectProps } from "effect/ui/kit"
import { CableIcon as CossCableIcon, LayersIcon as CossLayersIcon, ZapIcon as CossZapIcon } from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Icon } from "#lib/icons"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Group, GroupSeparator } from "#ui/group"
import { Input } from "#ui/input"
import { PopoverTrigger } from "#ui/popover"
import {
  SelectButton,
  SelectContent,
  selectDefaults,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  type SelectParts,
  SelectPopup,
  SelectSeparator,
  SelectTrigger,
  selectTriggerIconClassName,
  type SelectTriggerSize,
  selectTriggerVariants,
  SelectValue
} from "#ui/select"
import { parity, type ParityOptions, type ParityResult } from "../support/parity.tsx"

const ignore = {
  Picked: () => undefined,
  RequestedClose: () => undefined,
  RequestedOpen: () => undefined,
  Settled: () => undefined
}

type Child = View.Content<never, any>

interface Item {
  readonly value: string
  readonly label: string
  readonly disabled?: boolean
}

const frameworks: ReadonlyArray<Item> = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

/** A select drawn on both sides from one description. */
interface Case {
  readonly items?: ReadonlyArray<Item>
  /** `null` for none. The first item's when left out. */
  readonly value?: string | ReadonlyArray<string> | null
  readonly placeholder?: string
  readonly size?: SelectTriggerSize
  readonly class?: string
  /** Props both `Select.Root` and the kit's `Select` take. */
  readonly root?: { readonly disabled?: boolean; readonly readOnly?: boolean; readonly required?: boolean }
  /** Placement: a prop of the popup in the reference, of the select in the kit. */
  readonly placement?: Pick<
    SelectProps,
    "align" | "alignItemWithTrigger" | "alignOffset" | "side" | "sideOffset"
  >
  readonly popupClass?: string
  readonly itemClass?: string
  /** Attributes of the trigger. An `aria-label` when left out. */
  readonly trigger?: Readonly<Record<string, string>>
  /** Drawn in the trigger, before the value. */
  readonly before?: { readonly coss: ReactNode; readonly effect: (h: Html.H<never>) => Child }
  /** The value, when it isn't the item's label. */
  readonly drawValue?: { readonly coss: ReactNode; readonly effect: (h: Html.H<never>) => ReadonlyArray<Child | string> }
  /** An item's content, when it isn't its label. */
  readonly drawItem?: {
    readonly coss: (item: Item) => ReactNode
    readonly effect: (h: Html.H<never>, item: Item) => ReadonlyArray<Child | string>
  }
  /** The list's content, when it isn't the items one after the other. */
  readonly list?: {
    readonly coss: (item: (item: Item) => ReactNode) => ReactNode
    readonly effect: (h: Html.H<never>, select: SelectParts, item: (item: Item) => Child) => ReadonlyArray<Child>
  }
  /** Draws a `SelectLabel` above the trigger. */
  readonly label?: string
  /** Where the trigger sits: the middle of a tall box, so the popup fits on every side. */
  readonly frame?: string
}

const middle = "mx-auto flex h-[30rem] w-64 items-center"

const Message = UiSchema.TaggedEnum({ Closed: {}, Opened: {} })

const drawReference = (c: Case): ReactNode => {
  const items = c.items ?? frameworks
  const value = c.value === undefined ? items[0]!.value : c.value
  const item = (item: Item) => (
    <CossSelectItem className={c.itemClass} disabled={item.disabled ?? false} key={item.value} value={item.value}>
      {c.drawItem === undefined ? item.label : c.drawItem.coss(item)}
    </CossSelectItem>
  )
  return (
    <div className={c.frame ?? middle}>
      <CossSelect
        defaultValue={value as never}
        items={items as never}
        multiple={Array.isArray(value) as never}
        {...c.root}
      >
        {c.label !== undefined && <CossSelectLabel>{c.label}</CossSelectLabel>}
        <CossSelectTrigger className={c.class} size={c.size} {...triggerAttributes(c)}>
          {c.before?.coss}
          <CossSelectValue placeholder={c.placeholder}>{c.drawValue?.coss as never}</CossSelectValue>
        </CossSelectTrigger>
        <CossSelectPopup className={c.popupClass} {...c.placement as object}>
          {c.list === undefined ? items.map(item) : c.list.coss(item)}
        </CossSelectPopup>
      </CossSelect>
    </div>
  )
}

const triggerAttributes = (c: Case): Readonly<Record<string, string>> =>
  c.trigger ?? (c.label === undefined ? { "aria-label": "Select framework" } : {})

// The case the effect side draws: a component of its own keeps the open state, as the reference does.
let drawn: Case = {}

const Drawn = Html.component({
  name: "Drawn",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: {
    Closed: ($) => $.evolve({ open: false }),
    Opened: ($) => $.evolve({ open: true })
  },
  view: (html, model) => {
    const h = html as unknown as Html.H<never>
    const c = drawn
    const items = c.items ?? frameworks
    const value = c.value === undefined ? items[0]!.value : c.value
    return Select(html, {
      props: {
        ...selectDefaults,
        open: model.open,
        items: items as Array<Item>,
        value: value as string | null,
        multiple: Array.isArray(value),
        ...(c.placeholder === undefined ? {} : { placeholder: c.placeholder }),
        ...c.root,
        ...c.placement
      },
      onEmit: {
        Picked: () => undefined,
        RequestedClose: () => Message.Closed(),
        RequestedOpen: () => Message.Opened(),
        Settled: () => undefined
      },
      view: (select) => {
        const item = (item: Item): Child =>
          SelectItem(h, select, { class: c.itemClass, value: item.value }).children(
            ...(c.drawItem === undefined ? [item.label] : c.drawItem.effect(h, item))
          )
        return h.div.class(c.frame ?? middle).children(
          c.label !== undefined && SelectLabel(h, select).children(c.label),
          SelectTrigger(h, select, { class: c.class, size: c.size }).attrs(triggerAttributes(c)).children(
            c.before?.effect(h),
            SelectValue(h, select).children(...(c.drawValue?.effect(h) ?? []))
          ),
          SelectPopup(h, select, { class: c.popupClass })?.children(
            ...(c.list === undefined ? items.map(item) : c.list.effect(h, select, item))
          )
        )
      }
    })
  }
})

const closedCase = (c: Case, options: Partial<ParityOptions> = {}) => {
  drawn = c
  return parity({ reference: drawReference(c), effect: (h) => Drawn(h, {}), ...options })
}

/**
 * Both popups, opened from the keyboard, so the selected item, or else the
 * first, is highlighted. The reference moves its positioner to the end of
 * <body>, the kit's is a popover in place, with a hidden Dismiss button for
 * screen readers.
 */
const opened = {
  scope: ["[data-slot=select-trigger]", "[data-slot=select-positioner]"],
  remove: { effect: ["[data-slot=select-positioner] > [aria-label=Dismiss]"] },
  interact: async (body: HTMLElement) => {
    body.querySelector<HTMLElement>("[data-slot=select-trigger]")!.focus()
    await userEvent.keyboard("{Enter}")
    await expect.poll(() => body.querySelector("[data-highlighted]")).not.toBeNull()
  }
}

const openCase = (c: Case, then?: () => void | Promise<void>) =>
  closedCase(c, {
    ...opened,
    interact: async (body) => {
      await opened.interact(body)
      await then?.()
    }
  })

const nextEvent = (target: EventTarget, type: string) =>
  new Promise<void>((resolve) => target.addEventListener(type, () => resolve(), { once: true }))

// The list hears of it with the `scroll` event, and draws its arrows from then on.
const scrollList = (top: number) => async () => {
  const list = document.querySelector("[data-slot=select-list]")!
  const scrolled = nextEvent(list, "scroll")
  list.scrollTop = top
  await scrolled
}

const resize = async (width: number, height: number) => {
  // A `resize` event closes a popup that covers its trigger: none may be left for the next one.
  const fits = () => window.innerWidth === width && window.innerHeight === height
  if (fits()) return
  const resized = new Promise<void>((resolve) => {
    const onResize = () => {
      if (!fits()) return
      window.removeEventListener("resize", onResize)
      resolve()
    }
    window.addEventListener("resize", onResize)
  })
  await page.viewport(width, height)
  await resized
}

/**
 * One line for what repeats on every item, on paths cut to the popup. Nothing
 * is left out. The positioner's `inset`, `left`, `top` and `transform` lines
 * are the kit placing it with `left` and `top` where the reference uses a
 * transform from the page's corner: its `box` would be listed if it ended up
 * anywhere else.
 */
const brief = (lines: ReadonlyArray<string>): ReadonlyArray<string> =>
  Array.from(
    new Set(
      lines.map((line) =>
        line
          .replace(/^.*select-positioner(?=[ :])/, "positioner")
          .replace("positioner > select-popup > div > ", "")
          .replaceAll(/select-item\[\d+\]/g, "select-item[n]")
      )
    )
  )

const expectClosed = (result: ParityResult) => {
  expect(result.design).toEqual([])
  expect(result.rendered).toEqual([])
}

const CableIcon = (h: Html.H<never>) =>
  Icon(h, "cable", [
    ["path", { d: "M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z" }],
    ["path", { d: "M17 21v-2" }],
    ["path", { d: "M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10" }],
    ["path", { d: "M21 21v-2" }],
    ["path", { d: "M3 5V3" }],
    ["path", { d: "M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z" }],
    ["path", { d: "M7 5V3" }]
  ])
const LayersIcon = (h: Html.H<never>) =>
  Icon(h, "layers", [
    ["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
    ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
    ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
  ])
const ZapIcon = (h: Html.H<never>) =>
  Icon(h, "zap", [
    ["path", { d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" }]
  ])

afterEach(() => resize(1280, 800))

describe("select trigger", () => {
  for (const size of ["default", "sm", "lg"] as const) {
    for (const value of ["next", null]) {
      it(`${size}, ${value === null ? "with a placeholder" : "with a value"}`, async () => {
        const result = await closedCase({ placeholder: "Select framework", size, value })
        expectClosed(result)
        // The kit marks the value it lines the popup up with.
        expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
      })
    }
  }

  it("on a small screen", async () => {
    await resize(400, 800)
    for (const size of ["default", "sm", "lg"] as const) {
      const result = await closedCase({ size })
      expectClosed(result)
      expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
    }
  })

  it("disabled", async () => {
    const result = await closedCase({ placeholder: "Select framework", root: { disabled: true }, value: null })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("read-only and required", async () => {
    const result = await closedCase({ root: { readOnly: true, required: true } })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > select-trigger: data-required (absent) is """,
        "div > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("invalid", async () => {
    const result = await closedCase({ trigger: { "aria-invalid": "true", "aria-label": "Select framework" } })
    expectClosed(result)
    expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
  })

  it("focused from the keyboard, and invalid", async () => {
    for (const invalid of [{}, { "aria-invalid": "true" }]) {
      const result = await closedCase({ trigger: { "aria-label": "Select framework", ...invalid } }, {
        scope: "[data-slot=select-trigger]",
        interact: async () => {
          await userEvent.tab()
        }
      })
      expectClosed(result)
      expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
    }
  })

  it("with an icon", async () => {
    const result = await closedCase({ before: { coss: <CossCableIcon aria-hidden="true" />, effect: CableIcon } })
    expectClosed(result)
    expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
  })

  it("restyled: a pill, a fitted width, a borderless look", async () => {
    for (
      const className of [
        "[--radius-lg:9999px] [--radius:9999px]",
        "w-fit",
        "border-transparent bg-muted shadow-none before:hidden"
      ]
    ) {
      const result = await closedCase({ class: className })
      expectClosed(result)
      expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
    }
  })

  it("with a label", async () => {
    const result = await closedCase({ frame: "w-64", label: "Fruits" })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("in a field", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <CossSelect items={frameworks as never}>
            <CossSelectLabel>Framework</CossSelectLabel>
            <CossSelectTrigger>
              <CossSelectValue placeholder="Select a framework" />
            </CossSelectTrigger>
          </CossSelect>
          <CossFieldDescription>Pick your favorite.</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true },
          view: (field) =>
            Select(h, {
              props: { ...selectDefaults, items: frameworks as Array<Item>, open: false },
              onEmit: ignore,
              view: (select) =>
                field.focusWithin(FieldRoot(h, field)).children(
                  SelectLabel(h, select).children("Framework"),
                  SelectTrigger(h, select, { element: field.member(h.button) }).children(
                    SelectValue(h, select, { placeholder: "Select a framework" })
                  ),
                  FieldDescription(h, field).children("Pick your favorite.")
                )
            })
        })
    })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("in a group, before an input", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="URL search">
          <CossSelect defaultValue="next" items={frameworks as never}>
            <CossSelectTrigger aria-label="Protocol" className="w-fit min-w-none">
              <CossSelectValue />
            </CossSelectTrigger>
          </CossSelect>
          <CossGroupSeparator />
          <CossInput aria-label="URL" className="flex-1" type="text" />
        </CossGroup>
      ),
      effect: (h) =>
        Select(h, {
          props: { ...selectDefaults, items: frameworks as Array<Item>, open: false, value: "next" },
          onEmit: ignore,
          view: (select) =>
            Group(h).attr("aria-label", "URL search").children(
              SelectTrigger(h, select, { class: "w-fit min-w-none" }).attr("aria-label", "Protocol").children(
                SelectValue(h, select)
              ),
              GroupSeparator(h),
              Input(h, { class: "flex-1" }).attrs({ "aria-label": "URL", type: "text" })
            )
        })
    })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "group > select-trigger > select-value: data-select-value (absent) is """,
        "group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })
})

describe("a select with a name, in a container that styles its children", () => {
  const props = { ...selectDefaults, items: frameworks as Array<Item>, name: "framework", open: false, required: true, value: "next" }

  it("in a field, named by its label", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldLabel>Framework</CossFieldLabel>
          <CossSelect defaultValue="next" items={frameworks as never} name="framework" required>
            <CossSelectTrigger>
              <CossSelectValue />
            </CossSelectTrigger>
          </CossSelect>
          <CossFieldDescription>Pick your favorite.</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true, filled: true, id: "framework" },
          view: (field) =>
            Select(h, {
              props: { ...props, id: "framework" },
              onEmit: ignore,
              view: (select) =>
                field.focusWithin(FieldRoot(h, field)).children(
                  FieldLabel(h, field).children("Framework"),
                  SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                  FieldDescription(h, field).children("Pick your favorite.")
                )
            })
        })
    })
    // The kit's label names the trigger through its `for` alone. The kit's hidden input is inside the button.
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > select-trigger: aria-labelledby "@field-label" is (absent)",
        "field > select-trigger: data-required (absent) is """,
        "field > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("in a group, between two buttons", async () => {
    const result = await parity({
      reference: (
        <CossGroup>
          <CossSelectButton>Before</CossSelectButton>
          <CossGroupSeparator />
          <CossSelect defaultValue="next" items={frameworks as never} name="framework" required>
            <CossSelectTrigger aria-label="Framework">
              <CossSelectValue />
            </CossSelectTrigger>
          </CossSelect>
          <CossGroupSeparator />
          <CossSelectButton>After</CossSelectButton>
        </CossGroup>
      ),
      effect: (h) =>
        Select(h, {
          props,
          onEmit: ignore,
          view: (select) =>
            Group(h).children(
              SelectButton(h).children("Before"),
              GroupSeparator(h),
              SelectTrigger(h, select).attr("aria-label", "Framework").children(SelectValue(h, select)),
              GroupSeparator(h),
              SelectButton(h).children("After")
            )
        })
    })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "group > select-trigger: data-required (absent) is """,
        "group > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("in a column spaced by its children's margins", async () => {
    const result = await parity({
      reference: (
        <div className="flex w-64 flex-col *:mb-4">
          <CossSelect defaultValue="next" items={frameworks as never} name="framework" required>
            <CossSelectTrigger aria-label="Framework">
              <CossSelectValue />
            </CossSelectTrigger>
          </CossSelect>
          <p>After</p>
        </div>
      ),
      effect: (h) =>
        Select(h, {
          props,
          onEmit: ignore,
          view: (select) =>
            h.div.class("flex w-64 flex-col *:mb-4").children(
              SelectTrigger(h, select).attr("aria-label", "Framework").children(SelectValue(h, select)),
              h.p.children("After")
            )
        })
    })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > select-trigger: data-required (absent) is """,
        "div > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })
})

describe("select button", () => {
  it("every size, with a class", async () => {
    for (const size of [undefined, "sm", "lg"] as const) {
      const result = await parity({
        reference: <CossSelectButton aria-label="Pick" className="w-64" size={size}>Options</CossSelectButton>,
        effect: (h) => SelectButton(h, { class: "w-64", size }).attr("aria-label", "Pick").children("Options")
      })
      expectClosed(result)
      expect(result.deviations).toEqual([])
    }
  })

  it("as the trigger of another popup", async () => {
    const result = await parity({
      reference: (
        <CossPopover>
          <CossPopoverTrigger className="mt-2 min-w-20" render={<CossSelectButton size="sm" />}>
            <span data-placeholder="">Select a fruit</span>
          </CossPopoverTrigger>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { sideOffset: 4, open: false },
          onEmit: { RequestedClose: () => undefined, RequestedOpen: () => undefined, Settled: () => undefined },
          view: (popover) =>
            SelectButton(h, { element: PopoverTrigger(h, popover, { class: "mt-2 min-w-20" }), size: "sm" }).children(
              h.span.attr("data-placeholder", "").children("Select a fruit")
            )
        })
    })
    expectClosed(result)
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("exports the same class strings", () => {
    expect(selectTriggerIconClassName).toBe(cossSelectTriggerIconClassName)
    for (const size of ["default", "sm", "lg"] as const) {
      // `cva` joins the classes, `cn` also resolves the conflicts, as every use in the reference does.
      expect(selectTriggerVariants({ size })).toBe(selectTriggerVariants({ class: cossSelectTriggerVariants({ size }) }))
    }
  })
})

describe("select popup over the trigger", () => {
  // What every open case pins: the kit shows the positioner as a popover, so the browser's own look for one is
  // undone inline, places it with `inset`, gives the popup and the items ids to focus them by, and marks the
  // texts it lines up. `overlay` is the browser's, for anything in the top layer.
  it("the first item selected", async () => {
    const result = await openCase({})
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "211px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "211px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("another item selected, and another highlighted", async () => {
    const result = await openCase({ value: "vite" }, () => userEvent.keyboard("{Home}"))
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "183px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "183px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("nothing selected, a small trigger", async () => {
    const result = await openCase({ placeholder: "Select framework", size: "sm", value: null })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "283px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "211px auto auto 485px"",
        "positioner: style left "485px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "211px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("nothing selected, a large trigger", async () => {
    const result = await openCase({ placeholder: "Select framework", size: "lg", value: null })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "211px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "211px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("on a small screen", async () => {
    await resize(400, 800)
    const result = await openCase({ value: "vite" })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "177px auto auto 47px"",
        "positioner: style left "47px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "177px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("groups, labels and separators", async () => {
    const backend = ["Express", "NestJS", "Fastify", "Django"].map((label) => ({ label, value: label.toLowerCase() }))
    const result = await openCase({
      items: [...frameworks, ...backend],
      value: "nestjs",
      list: {
        coss: (item) => (
          <>
            <CossSelectGroup>
              <CossSelectGroupLabel>Frontend</CossSelectGroupLabel>
              {frameworks.map(item)}
            </CossSelectGroup>
            <CossSelectSeparator />
            <CossSelectGroup className="pb-2">
              <CossSelectGroupLabel className="px-4">Backend</CossSelectGroupLabel>
              <CossSelectSeparator className="mx-0" />
              {backend.map(item)}
            </CossSelectGroup>
          </>
        ),
        effect: (h, select, item) => [
          SelectGroup(h, select, { group: "frontend" }).children(
            SelectGroupLabel(h, select, { group: "frontend" }).children("Frontend"),
            frameworks.map(item)
          ),
          SelectSeparator(h, select),
          SelectGroup(h, select, { class: "pb-2", group: "backend" }).children(
            SelectGroupLabel(h, select, { class: "px-4", group: "backend" }).children("Backend"),
            SelectSeparator(h, select, { class: "mx-0" }),
            backend.map(item)
          )
        ]
      }
    })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "29px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "29px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-group[1] > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-group[1] > select-item[n] > div: data-select-item-text (absent) is """,
        "select-list > select-group[2] > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-group[2] > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("an item for no value: `null` in the reference, an empty string in the kit", async () => {
    const countries = (none: string | null) =>
      [{ label: "Select a country", value: none }, { label: "Canada", value: "ca" }] as Array<Item>
    drawn = { items: countries(""), value: "" }
    const result = await parity({
      ...opened,
      reference: drawReference({ items: countries(null), value: null }),
      effect: (h) => Drawn(h, {})
    })
    expect(result.effectHtml).toContain("data-placeholder")
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "211px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "211px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("disabled items", async () => {
    const result = await openCase({
      items: [...frameworks, { disabled: true, label: "Remix (coming soon)", value: "remix" }, { label: "Nuxt", value: "nuxt" }]
    })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "211px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "211px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("items and value with icons", async () => {
    const items = [{ label: "Components", value: "components" }, { label: "Performance", value: "performance" }]
    const cossIcon = (value: string) => (value === "components" ? <CossLayersIcon /> : <CossZapIcon />)
    const effectIcon = (h: Html.H<never>, value: string) => (value === "components" ? LayersIcon(h) : ZapIcon(h))
    const coss = (item: Item) => (
      <span className="flex items-center gap-2">
        {cossIcon(item.value)}
        <span className="truncate">{item.label}</span>
      </span>
    )
    const effect = (h: Html.H<never>, item: Item) => [
      h.span.class("flex items-center gap-2").children(
        effectIcon(h, item.value),
        h.span.class("truncate").children(item.label)
      )
    ]
    const result = await openCase({
      items,
      value: "performance",
      drawItem: { coss, effect },
      drawValue: { coss: coss(items[1]!), effect: (h) => effect(h, items[1]!) }
    })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "183px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "183px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("two-line items in a taller trigger", async () => {
    const items = [
      { label: "Next.js", value: "npx create-next-app" },
      { label: "Vite", value: "npm create vite@latest" },
      { label: "Remix", value: "npx create-remix" }
    ]
    const coss = (item: Item) => (
      <span className="flex flex-col">
        <span className="truncate">{item.label}</span>
        <span className="truncate text-muted-foreground text-xs">{item.value}</span>
      </span>
    )
    const effect = (h: Html.H<never>, item: Item) => [
      h.span.class("flex flex-col").children(
        h.span.class("truncate").children(item.label),
        h.span.class("truncate text-muted-foreground text-xs").children(item.value)
      )
    ]
    const result = await openCase({
      class: "py-1",
      items,
      value: items[2]!.value,
      drawItem: { coss, effect },
      drawValue: { coss: coss(items[2]!), effect: (h) => effect(h, items[2]!) }
    })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "115px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "115px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("avatars, and items with a class", async () => {
    const photo =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg=="
    const users = [{ label: "Jenny Hamilton", value: "JH" }, { label: "Paul Smith", value: "PS" }]
    const coss = (item: Item) => (
      <span className="flex items-center gap-2">
        <CossAvatar>
          <CossAvatarImage alt={item.label} src={photo} />
          <CossAvatarFallback>{item.value}</CossAvatarFallback>
        </CossAvatar>
        <span className="truncate font-medium">{item.label}</span>
      </span>
    )
    const effect = (h: Html.H<never>, item: Item, key = item.value) => [
      h.span.class("flex items-center gap-2").children(
        Avatar(h, {
          key,
          props: { src: photo },
          view: (avatar) =>
            AvatarRoot(h, avatar).children(
              AvatarImage(h, avatar, { alt: item.label }),
              AvatarFallback(h, avatar)?.children(item.value)
            )
        }),
        h.span.class("truncate font-medium").children(item.label)
      )
    ]
    // Both avatars load their photo out of the page first. One asked for after them is there after them.
    const loadPhoto = async () => {
      const image = new Image()
      const loaded = nextEvent(image, "load")
      image.src = photo
      await loaded
    }
    const result = await openCase({
      class: "h-auto py-1.5",
      itemClass: "py-1.5",
      items: users,
      drawItem: { coss, effect },
      drawValue: { coss: coss(users[0]!), effect: (h) => effect(h, users[0]!, "value") }
    }, loadPhoto)
    for (const html of [result.referenceHtml, result.effectHtml]) {
      expect(html.match(/data-slot="avatar-image"/g)).toHaveLength(3)
      expect(html).not.toContain("avatar-fallback")
    }
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "203px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "203px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  const many = Array.from({ length: 80 }, (_, index) => ({ label: `Option ${index + 1}`, value: `option-${index + 1}` }))

  // Which arrows both sides draw, and what the kit writes on them, among the rest.
  const longList = async (value: string, arrows: ReadonlyArray<string>) => {
    const result = await openCase({ items: many, value })
    for (const html of [result.referenceHtml, result.effectHtml]) {
      expect(["up", "down"].filter((direction) => html.includes(`select-scroll-${direction}-arrow`))).toEqual(arrows)
    }
    return result
  }

  it("a long list on option-1: scroll arrows down", async () => {
    const result = await longList("option-1", ["down"])
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style bottom "0px" is (absent)",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "auto auto 0px 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
        "positioner > select-popup > select-scroll-down-arrow: data-select-scroll-arrow (absent) is "down"",
      ]
    `)
  })

  it("a long list on option-40: scroll arrows up and down", async () => {
    const result = await longList("option-40", ["up", "down"])
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style bottom "0px" is (absent)",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "auto auto 0px 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "positioner > select-popup > select-scroll-up-arrow: data-select-scroll-arrow (absent) is "up"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
        "positioner > select-popup > select-scroll-down-arrow: data-select-scroll-arrow (absent) is "down"",
      ]
    `)
  })

  it("a long list on option-80: scroll arrows up", async () => {
    const result = await longList("option-80", ["up"])
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toEqual(["positioner: overlay \"none\" is \"auto\""])
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "281px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "0px auto auto 487px"",
        "positioner: style left "487px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "positioner > select-popup > select-scroll-up-arrow: data-select-scroll-arrow (absent) is "up"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("too close to the top of the page: next to the trigger instead", async () => {
    const result = await openCase({ frame: "mx-auto w-64" })
    expect(result.effectHtml).toContain("data-side=\"bottom\"")
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "670px"",
        "positioner: inset-block-start, top "0px" is "36px"",
        "positioner: inset-inline-end, right "1024px" is "512px"",
        "positioner: inset-inline-start, left "0px" is "512px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 512, 36)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "36px auto auto 512px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(512px, 36px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })
})

describe("select popup right to left", () => {
  afterEach(() => document.documentElement.removeAttribute("dir"))

  const rtlCase = (c: Case) => {
    document.documentElement.dir = "rtl"
    drawn = { value: "vite", ...c }
    return parity({
      ...opened,
      reference: <CossDirectionProvider direction="rtl">{drawReference(drawn)}</CossDirectionProvider>,
      effect: (h) => Drawn(h, {})
    })
  }

  // Where the popup would grow from next to the trigger: the last of the three widths is the trigger's least one.
  const origins = { "w-48": 131, "w-96": 227, "w-fit": 107 } as const
  for (const [place, margin] of [["start", ""], ["center", "mx-auto"], ["end", "ms-auto"]] as const) {
    for (const width of ["w-48", "w-96", "w-fit"] as const) {
      it(`has every box where the reference has it: ${width}, at the ${place} of the page`, async () => {
        const at = {
          class: width === "w-fit" ? width : "",
          frame: `${margin} flex h-[30rem] ${width} items-center`
        }
        const over = await rtlCase(at)
        expect(over.effectHtml).toContain("data-side=\"none\"")
        expect(over.design).toEqual([])
        // At the start, the two variables that the next test explains.
        expect(brief(over.rendered)).toEqual([
          "positioner: overlay \"none\" is \"auto\"",
          ...(place === "start"
            ? [
              "positioner: --available-height \"215px\" is \"535px\"",
              `positioner: --transform-origin "${origins[width]}px calc(100% + 4px)" is "${origins[width]}px -4px"`
            ]
            : [])
        ])
        const beside = await rtlCase({ ...at, placement: { alignItemWithTrigger: false } })
        expect(beside.effectHtml).toContain("data-side=\"bottom\"")
        expect(beside.design).toEqual([])
        // Only how it is placed differs, as "next to the trigger" pins: no box, size or other style.
        const placement = /^positioner: (bottom|inset-|overlay|transform )/
        expect(brief(beside.rendered).filter((line) => !placement.test(line))).toEqual([])
      })
    }
  }

  it("over a trigger at the start of the page", async () => {
    const result = await rtlCase({ frame: "flex h-[30rem] w-48 items-center" })
    expect(result.design).toEqual([])
    // At the page's edge, left to right too, the reference also works out a place above the trigger, which it
    // doesn't use while the popup covers the trigger. The two variables are all that shows of it: no box differs.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
        "positioner: --available-height "215px" is "535px"",
        "positioner: --transform-origin "131px calc(100% + 4px)" is "131px -4px"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger: data-popup-side "top" is "bottom"",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --available-height "215px" is "535px"",
        "positioner: style --item-aligned-width (absent) is "217px"",
        "positioner: style --transform-origin "131px calc(100% + 4px)" is "131px -4px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "183px auto auto 1053px"",
        "positioner: style left "1053px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "183px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("over a wide trigger in the middle", async () => {
    const result = await rtlCase({ frame: "mx-auto flex h-[30rem] w-96 items-center" })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "409px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "183px auto auto 443px"",
        "positioner: style left "443px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "183px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("over a trigger as wide as its value", async () => {
    const result = await rtlCase({ class: "w-fit" })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "169px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "183px auto auto 619px"",
        "positioner: style left "619px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "183px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("over a trigger at the end of the page", async () => {
    const result = await rtlCase({ frame: "ms-auto flex h-[30rem] w-48 items-center" })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: overlay "none" is "auto"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style --item-aligned-width (absent) is "217px"",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "183px auto auto 5px"",
        "positioner: style left "5px" is (absent)",
        "positioner: style margin (absent) is "10px 0px"",
        "positioner: style margin-bottom "10px" is (absent)",
        "positioner: style margin-top "10px" is (absent)",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "183px" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("next to the trigger", async () => {
    const result = await rtlCase({ placement: { alignItemWithTrigger: false } })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "446px"",
        "positioner: inset-block-start, top "0px" is "260px"",
        "positioner: inset-inline-end, left "0px" is "512px"",
        "positioner: inset-inline-start, right "1024px" is "512px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 512, 260)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "260px auto auto 512px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(512px, 260px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })
})

describe("select popup in a styled container", () => {
  it("has the text styles it has in the reference, where it is a child of <body>", async () => {
    const styled =
      "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"
    for (const placement of [{}, { alignItemWithTrigger: false }]) {
      const result = await closedCase({ frame: `${middle} ${styled}`, placement }, {
        ...opened,
        scope: "[data-slot=select-popup]"
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(brief(result.deviations)).toEqual([
        "effect only: <span role=\"button\" aria-label=\"Dismiss\"> (removed by \"[data-slot=select-positioner] > [aria-label=Dismiss]\")",
        "positioner > select-popup: id (absent) is \"(generated)\"",
        "select-list: style scrollbar-width (absent) is \"none\"",
        "select-list > select-item[n]: id (absent) is \"(generated)\"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is \"\""
      ])
    }
  })
})

describe("select popup next to the trigger", () => {
  // Wider than the trigger, so the alignments differ.
  const placed = (side: "top" | "bottom" | "left" | "right", align: "start" | "center" | "end") =>
    openCase({ placement: { align, alignItemWithTrigger: false, side }, popupClass: "w-80" })

  it("bottom, start", async () => {
    const result = await placed("bottom", "start")
    expect(result.design).toEqual([])
    // How the kit places the positioner, whose box is the same, and its popover.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "446px"",
        "positioner: inset-block-start, top "0px" is "260px"",
        "positioner: inset-inline-end, right "958px" is "446px"",
        "positioner: inset-inline-start, left "0px" is "512px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 512, 260)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "260px auto auto 512px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(512px, 260px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("bottom, center", async () => {
    const result = await placed("bottom", "center")
    expect(result.design).toEqual([])
    // How the kit places the positioner, whose box is the same, and its popover.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "446px"",
        "positioner: inset-block-start, top "0px" is "260px"",
        "positioner: inset-inline-end, right "958px" is "479px"",
        "positioner: inset-inline-start, left "0px" is "479px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 479, 260)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "260px auto auto 479px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(479px, 260px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("bottom, end", async () => {
    const result = await placed("bottom", "end")
    expect(result.design).toEqual([])
    // How the kit places the positioner, whose box is the same, and its popover.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "446px"",
        "positioner: inset-block-start, top "0px" is "260px"",
        "positioner: inset-inline-end, right "958px" is "512px"",
        "positioner: inset-inline-start, left "0px" is "446px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 446, 260)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "260px auto auto 446px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(446px, 260px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("top, start", async () => {
    const result = await placed("top", "start")
    expect(result.design).toEqual([])
    // How the kit places the positioner, whose box is the same, and its popover.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "580px"",
        "positioner: inset-block-start, top "0px" is "126px"",
        "positioner: inset-inline-end, right "958px" is "446px"",
        "positioner: inset-inline-start, left "0px" is "512px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 512, 126)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "126px auto auto 512px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(512px, 126px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("left, start", async () => {
    const result = await placed("left", "start")
    expect(result.design).toEqual([])
    // How the kit places the positioner, whose box is the same, and its popover.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "482px"",
        "positioner: inset-block-start, top "0px" is "224px"",
        "positioner: inset-inline-end, right "958px" is "772px"",
        "positioner: inset-inline-start, left "0px" is "186px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 186, 224)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "224px auto auto 186px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(186px, 224px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("right, end", async () => {
    const result = await placed("right", "end")
    expect(result.design).toEqual([])
    // How the kit places the positioner, whose box is the same, and its popover.
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "544px"",
        "positioner: inset-block-start, top "0px" is "162px"",
        "positioner: inset-inline-end, right "958px" is "186px"",
        "positioner: inset-inline-start, left "0px" is "772px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 772, 162)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "162px auto auto 772px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(772px, 162px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("with its own offsets and no class", async () => {
    const result = await openCase({ placement: { alignItemWithTrigger: false, alignOffset: 6, sideOffset: 10 } })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "440px"",
        "positioner: inset-block-start, top "0px" is "266px"",
        "positioner: inset-inline-end, right "1024px" is "506px"",
        "positioner: inset-inline-start, left "0px" is "518px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 518, 266)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "266px auto auto 518px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(518px, 266px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("several values", async () => {
    const result = await openCase({
      placement: { alignItemWithTrigger: false },
      value: ["vite", "astro"],
      drawValue: { coss: "Vite (+1 more)", effect: () => ["Vite (+1 more)"] }
    })
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "706px" is "446px"",
        "positioner: inset-block-start, top "0px" is "260px"",
        "positioner: inset-inline-end, right "1024px" is "512px"",
        "positioner: inset-inline-start, left "0px" is "512px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 512, 260)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "260px auto auto 512px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(512px, 260px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("several values, joined by their labels, and none", async () => {
    for (const value of [["vite", "astro"], []]) {
      const result = await closedCase({ placeholder: "None", value })
      expectClosed(result)
      expect(result.deviations).toEqual(["div > select-trigger > select-value: data-select-value (absent) is \"\""])
    }
  })

  it("a long list, scrolled inside the space left", async () => {
    const items = Array.from({ length: 80 }, (_, index) => ({ label: `Option ${index + 1}`, value: `option-${index + 1}` }))
    const result = await openCase({ items, placement: { alignItemWithTrigger: false }, value: "option-40" }, scrollList(900))
    expect(result.effectHtml).toContain("select-scroll-up-arrow")
    expect(result.effectHtml).toContain("select-scroll-down-arrow")
    expect(result.design).toEqual([])
    expect(brief(result.rendered)).toMatchInlineSnapshot(`
      [
        "positioner: bottom, inset-block-end "263px" is "3px"",
        "positioner: inset-block-start, top "0px" is "260px"",
        "positioner: inset-inline-end, right "1024px" is "512px"",
        "positioner: inset-inline-start, left "0px" is "512px"",
        "positioner: overlay "none" is "auto"",
        "positioner: transform "matrix(1, 0, 0, 1, 512, 260)" is "none"",
      ]
    `)
    expect(brief(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <span role="button" aria-label="Dismiss"> (removed by "[data-slot=select-positioner] > [aria-label=Dismiss]")",
        "div > select-trigger > select-value: data-select-value (absent) is """,
        "positioner: popover (absent) is "manual"",
        "positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "positioner: style background (absent) is "none"",
        "positioner: style color (absent) is "inherit"",
        "positioner: style inset (absent) is "260px auto auto 512px"",
        "positioner: style left "0px" is (absent)",
        "positioner: style margin (absent) is "0px"",
        "positioner: style overflow (absent) is "visible"",
        "positioner: style top "0px" is (absent)",
        "positioner: style transform "translate(512px, 260px)" is (absent)",
        "positioner: style user-select (absent) is "none"",
        "positioner > select-popup: id (absent) is "(generated)"",
        "positioner > select-popup > select-scroll-up-arrow: data-select-scroll-arrow (absent) is "up"",
        "select-list: style scrollbar-width (absent) is "none"",
        "select-list > select-item[n]: id (absent) is "(generated)"",
        "select-list > select-item[n] > div: data-select-item-text (absent) is """,
        "positioner > select-popup > select-scroll-down-arrow: data-select-scroll-arrow (absent) is "down"",
      ]
    `)
  })

  it("SelectContent is SelectPopup", () => {
    expect(SelectContent).toBe(SelectPopup)
    expect(CossSelectContent).toBe(CossSelectPopup)
  })
})
