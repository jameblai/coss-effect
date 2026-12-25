import { Icon } from "#lib/icons"
import { type ToggleGroupContext, ToggleGroupItem, ToggleGroupRoot, ToggleGroupSeparator } from "#ui/toggle-group"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import {
  ToggleGroup as CossToggleGroup,
  ToggleGroupItem as CossToggleGroupItem,
  ToggleGroupSeparator as CossToggleGroupSeparator
} from "@coss/ui/components/toggle-group"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipProvider as CossTooltipProvider,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { Html } from "effect/ui/html"
import { ToggleGroup, type ToggleGroupProps, Tooltip } from "effect/ui/kit"
import {
  BoldIcon as CossBoldIcon,
  ItalicIcon as CossItalicIcon,
  UnderlineIcon as CossUnderlineIcon
} from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const BoldIcon = (h: Html.H<never>) =>
  Icon(h, "bold", [["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]])
const ItalicIcon = (h: Html.H<never>) =>
  Icon(h, "italic", [
    ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
    ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
    ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
  ])
const UnderlineIcon = (h: Html.H<never>) =>
  Icon(h, "underline", [
    ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
    ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
  ])

const marks = [
  { value: "bold", label: "Toggle bold", icon: BoldIcon, cossIcon: <CossBoldIcon /> },
  { value: "italic", label: "Toggle italic", icon: ItalicIcon, cossIcon: <CossItalicIcon /> },
  { value: "underline", label: "Toggle underline", icon: UnderlineIcon, cossIcon: <CossUnderlineIcon /> }
] as const

interface Case {
  /** Props of the coss `ToggleGroup`, beside its children. */
  readonly reference: Readonly<Record<string, unknown>>
  /** The kit's props, beside `items`. */
  readonly props: Omit<ToggleGroupProps, "items">
  readonly look?: ToggleGroupContext
  readonly class?: string
  readonly disabledItem?: string
  /** A separator between the items, with its orientation. */
  readonly separator?: "horizontal" | "vertical" | "default"
  readonly interact?: (body: HTMLElement) => Promise<void>
}

const referenceOf = (c: Case): ReactNode => (
  <CossToggleGroup {...c.reference} className={c.class}>
    {marks.flatMap(({ cossIcon, label, value }, index) => [
      ...(index > 0 && c.separator !== undefined
        ? [
          c.separator === "default"
            ? <CossToggleGroupSeparator key={`s${index}`} />
            : <CossToggleGroupSeparator key={`s${index}`} orientation={c.separator} />
        ]
        : []),
      <CossToggleGroupItem aria-label={label} disabled={value === c.disabledItem} key={value} value={value}>
        {cossIcon}
      </CossToggleGroupItem>
    ])}
  </CossToggleGroup>
)

const effectOf = (c: Case) => (h: Html.H<never>) =>
  ToggleGroup(h, {
    props: {
      ...c.props,
      items: marks.map(({ value }) => value === c.disabledItem ? { value, disabled: true } : { value })
    },
    onEmit: () => undefined,
    view: (toggleGroup) =>
      ToggleGroupRoot(h, toggleGroup, { ...c.look, class: c.class }).children(
        marks.flatMap(({ icon, label, value }, index) => [
          ...(index > 0 && c.separator !== undefined
            ? [
              c.separator === "default"
                ? ToggleGroupSeparator(h)
                : ToggleGroupSeparator(h, { props: { orientation: c.separator } })
            ]
            : []),
          ToggleGroupItem(h, toggleGroup, { ...c.look, value }).attr("aria-label", label).children(icon(h))
        ])
      )
  })

const compare = (c: Case) => parity({ reference: referenceOf(c), effect: effectOf(c), interact: c.interact })

/** Draws a case in the dark theme. */
const inTheDark = () => document.documentElement.classList.add("dark")
const touch = (enabled: boolean) => cdp().send("Emulation.setTouchEmulationEnabled", { enabled })
const onTouchScreen = async () => {
  await touch(true)
  await expect.poll(() => matchMedia("(pointer: coarse)").matches).toBe(true)
}
afterEach(async () => {
  document.documentElement.classList.remove("dark")
  await touch(false)
})

describe("toggle-group", () => {
  it("default, one pressed", async () => {
    const result = await compare({ reference: { defaultValue: ["bold"] }, props: { value: ["bold"] } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("none pressed", async () => {
    const result = await compare({ reference: { defaultValue: [] }, props: { value: [] } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("small", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], size: "sm" },
      props: { value: ["bold"] },
      look: { size: "sm" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("large", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], size: "lg" },
      props: { value: ["bold"] },
      look: { size: "lg" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline with separators", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], variant: "outline" },
      props: { value: ["bold"] },
      look: { variant: "outline" },
      separator: "default"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline without separators", async () => {
    const result = await compare({
      reference: { defaultValue: ["italic"], variant: "outline" },
      props: { value: ["italic"] },
      look: { variant: "outline" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline small with separators", async () => {
    const result = await compare({
      reference: { defaultValue: ["underline"], size: "sm", variant: "outline" },
      props: { value: ["underline"] },
      look: { size: "sm", variant: "outline" },
      separator: "default"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline large", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], size: "lg", variant: "outline" },
      props: { value: ["bold"] },
      look: { size: "lg", variant: "outline" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical outline with separators", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], orientation: "vertical", variant: "outline" },
      props: { value: ["bold"], orientation: "vertical" },
      look: { variant: "outline" },
      separator: "horizontal"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical outline without separators", async () => {
    const result = await compare({
      reference: { defaultValue: ["italic"], orientation: "vertical", variant: "outline" },
      props: { value: ["italic"], orientation: "vertical" },
      look: { variant: "outline" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical default", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], orientation: "vertical" },
      props: { value: ["bold"], orientation: "vertical" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], disabled: true },
      props: { value: ["bold"], disabled: true }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline disabled", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], disabled: true, variant: "outline" },
      props: { value: ["bold"], disabled: true },
      look: { variant: "outline" },
      separator: "default"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("one item disabled", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"] },
      props: { value: ["bold"] },
      disabledItem: "italic"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("multiple, two pressed", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold", "underline"], multiple: true },
      props: { value: ["bold", "underline"], multiple: true }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline multiple, adjacent pressed", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold", "italic"], multiple: true, variant: "outline" },
      props: { value: ["bold", "italic"], multiple: true },
      look: { variant: "outline" },
      separator: "default"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a class on the root", async () => {
    const result = await compare({
      reference: { defaultValue: ["bold"], variant: "outline" },
      props: { value: ["bold"] },
      look: { variant: "outline" },
      class: "w-full justify-center"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("an item with text and a class", async () => {
    const result = await parity({
      reference: (
        <CossToggleGroup defaultValue={["a"]} variant="outline">
          <CossToggleGroupItem className="px-4" value="a">Day</CossToggleGroupItem>
          <CossToggleGroupItem value="b">Week</CossToggleGroupItem>
        </CossToggleGroup>
      ),
      effect: (h) =>
        ToggleGroup(h, {
          props: { value: ["a"], items: [{ value: "a" }, { value: "b" }] },
          onEmit: () => undefined,
          view: (toggleGroup) =>
            ToggleGroupRoot(h, toggleGroup, { variant: "outline" }).children(
              ToggleGroupItem(h, toggleGroup, { value: "a", variant: "outline", class: "px-4" }).children("Day"),
              ToggleGroupItem(h, toggleGroup, { value: "b", variant: "outline" }).children("Week")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  /** A tooltip on each item: one kit tooltip around the group, which styles its direct children. */
  const withTooltips = (look: ToggleGroupContext, open?: string) => ({
    reference: (
      <CossTooltipProvider>
        <div className="flex h-96 items-center">
          <CossToggleGroup defaultValue={["bold"]} multiple variant={look.variant}>
            {marks.map((mark) => (
              <CossTooltip key={mark.value} open={mark.value === open}>
                <CossTooltipTrigger render={<CossToggleGroupItem aria-label={mark.label} value={mark.value} />}>
                  {mark.cossIcon}
                </CossTooltipTrigger>
                <CossTooltipPopup align="start">{mark.label}</CossTooltipPopup>
              </CossTooltip>
            ))}
          </CossToggleGroup>
        </div>
      </CossTooltipProvider>
    ),
    effect: (h: Html.H<never>) =>
      Tooltip(h, {
        props: { open: open !== undefined, triggerId: open, align: "start", ...tooltipDefaults },
        onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
        view: (tooltip) =>
          h.div.class("flex h-96 items-center").children(
            ToggleGroup(h, {
              props: { value: ["bold"], multiple: true, items: marks.map(({ value }) => ({ value })) },
              onEmit: () => undefined,
              view: (toggleGroup) =>
                ToggleGroupRoot(h, toggleGroup, look).children(
                  marks.map((mark) =>
                    ToggleGroupItem(h, toggleGroup, {
                      ...look,
                      value: mark.value,
                      element: TooltipTrigger(h, tooltip, { element: h.button.attr("id", mark.value) })
                    })
                      .attr("aria-label", mark.label)
                      .children(mark.icon(h))
                  )
                )
            }),
            TooltipPopup(h, tooltip).children(marks.find(({ value }) => value === tooltip.triggerId)?.label ?? "")
          )
      })
  })

  it.each(["default", "outline"] as const)("%s items as tooltip triggers", async (variant) => {
    const result = await parity(withTooltips({ variant }))
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline items as tooltip triggers, one tooltip open", async () => {
    const result = await parity({
      ...withTooltips({ variant: "outline" }, "italic"),
      // The popup is compared in the tooltip's own test: here its picture is enough.
      scope: "[data-slot=toggle-group]"
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  /** A tooltip for each item. The group styles its direct children, so a wrapped item brings two of their classes. */
  const withTooltipEach = {
    reference: (
      <CossTooltipProvider>
        <CossToggleGroup defaultValue={["italic"]}>
          {marks.map((mark) => (
            <CossTooltip key={mark.value} open={false}>
              <CossTooltipTrigger render={<CossToggleGroupItem aria-label={mark.label} value={mark.value} />}>
                {mark.cossIcon}
              </CossTooltipTrigger>
              <CossTooltipPopup>{mark.label}</CossTooltipPopup>
            </CossTooltip>
          ))}
        </CossToggleGroup>
      </CossTooltipProvider>
    ),
    effect: (h: Html.H<never>) =>
      ToggleGroup(h, {
        props: { value: ["italic"], items: marks.map(({ value }) => ({ value })) },
        onEmit: () => undefined,
        view: (toggleGroup) =>
          ToggleGroupRoot(h, toggleGroup).children(
            marks.map((mark) =>
              Tooltip(h, {
                key: mark.value,
                props: { ...tooltipDefaults, open: false },
                onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
                view: (tooltip) =>
                  h.div.class("contents").children(
                    ToggleGroupItem(h, toggleGroup, {
                      value: mark.value,
                      class: "focus-visible:z-10 pointer-coarse:after:min-w-auto",
                      element: TooltipTrigger(h, tooltip)
                    })
                      .attr("aria-label", mark.label)
                      .children(mark.icon(h)),
                    TooltipPopup(h, tooltip).children(mark.label)
                  )
              })
            )
          )
      })
  }

  it("a tooltip for each item, one item focused beside a pressed one", async () => {
    const result = await parity({ ...withTooltipEach, interact: () => userEvent.keyboard("{Tab}") })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // There each item has a touch area, and the group must not give one to the wrappers: it would take a gap.
  it("a tooltip for each item, on a touch screen", async () => {
    await onTouchScreen()
    const result = await parity(withTooltipEach)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const dividedOutline = {
    reference: { value: ["bold"], variant: "outline" },
    props: { value: ["bold"] },
    look: { variant: "outline" },
    separator: "default"
  } as const

  it("outline with separators, in the dark theme", async () => {
    inTheDark()
    const result = await compare(dividedOutline)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // The rules beside a hovered item take its colour, before it and after it.
  it("outline with separators, in the dark theme, the last item hovered", async () => {
    inTheDark()
    const result = await compare({
      ...dividedOutline,
      interact: (body) => userEvent.hover(body.querySelector("[aria-label=\"Toggle underline\"]")!)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical outline, in the dark theme, the first item hovered", async () => {
    inTheDark()
    const result = await compare({
      reference: { value: [], orientation: "vertical", variant: "outline" },
      props: { value: [], orientation: "vertical" },
      look: { variant: "outline" },
      separator: "horizontal",
      interact: (body) => userEvent.hover(body.querySelector("[aria-label=\"Toggle bold\"]")!)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline, an item focused from the keyboard, its ring over its neighbours", async () => {
    const result = await compare({ ...dividedOutline, interact: () => userEvent.keyboard("{Tab}{ArrowRight}") })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
