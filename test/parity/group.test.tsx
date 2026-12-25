import { cn } from "#lib/cn"
import { EllipsisIcon, PlusIcon } from "#lib/icons"
import { Button, buttonVariants } from "#ui/button"
import { comboboxDefaults, ComboboxPopup, ComboboxTrigger } from "#ui/combobox"
import { DialogPopup, DialogTitle, DialogTrigger } from "#ui/dialog"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  Group,
  GroupSeparator,
  GroupText,
  groupVariants
} from "#ui/group"
import { Input } from "#ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Label } from "#ui/label"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { popoverDefaults, PopoverPopup, PopoverTitle, PopoverTrigger } from "#ui/popover"
import { previewCardDefaults, PreviewCardPopup, PreviewCardTrigger } from "#ui/preview-card"
import { ScrollArea } from "#ui/scroll-area"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Toggle } from "#ui/toggle"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Button as CossButton, buttonVariants as cossButtonVariants } from "@coss/ui/components/button"
import {
  Combobox as CossCombobox,
  ComboboxPopup as CossComboboxPopup,
  ComboboxTrigger as CossComboboxTrigger
} from "@coss/ui/components/combobox"
import {
  Dialog as CossDialog,
  DialogPopup as CossDialogPopup,
  DialogTitle as CossDialogTitle,
  DialogTrigger as CossDialogTrigger
} from "@coss/ui/components/dialog"
import {
  ButtonGroup as CossButtonGroup,
  ButtonGroupSeparator as CossButtonGroupSeparator,
  ButtonGroupText as CossButtonGroupText,
  Group as CossGroup,
  GroupSeparator as CossGroupSeparator,
  GroupText as CossGroupText,
  groupVariants as cossGroupVariants
} from "@coss/ui/components/group"
import { Input as CossInput } from "@coss/ui/components/input"
import {
  InputGroup as CossInputGroup,
  InputGroupAddon as CossInputGroupAddon,
  InputGroupInput as CossInputGroupInput
} from "@coss/ui/components/input-group"
import { Label as CossLabel } from "@coss/ui/components/label"
import {
  Menu as CossMenu,
  MenuItem as CossMenuItem,
  MenuPopup as CossMenuPopup,
  MenuTrigger as CossMenuTrigger
} from "@coss/ui/components/menu"
import {
  NumberField as CossNumberField,
  NumberFieldGroup as CossNumberFieldGroup,
  NumberFieldInput as CossNumberFieldInput
} from "@coss/ui/components/number-field"
import {
  Popover as CossPopover,
  PopoverPopup as CossPopoverPopup,
  PopoverTitle as CossPopoverTitle,
  PopoverTrigger as CossPopoverTrigger
} from "@coss/ui/components/popover"
import {
  PreviewCard as CossPreviewCard,
  PreviewCardPopup as CossPreviewCardPopup,
  PreviewCardTrigger as CossPreviewCardTrigger
} from "@coss/ui/components/preview-card"
import { ScrollArea as CossScrollArea } from "@coss/ui/components/scroll-area"
import {
  Select as CossSelect,
  SelectItem as CossSelectItem,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { Toggle as CossToggle } from "@coss/ui/components/toggle"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Combobox, Dialog, Menu, NumberField, Popover, PreviewCard, Select, Tooltip } from "effect/ui/kit"
import { EllipsisIcon as LucideEllipsis, PlusIcon as LucidePlus } from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { parity, type ParityOptions, type ParityResult } from "../support/parity.tsx"

describe("group", () => {
  it("p-group-1: outline buttons joined by separators", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="File actions">
          <CossButton variant="outline">Files</CossButton>
          <CossGroupSeparator />
          <CossButton variant="outline">Media</CossButton>
          <CossGroupSeparator />
          <CossButton aria-label="Menu" size="icon" variant="outline">
            <LucideEllipsis className="size-4" />
          </CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "File actions").children(
          Button(h, { variant: "outline" }).children("Files"),
          GroupSeparator(h),
          Button(h, { variant: "outline" }).children("Media"),
          GroupSeparator(h),
          Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Menu").children(
            EllipsisIcon(h, { class: "size-4" })
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("horizontal, explicit, writes data-orientation", async () => {
    const result = await parity({
      reference: (
        <CossGroup className="gap-0" orientation="horizontal">
          <CossButton variant="outline">A</CossButton>
          <CossGroupSeparator />
          <CossButton variant="outline">B</CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h, { class: "gap-0", orientation: "horizontal" }).children(
          Button(h, { variant: "outline" }).children("A"),
          GroupSeparator(h),
          Button(h, { variant: "outline" }).children("B")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical, with horizontal separators", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Zoom" orientation="vertical">
          <CossButton size="icon" variant="outline">
            <LucidePlus />
          </CossButton>
          <CossGroupSeparator orientation="horizontal" />
          <CossButton size="icon" variant="outline">
            <LucidePlus />
          </CossButton>
          <CossGroupSeparator orientation="horizontal" />
          <CossButton size="icon" variant="outline">
            <LucidePlus />
          </CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h, { orientation: "vertical" }).attr("aria-label", "Zoom").children(
          Button(h, { size: "icon", variant: "outline" }).children(PlusIcon(h)),
          GroupSeparator(h, { props: { orientation: "horizontal" } }),
          Button(h, { size: "icon", variant: "outline" }).children(PlusIcon(h)),
          GroupSeparator(h, { props: { orientation: "horizontal" } }),
          Button(h, { size: "icon", variant: "outline" }).children(PlusIcon(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-group-10: nested groups get a gap", async () => {
    const pages = ["1", "2", "3", "4", "5"]
    const result = await parity({
      reference: (
        <CossGroup aria-label="Pagination">
          <CossGroup aria-label="Page numbers">
            <CossButton className="min-w-8" variant="outline">1</CossButton>
            <CossGroupSeparator />
            <CossButton className="min-w-8" variant="outline">2</CossButton>
            <CossGroupSeparator />
            <CossButton className="min-w-8" variant="outline">3</CossButton>
            <CossGroupSeparator />
            <CossButton className="min-w-8" variant="outline">4</CossButton>
            <CossGroupSeparator />
            <CossButton className="min-w-8" variant="outline">5</CossButton>
          </CossGroup>
          <CossGroup aria-label="Navigation">
            <CossButton aria-label="Previous" size="icon" variant="outline">
              <LucidePlus aria-hidden="true" />
            </CossButton>
            <CossGroupSeparator />
            <CossButton aria-label="Next" size="icon" variant="outline">
              <LucidePlus aria-hidden="true" />
            </CossButton>
          </CossGroup>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Pagination").children(
          Group(h).attr("aria-label", "Page numbers").children(
            pages.flatMap((page, index) => [
              index > 0 && GroupSeparator(h),
              Button(h, { class: "min-w-8", variant: "outline" }).children(page)
            ])
          ),
          Group(h).attr("aria-label", "Navigation").children(
            Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Previous").children(PlusIcon(h)),
            GroupSeparator(h),
            Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Next").children(PlusIcon(h))
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-group-13: default buttons with a tinted separator", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Subscription actions">
          <CossButton>Subscribe</CossButton>
          <CossGroupSeparator className="bg-primary/72" />
          <CossButton aria-label="Copy options" size="icon">
            <LucidePlus aria-hidden="true" className="size-4" />
          </CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Subscription actions").children(
          Button(h).children("Subscribe"),
          GroupSeparator(h, { class: "bg-primary/72" }),
          Button(h, { size: "icon" }).attr("aria-label", "Copy options").children(PlusIcon(h, { class: "size-4" }))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-group-20: an input and a button", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Email subscription">
          <CossInput aria-label="Email" placeholder="Email" type="email" />
          <CossGroupSeparator />
          <CossButton variant="outline">Subscribe</CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Email subscription").children(
          Input(h).attrs({ "aria-label": "Email", placeholder: "Email", type: "email" }),
          GroupSeparator(h),
          Button(h, { variant: "outline" }).children("Subscribe")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const theme of ["light", "dark"] as const) {
    it(`p-group-16: the separator lights up while the input after it has focus, ${theme}`, async () => {
      if (theme === "dark") dark()
      const result = await parity({
        reference: (
          <CossGroup aria-label="Add item">
            <CossButton aria-label="Add" size="icon" variant="outline">
              <LucidePlus aria-hidden="true" />
            </CossButton>
            <CossGroupSeparator />
            <CossInput aria-label="Item name" placeholder="Enter item name" type="text" />
          </CossGroup>
        ),
        effect: (h) =>
          Group(h).attr("aria-label", "Add item").children(
            Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Add").children(PlusIcon(h)),
            GroupSeparator(h),
            Input(h).attrs({ "aria-label": "Item name", placeholder: "Enter item name", type: "text" })
          ),
        interact: (body) => body.querySelector("input")!.focus()
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("p-group-17: an input with a <label> as text addon", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Price input">
          <CossInput aria-label="Enter the amount" className="text-right" defaultValue="100" id="amount" type="text" />
          <CossGroupSeparator />
          {/* biome-ignore lint/a11y/noLabelWithoutControl: the input is named by id */}
          <CossGroupText render={<label aria-label="Currency" htmlFor="amount" />}>USD</CossGroupText>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Price input").children(
          Input(h, { class: "text-right" }).attrs({
            "aria-label": "Enter the amount",
            value: "100",
            id: "amount",
            type: "text"
          }),
          GroupSeparator(h),
          GroupText(h, { element: h.label.attrs({ "aria-label": "Currency", for: "amount" }) }).children("USD")
        ),
      interact: (body) => body.querySelector("input")!.focus()
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("group text, plain and with a class", async () => {
    const result = await parity({
      reference: (
        <CossGroup>
          <CossGroupText>https://</CossGroupText>
          <CossGroupSeparator />
          <CossGroupText className={cn(cossButtonVariants({ size: "sm", variant: "outline" }), "pointer-events-none")}>
            <LucidePlus />
            Member
          </CossGroupText>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).children(
          GroupText(h).children("https://"),
          GroupSeparator(h),
          GroupText(h, { class: cn(buttonVariants({ size: "sm", variant: "outline" }), "pointer-events-none") })
            .children(
              PlusIcon(h),
              "Member"
            )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("group text drawn by the caller's element, with a class", async () => {
    const result = await parity({
      reference: (
        <CossGroup>
          <CossGroupText className="px-2" render={<span className="font-mono" />}>
            $
          </CossGroupText>
          <CossGroupSeparator />
          <CossButton variant="outline">Pay</CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).children(
          GroupText(h, { class: "px-2", element: h.span.class("font-mono") }).children("$"),
          GroupSeparator(h),
          Button(h, { variant: "outline" }).children("Pay")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("groupVariants for another element", async () => {
    const result = await parity({
      reference: <div className={cossGroupVariants({ orientation: "vertical", className: "w-full p-2" })} />,
      effect: (h) => h.div.class(groupVariants({ orientation: "vertical", class: "w-full p-2" }))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("ButtonGroup aliases", async () => {
    const result = await parity({
      reference: (
        <CossButtonGroup>
          <CossButtonGroupText>@</CossButtonGroupText>
          <CossButtonGroupSeparator />
          <CossButton variant="outline">Go</CossButton>
        </CossButtonGroup>
      ),
      effect: (h) =>
        ButtonGroup(h).children(
          ButtonGroupText(h).children("@"),
          ButtonGroupSeparator(h),
          Button(h, { variant: "outline" }).children("Go")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

type H = Html.H<never>

/** A group's text drawn as a label: the label with the text's classes as its `class`. */
const LabelText = (h: H, name: string, input: string) =>
  Label(h, { class: GroupText(h).elementAttrs["class"] }).attrs({
    "aria-label": name,
    "data-slot": "group-text",
    for: input
  })

const ignore = {
  Highlighted: () => undefined,
  Picked: () => undefined,
  RequestedClose: () => undefined,
  RequestedOpen: () => undefined,
  RequestedQuery: () => undefined,
  Settled: () => undefined
}

const dark = () => document.documentElement.classList.add("dark")
afterEach(() => document.documentElement.classList.remove("dark"))

/** The box around a group with a popup: no popup meets an edge of the page, so none flips or shifts. */
const room = "flex h-96 items-center justify-center"

const popupSlots = {
  combobox: "combobox-popup",
  dialog: "dialog-popup",
  menu: "menu-popup",
  popover: "popover-popup",
  "preview-card": "preview-card-content",
  select: "select-popup",
  tooltip: "tooltip-popup"
} as const

type Kind = keyof typeof popupSlots

/** The two sides, each in the same roomy box. */
const parityInRoom = (options: Pick<ParityOptions, "effect" | "interact" | "reference" | "scope">) =>
  parity({
    ...options,
    reference: <div className={room}>{options.reference}</div>,
    effect: (h) => h.div.class(room).children(options.effect(h) as never)
  })

/** Checks on each side that the popup shows, or doesn't. */
const expectShown = (kind: Kind, open: boolean) => (body: HTMLElement) => {
  const popup = body.querySelector(`[data-slot=${popupSlots[kind]}]`)
  expect(popup?.checkVisibility() ?? false).toBe(open)
}

/**
 * `rendered` in an order of our own: the browser lists an element's custom
 * properties in one that changes from run to run.
 */
const inOrder = (result: ParityResult) =>
  result.rendered
    .map((line) => line.replace(/--[\w-]+(?:, --[\w-]+)+/, (names) => names.split(", ").sort().join(", ")))
    .sort()

const focusOn = (selector: string) => async (body: HTMLElement) => {
  const target = body.querySelector<HTMLElement>(selector)!
  for (let presses = 0; document.activeElement !== target && presses < 10; presses++) await userEvent.keyboard("{Tab}")
  expect(document.activeElement).toBe(target)
}

describe("a group with a menu at its end", () => {
  const cases = [
    { name: "p-group-3: small", button: "sm", icon: "icon-sm", variant: "outline" },
    { name: "p-group-4: large", button: "lg", icon: "icon-lg", variant: "outline" },
    { name: "p-group-5: a disabled button", button: "default", icon: "icon", variant: "outline", disabled: true },
    {
      name: "p-group-6: default buttons",
      button: "default",
      icon: "icon",
      variant: "default",
      separator: "bg-primary/72"
    }
  ] as const
  for (const c of cases) {
    for (const open of [false, true]) {
      it(`${c.name}, ${open ? "open" : "closed"}`, async () => {
        const disabled = "disabled" in c
        const separator = "separator" in c ? c.separator : ""
        const result = await parityInRoom({
          reference: (
            <CossGroup aria-label="File actions">
              <CossButton size={c.button} variant={c.variant}>
                <LucidePlus aria-hidden="true" />
                Files
              </CossButton>
              <CossGroupSeparator className={separator} />
              <CossButton disabled={disabled} size={c.button} variant={c.variant}>
                <LucidePlus aria-hidden="true" />
                Media
              </CossButton>
              <CossGroupSeparator className={separator} />
              <CossMenu open={open}>
                <CossMenuTrigger render={<CossButton aria-label="Menu" size={c.icon} variant={c.variant} />}>
                  <LucideEllipsis aria-hidden="true" className="size-4" />
                </CossMenuTrigger>
                <CossMenuPopup align="end">
                  <CossMenuItem>Edit</CossMenuItem>
                  <CossMenuItem>Archive</CossMenuItem>
                </CossMenuPopup>
              </CossMenu>
            </CossGroup>
          ),
          effect: (h) =>
            Menu(h, {
              props: {
                ...menuDefaults,
                align: "end",
                items: [{ value: "edit", label: "Edit" }, { value: "archive", label: "Archive" }],
                open
              },
              onEmit: ignore,
              view: (menu) =>
                Group(h).attr("aria-label", "File actions").children(
                  Button(h, { size: c.button, variant: c.variant }).children(PlusIcon(h), "Files"),
                  GroupSeparator(h, { class: separator }),
                  Button(h, { props: { disabled }, size: c.button, variant: c.variant }).children(PlusIcon(h), "Media"),
                  GroupSeparator(h, { class: separator }),
                  Button(h, { element: MenuTrigger(h, menu), size: c.icon, variant: c.variant })
                    .attr("aria-label", "Menu")
                    .children(EllipsisIcon(h, { class: "size-4" })),
                  MenuPopup(h, menu).children(
                    MenuItem(h, menu, { value: "edit" }).children("Edit"),
                    MenuItem(h, menu, { value: "archive" }).children("Archive")
                  )
                )
            }),
          interact: expectShown("menu", open)
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }
})

describe("a group with a tooltip or a popover", () => {
  for (const open of [false, true]) {
    const state = open ? "open" : "closed"

    it(`p-group-2: an input and a button with a tooltip, ${state}`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="Url input">
            <CossInput aria-label="Url" defaultValue="https://coss.com" id="url" type="text" />
            <CossGroupSeparator />
            <CossTooltip open={open}>
              <CossTooltipTrigger render={<CossButton aria-label="Copy" size="icon" variant="outline" />}>
                <LucidePlus />
              </CossTooltipTrigger>
              <CossTooltipPopup>
                <p>Copy to clipboard</p>
              </CossTooltipPopup>
            </CossTooltip>
          </CossGroup>
        ),
        effect: (h) =>
          Tooltip(h, {
            props: { ...tooltipDefaults, open },
            onEmit: ignore,
            view: (tooltip) =>
              Group(h).attr("aria-label", "Url input").children(
                Input(h).attrs({ "aria-label": "Url", id: "url", type: "text", value: "https://coss.com" }),
                GroupSeparator(h),
                Button(h, { element: TooltipTrigger(h, tooltip), size: "icon", variant: "outline" })
                  .attr("aria-label", "Copy")
                  .children(PlusIcon(h)),
                TooltipPopup(h, tooltip).children(h.p("Copy to clipboard"))
              )
          }),
        interact: expectShown("tooltip", open)
      })
      expect(result.pixels).toEqual([])
      // The kit's tooltip doesn't size its popup by variables, nor resize it between two triggers.
      if (open) {
        expect(inOrder(result)).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "111.391px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "55.500000000000036px calc(100% + 4px)" is "55.5px calc(100% + 4px)"",
          "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        ]
      `)
      } else expect(result.rendered).toEqual([])
    })

    it(`p-group-11: a button and a popover, ${state}`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="Repository actions">
            <CossButton variant="outline">Fork</CossButton>
            <CossGroupSeparator />
            <CossPopover open={open}>
              <CossPopoverTrigger render={<CossButton aria-label="Send options" size="icon" variant="outline" />}>
                <LucidePlus aria-hidden="true" />
              </CossPopoverTrigger>
              <CossPopoverPopup align="end" className="w-64">
                <CossPopoverTitle className="text-base">Existing forks</CossPopoverTitle>
              </CossPopoverPopup>
            </CossPopover>
          </CossGroup>
        ),
        effect: (h) =>
          Popover(h, {
            props: { ...popoverDefaults, align: "end", open },
            onEmit: ignore,
            view: (popover) =>
              Group(h).attr("aria-label", "Repository actions").children(
                Button(h, { variant: "outline" }).children("Fork"),
                GroupSeparator(h),
                Button(h, { element: PopoverTrigger(h, popover), size: "icon", variant: "outline" })
                  .attr("aria-label", "Send options")
                  .children(PlusIcon(h)),
                PopoverPopup(h, popover, { class: "w-64" })?.children(
                  PopoverTitle(h, popover, { class: "text-base" }).children("Existing forks")
                )
              )
          }),
        interact: expectShown("popover", open)
      })
      expect(result.pixels).toEqual([])
      // The kit writes the place as `inset` in the top layer, and the offset as padding of the positioner.
      if (open) {
        expect(inOrder(result)).toMatchInlineSnapshot(`
        [
          "div[2] > popover-positioner: bottom, inset-block-end "530px" is "-270px"",
          "div[2] > popover-positioner: box 426,212 256×58 is 426,208 256×62",
          "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
          "div[2] > popover-positioner: inset-block-start, top "212px" is "208px"",
          "div[2] > popover-positioner: inset-inline-end, right "598px" is "-682px"",
          "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
          "div[2] > popover-positioner: perspective-origin, transform-origin "128px 29px" is "128px 31px"",
        ]
      `)
      } else expect(result.rendered).toEqual([])
    })

    it(`p-group-12: nested groups, a tooltip in an input group, ${state}`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="Message composer" className="[--radius-lg:9999px] [--radius:9999rem]">
            <CossGroup aria-label="Attachments">
              <CossButton aria-label="Attach file" size="icon" variant="outline">
                <LucidePlus aria-hidden="true" />
              </CossButton>
            </CossGroup>
            <CossGroup aria-label="Message input">
              <CossInputGroup>
                <CossInputGroupInput id="message" placeholder="Send a message" />
                <CossInputGroupAddon align="inline-end">
                  <CossTooltip open={open}>
                    <CossTooltipTrigger render={<CossButton aria-label="Voice Mode" size="icon-xs" variant="ghost" />}>
                      <LucidePlus aria-hidden="true" />
                    </CossTooltipTrigger>
                    <CossTooltipPopup>Voice Mode</CossTooltipPopup>
                  </CossTooltip>
                </CossInputGroupAddon>
              </CossInputGroup>
            </CossGroup>
          </CossGroup>
        ),
        effect: (h) =>
          Tooltip(h, {
            props: { ...tooltipDefaults, open },
            onEmit: ignore,
            view: (tooltip) =>
              Group(h, { class: "[--radius-lg:9999px] [--radius:9999rem]" }).attr("aria-label", "Message composer")
                .children(
                  Group(h).attr("aria-label", "Attachments").children(
                    Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Attach file").children(
                      PlusIcon(h)
                    )
                  ),
                  Group(h).attr("aria-label", "Message input").children(
                    InputGroup(h).children(
                      InputGroupInput(h).attrs({ id: "message", placeholder: "Send a message" }),
                      InputGroupAddon(h, { align: "inline-end" }).children(
                        Button(h, { element: TooltipTrigger(h, tooltip), size: "icon-xs", variant: "ghost" })
                          .attr("aria-label", "Voice Mode")
                          .children(PlusIcon(h)),
                        // Drawn inside the group, where the theme's radius is the group's own.
                        TooltipPopup(h, tooltip, { class: "[--radius:0.625rem]" }).children("Voice Mode")
                      )
                    )
                  )
                )
          }),
        interact: expectShown("tooltip", open)
      })
      expect(result.pixels).toEqual([])
      // The kit's tooltip doesn't size its popup by variables, nor resize it between two triggers.
      // `--radius-lg` is the group's: the tooltip's `rounded-md` doesn't read it.
      if (open) {
        expect(inOrder(result)).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "80.7188px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --radius-lg "0.625rem" is "9999px"",
          "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "40.50000000000005px calc(100% + 4px)" is "40.5px calc(100% + 4px)"",
          "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        ]
      `)
      } else expect(result.rendered).toEqual([])
    })

    it(`p-group-23: a combobox between two others, ${state}`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup>
            <CossGroupText
              className={cn(cossButtonVariants({ size: "sm", variant: "outline" }), "pointer-events-none")}
            >
              <LucidePlus />
              Member
            </CossGroupText>
            <CossGroupSeparator />
            <CossCombobox items={["Alex Chen"]} open={open}>
              <CossComboboxTrigger render={<CossButton size="sm" variant="outline" />}>Alex Chen</CossComboboxTrigger>
              <CossComboboxPopup aria-label="Select member">Members</CossComboboxPopup>
            </CossCombobox>
            <CossGroupSeparator />
            <CossButton aria-label="Remove filter" size="icon-sm" variant="outline">
              <LucidePlus />
            </CossButton>
          </CossGroup>
        ),
        effect: (h) =>
          Combobox(h, {
            props: {
              ...comboboxDefaults,
              inputInPopup: true,
              inputValue: "",
              items: [{ value: "alex", label: "Alex Chen" }],
              open,
              value: ""
            },
            onEmit: () => undefined,
            view: (combobox) =>
              Group(h).children(
                GroupText(h, {
                  class: cn(buttonVariants({ size: "sm", variant: "outline" }), "pointer-events-none")
                }).children(PlusIcon(h), "Member"),
                GroupSeparator(h),
                Button(h, { element: ComboboxTrigger(h, combobox), size: "sm", variant: "outline" }).children(
                  "Alex Chen"
                ),
                ComboboxPopup(h, combobox).children("Members"),
                GroupSeparator(h),
                Button(h, { size: "icon-sm", variant: "outline" }).attr("aria-label", "Remove filter").children(
                  PlusIcon(h)
                )
              )
          }),
        interact: expectShown("combobox", open)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }
})

type Position = "first" | "middle" | "last"

// A whole number of pixels: the two sides round the width of a trigger with a fraction differently for the popup's own.
const selectWidth = "w-16 min-w-none"

const letters = [{ label: "T", value: "t" }]

const cossTrigger = <CossButton aria-label="T" size="icon" variant="outline" />

const cossPopup = (kind: Kind, open: boolean): ReactNode =>
  ({
    combobox: (
      <CossCombobox items={["Popup"]} key="T" open={open}>
        <CossComboboxTrigger render={cossTrigger}>T</CossComboboxTrigger>
        <CossComboboxPopup aria-label="Letters">Popup</CossComboboxPopup>
      </CossCombobox>
    ),
    dialog: (
      <CossDialog key="T" open={open}>
        <CossDialogTrigger render={cossTrigger}>T</CossDialogTrigger>
        <CossDialogPopup showCloseButton={false}>
          <CossDialogTitle>Popup</CossDialogTitle>
        </CossDialogPopup>
      </CossDialog>
    ),
    menu: (
      <CossMenu key="T" open={open}>
        <CossMenuTrigger render={cossTrigger}>T</CossMenuTrigger>
        <CossMenuPopup>
          <CossMenuItem>Popup</CossMenuItem>
        </CossMenuPopup>
      </CossMenu>
    ),
    popover: (
      <CossPopover key="T" open={open}>
        <CossPopoverTrigger render={cossTrigger}>T</CossPopoverTrigger>
        <CossPopoverPopup>Popup</CossPopoverPopup>
      </CossPopover>
    ),
    "preview-card": (
      <CossPreviewCard key="T" open={open}>
        <CossPreviewCardTrigger render={<CossButton render={<a href="#t" />} size="icon" variant="outline" />}>
          T
        </CossPreviewCardTrigger>
        <CossPreviewCardPopup>Popup</CossPreviewCardPopup>
      </CossPreviewCard>
    ),
    select: (
      <CossSelect defaultValue="t" items={letters} key="T" open={open}>
        <CossSelectTrigger aria-label="T" className={selectWidth}>
          <CossSelectValue />
        </CossSelectTrigger>
        <CossSelectPopup>
          <CossSelectItem value="t">T</CossSelectItem>
        </CossSelectPopup>
      </CossSelect>
    ),
    tooltip: (
      <CossTooltip key="T" open={open}>
        <CossTooltipTrigger render={cossTrigger}>T</CossTooltipTrigger>
        <CossTooltipPopup>Popup</CossTooltipPopup>
      </CossTooltip>
    )
  })[kind]

type Drawn = View.Content<never, any> | undefined

const iconButton = (h: H, element: ReturnType<H["button"]["attr"]>) =>
  Button(h, { element, size: "icon", variant: "outline" }).attr("aria-label", "T").children("T")

/** Draws one kind of popup around the group it is in: `draw` gets its trigger and its popup. */
const withPopup: Readonly<
  Record<Kind, (h: H, open: boolean, draw: (trigger: Drawn, popup: Drawn) => Drawn) => unknown>
> = {
  combobox: (h, open, draw) =>
    Combobox(h, {
      props: {
        ...comboboxDefaults,
        inputInPopup: true,
        inputValue: "",
        items: [{ value: "t", label: "Popup" }],
        open,
        value: ""
      },
      onEmit: () => undefined,
      view: (combobox) =>
        draw(iconButton(h, ComboboxTrigger(h, combobox)), ComboboxPopup(h, combobox).children("Popup")) as never
    }),
  dialog: (h, open, draw) =>
    Dialog(h, {
      props: { open },
      onEmit: () => undefined,
      view: (dialog) =>
        draw(
          iconButton(h, DialogTrigger(h, dialog)),
          DialogPopup(h, dialog, { showCloseButton: false })?.children(DialogTitle(h, dialog).children("Popup"))
        ) as never
    }),
  menu: (h, open, draw) =>
    Menu(h, {
      props: { ...menuDefaults, items: letters, open },
      onEmit: ignore,
      view: (menu) =>
        draw(
          iconButton(h, MenuTrigger(h, menu)),
          MenuPopup(h, menu).children(MenuItem(h, menu, { value: "t" }).children("Popup"))
        ) as never
    }),
  popover: (h, open, draw) =>
    Popover(h, {
      props: { ...popoverDefaults, open },
      onEmit: ignore,
      view: (popover) =>
        draw(iconButton(h, PopoverTrigger(h, popover)), PopoverPopup(h, popover)?.children("Popup")) as never
    }),
  "preview-card": (h, open, draw) =>
    PreviewCard(h, {
      props: { ...previewCardDefaults, open },
      onEmit: ignore,
      view: (previewCard) =>
        draw(
          Button(h, {
            element: PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "#t") }),
            size: "icon",
            variant: "outline"
          }).children("T"),
          PreviewCardPopup(h, previewCard)?.children("Popup")
        ) as never
    }),
  select: (h, open, draw) =>
    Select(h, {
      props: { ...selectDefaults, items: letters, open, value: "t" },
      onEmit: ignore,
      view: (select) =>
        draw(
          SelectTrigger(h, select, { class: selectWidth }).attr("aria-label", "T").children(SelectValue(h, select)),
          SelectPopup(h, select).children(SelectItem(h, select, { value: "t" }).children("T"))
        ) as never
    }),
  tooltip: (h, open, draw) =>
    Tooltip(h, {
      props: { ...tooltipDefaults, open },
      onEmit: ignore,
      view: (tooltip) =>
        draw(iconButton(h, TooltipTrigger(h, tooltip)), TooltipPopup(h, tooltip).children("Popup")) as never
    })
}

/**
 * The lines the kit's own way of placing a popup leaves, whose numbers change
 * with the place of its trigger. None can be seen, and each is pinned in the
 * popup's own tests.
 */
const placement = [
  // The positioner draws nothing itself, and has the offset as its padding. The popup in it is compared whole.
  /^div\[2\] > (popover|preview-card)-positioner: /,
  // The kit's tooltip doesn't size its popup by variables, nor resize it between two triggers.
  /^div\[2\] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"$/,
  /^div\[2\] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"$/,
  /^div\[2\] > tooltip-positioner > tooltip-popup: inset-inline-end, right "-0\.\d+px" is "0px"$/,
  /^div\[2\] > tooltip-positioner > tooltip-popup: --(popup|positioner)-(width|height)\b[^"]* "[^"]+" is undefined$/,
  /^div\[2\] > tooltip-positioner > tooltip-popup: --transform-origin /
]

/** Every line of `rendered` but those of `placement`. */
const besidePlacement = (result: ParityResult) =>
  result.rendered.filter((line) => !placement.some((allowed) => allowed.test(line)))

/** Highlights the first item of an open select, as opening it with the keyboard does. */
const highlightFirst = async () => {
  await userEvent.keyboard("{Home}")
}

const around = { first: [[], ["A", "B"]], middle: [["A"], ["B"]], last: [["A", "B"], []] } as const

describe("a group with a popup of any kind", () => {
  const inGroup = (
    kind: Kind,
    options: {
      readonly open: boolean
      readonly orientation: "horizontal" | "vertical"
      readonly position: Position
      /** Writes the popup at an end of the group, not after its trigger. */
      readonly popupAt?: "first" | "last" | undefined
    }
  ) => {
    const { open, orientation, popupAt, position } = options
    const line = orientation === "vertical" ? "horizontal" : "vertical"
    const [before, after] = around[position]
    const cossButton = (name: string) => <CossButton key={name} variant="outline">{name}</CossButton>
    const button = (h: H, name: string) => Button(h, { variant: "outline" }).children(name)
    return parityInRoom({
      reference: (
        <CossGroup orientation={orientation}>
          {[...before.map(cossButton), cossPopup(kind, open), ...after.map(cossButton)].flatMap((control, index) =>
            index === 0 ? [control] : [<CossGroupSeparator key={index} orientation={line} />, control]
          )}
        </CossGroup>
      ),
      effect: (h) =>
        withPopup[kind](h, open, (trigger, popup) => {
          const controls: ReadonlyArray<ReadonlyArray<Drawn>> = [
            ...before.map((name) => [button(h, name)]),
            popupAt === undefined ? [trigger, popup] : [trigger],
            ...after.map((name) => [button(h, name)])
          ]
          return Group(h, { orientation }).children(
            popupAt === "first" ? popup : undefined,
            controls.flatMap((control, index) =>
              index === 0 ? control : [GroupSeparator(h, { props: { orientation: line } }), ...control]
            ),
            popupAt === "last" ? popup : undefined
          )
        }),
      interact: async (body) => {
        expectShown(kind, open)(body)
        if (kind === "select" && open) await highlightFirst()
      }
    })
  }

  for (const kind of Object.keys(popupSlots) as ReadonlyArray<Kind>) {
    for (const theme of ["light", "dark"] as const) {
      for (const orientation of ["horizontal", "vertical"] as const) {
        for (const position of ["first", "middle", "last"] as const) {
          for (const open of [false, true]) {
            it(`${kind} of the ${position} control, ${orientation}, ${theme}, ${open ? "open" : "closed"}`, async () => {
              if (theme === "dark") dark()
              const result = await inGroup(kind, { open, orientation, position })
              expect(result.pixels).toEqual([])
              expect(besidePlacement(result)).toEqual([])
            })
          }
        }
      }
    }
    for (const [position, popupAt] of [["first", "last"], ["last", "first"]] as const) {
      for (const open of [false, true]) {
        it(`${kind} of the ${position} control, its popup written ${popupAt}, vertical, dark, ${open ? "open" : "closed"}`, async () => {
          dark()
          const result = await inGroup(kind, { open, orientation: "vertical", popupAt, position })
          expect(result.pixels).toEqual([])
          expect(besidePlacement(result)).toEqual([])
        })
      }
    }
  }

  for (const open of [false, true]) {
    it(`a tooltip of the only control, vertical, dark, ${open ? "open" : "closed"}`, async () => {
      dark()
      const result = await parityInRoom({
        reference: <CossGroup orientation="vertical">{cossPopup("tooltip", open)}</CossGroup>,
        effect: (h) =>
          withPopup.tooltip(
            h,
            open,
            (trigger, popup) => Group(h, { orientation: "vertical" }).children(trigger, popup)
          ),
        interact: expectShown("tooltip", open)
      })
      expect(result.pixels).toEqual([])
      expect(besidePlacement(result)).toEqual([])
    })
  }

  for (const orientation of ["horizontal", "vertical"] as const) {
    const line = orientation === "vertical" ? "horizontal" : "vertical"

    it(`an open tooltip beside a focused input keeps the separator lit, ${orientation}`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup orientation={orientation}>
            {cossPopup("tooltip", true)}
            <CossGroupSeparator orientation={line} />
            <CossInput aria-label="Url" type="text" />
          </CossGroup>
        ),
        effect: (h) =>
          withPopup.tooltip(h, true, (trigger, popup) =>
            Group(h, { orientation }).children(
              trigger,
              popup,
              GroupSeparator(h, { props: { orientation: line } }),
              Input(h).attrs({ "aria-label": "Url", type: "text" })
            )),
        interact: (body) => {
          expectShown("tooltip", true)(body)
          body.querySelector("input")!.focus()
        }
      })
      expect(result.pixels).toEqual([])
      expect(besidePlacement(result)).toEqual([])
    })
  }
})

describe("a popup written away from its trigger", () => {
  for (const place of ["before the first control", "after the last control"] as const) {
    const first = place === "before the first control"

    for (const theme of ["light", "dark"] as const) {
      for (const orientation of ["horizontal", "vertical"] as const) {
        const line = orientation === "vertical" ? "horizontal" : "vertical"
        const draw = (h: H, trigger: Drawn, popup: Drawn, options: { readonly selectLast: boolean }) => {
          const input = Input(h).attrs({ "aria-label": "Url", type: "text" })
          const separator = GroupSeparator(h, { props: { orientation: line } })
          return Group(h, { orientation }).children(
            first ? popup : undefined,
            ...(options.selectLast ? [input, separator, trigger] : [trigger, separator, input]),
            first ? undefined : popup
          )
        }

        for (const selectLast of [false, true]) {
          it(`${place}: a focused select ${selectLast ? "after" : "before"} an input, ${orientation}, ${theme}`, async () => {
            if (theme === "dark") dark()
            const input = <CossInput aria-label="Url" key="input" type="text" />
            const separator = <CossGroupSeparator key="separator" orientation={line} />
            const select = cossPopup("select", false)
            const result = await parityInRoom({
              reference: (
                <CossGroup orientation={orientation}>
                  {selectLast ? [input, separator, select] : [select, separator, input]}
                </CossGroup>
              ),
              effect: (h) => withPopup.select(h, false, (trigger, popup) => draw(h, trigger, popup, { selectLast })),
              interact: focusOn("[data-slot=select-trigger]"),
              scope: "[data-slot=group]"
            })
            expect(result.pixels).toEqual([])
            expect(result.rendered).toEqual([])
          })
        }

        for (const open of [false, true]) {
          it(`${place}: a menu, ${orientation}, ${theme}, ${open ? "open" : "closed"}`, async () => {
            if (theme === "dark") dark()
            const result = await parityInRoom({
              reference: (
                <CossGroup orientation={orientation}>
                  {cossPopup("menu", open)}
                  <CossGroupSeparator orientation={line} />
                  <CossButton variant="outline">B</CossButton>
                </CossGroup>
              ),
              effect: (h) =>
                withPopup.menu(h, open, (trigger, popup) =>
                  Group(h, { orientation }).children(
                    first ? popup : undefined,
                    trigger,
                    GroupSeparator(h, { props: { orientation: line } }),
                    Button(h, { variant: "outline" }).children("B"),
                    first ? undefined : popup
                  )),
              interact: expectShown("menu", open)
            })
            expect(result.pixels).toEqual([])
            expect(result.rendered).toEqual([])
          })
        }
      }
    }
  }
})

describe("a group with an input group", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const position of ["first", "last"] as const) {
      it(`${position}, the focus in the open menu of its addon, ${theme}`, async () => {
        if (theme === "dark") dark()
        const button = <CossButton key="A" variant="outline">A</CossButton>
        const separator = <CossGroupSeparator key="separator" />
        const inputGroup = (
          <CossInputGroup key="input">
            <CossInputGroupInput aria-label="Url" />
            <CossInputGroupAddon align="inline-end">{cossPopup("menu", true)}</CossInputGroupAddon>
          </CossInputGroup>
        )
        const result = await parityInRoom({
          reference: (
            <CossGroup>
              {position === "first" ? [inputGroup, separator, button] : [button, separator, inputGroup]}
            </CossGroup>
          ),
          effect: (h) =>
            withPopup.menu(h, true, (trigger, popup) => {
              const controls = [
                Button(h, { variant: "outline" }).children("A"),
                GroupSeparator(h),
                InputGroup(h).children(
                  InputGroupInput(h).attr("aria-label", "Url"),
                  InputGroupAddon(h, { align: "inline-end" }).children(trigger, popup)
                )
              ]
              return Group(h).children(position === "first" ? controls.toReversed() : controls)
            }),
          interact: async (body) => {
            const popup = body.querySelector<HTMLElement>("[data-slot=menu-popup]")!
            popup.focus()
            await userEvent.keyboard("{Home}")
            await expect.poll(() => popup.querySelector("[data-highlighted]")).not.toBeNull()
            expect(popup.contains(document.activeElement)).toBe(true)
          }
        })
        expect(result.pixels).toEqual([])
        // `:has` sees the focus in the popup, as the kit draws it inside. Nothing overlaps the input group there.
        expect(result.rendered).toMatchInlineSnapshot(`
          [
            "div > group > input-group: z-index "auto" is "1"",
          ]
        `)
      })
    }
  }
})

describe("a group with a pressed toggle", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const pressed of ["A", "B", "C"]) {
      it(`${pressed} of three, ${theme}`, async () => {
        if (theme === "dark") dark()
        const result = await parity({
          reference: (
            <CossGroup>
              {["A", "B", "C"].flatMap((name, index) => [
                index > 0 && <CossGroupSeparator key={index} />,
                <CossToggle key={name} pressed={name === pressed} variant="outline">{name}</CossToggle>
              ])}
            </CossGroup>
          ),
          effect: (h) =>
            Group(h).children(
              ["A", "B", "C"].flatMap((name, index) => [
                index > 0 && GroupSeparator(h),
                Toggle(h, { props: { pressed: name === pressed }, variant: "outline" }).children(name)
              ])
            )
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }
})

describe("a group in text styled another way", () => {
  for (const kind of ["menu", "select", "tooltip"] as const) {
    it(`${kind}, open`, async () => {
      const text = "font-mono text-xl uppercase whitespace-nowrap"
      const result = await parityInRoom({
        reference: (
          <div className={text}>
            <CossGroup>
              <CossButton variant="outline">A</CossButton>
              <CossGroupSeparator />
              {cossPopup(kind, true)}
            </CossGroup>
          </div>
        ),
        effect: (h) =>
          withPopup[kind](h, true, (trigger, popup) =>
            h.div.class(text).children(
              Group(h).children(Button(h, { variant: "outline" }).children("A"), GroupSeparator(h), trigger, popup)
            )),
        interact: async (body) => {
          expectShown(kind, true)(body)
          if (kind === "select") await highlightFirst()
        }
      })
      expect(result.pixels).toEqual([])
      expect(besidePlacement(result)).toEqual([])
    })
  }
})

interface Option {
  readonly label: string
  readonly value: string
}

interface SelectCase {
  readonly label: string
  readonly items: ReadonlyArray<Option>
  readonly value: string
  readonly open?: boolean | undefined
}

const cossSelect = (c: SelectCase) => (
  <CossSelect defaultValue={c.value} items={c.items} open={c.open ?? false}>
    <CossSelectTrigger aria-label={c.label} className="w-fit min-w-none">
      <CossSelectValue />
    </CossSelectTrigger>
    <CossSelectPopup>
      {c.items.map(({ label, value }) => <CossSelectItem key={value} value={value}>{label}</CossSelectItem>)}
    </CossSelectPopup>
  </CossSelect>
)

/** A select drawn around the group it is in: `draw` gets its trigger and its popup. */
const withSelect = (
  h: H,
  c: SelectCase,
  draw: (parts: ReadonlyArray<View.Content<never, any> | undefined>) => View.Content<never, any>
) =>
  Select(h, {
    key: c.label,
    props: {
      ...selectDefaults,
      items: c.items,
      open: c.open ?? false,
      value: c.value
    },
    onEmit: ignore,
    view: (select) =>
      draw([
        SelectTrigger(h, select, { class: "w-fit min-w-none" })
          .attr("aria-label", c.label)
          .children(SelectValue(h, select)),
        SelectPopup(h, select).children(
          c.items.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
        )
      ]) as never
  })

const protocols: SelectCase = {
  label: "Protocol",
  value: "https",
  items: [{ label: "https://", value: "https" }, { label: "http://", value: "http" }]
}
const domains: SelectCase = {
  label: "Domain extension",
  value: "com",
  items: [{ label: ".com", value: "com" }, { label: ".org", value: "org" }]
}

const states: ReadonlyArray<{ readonly name: string; readonly open?: boolean; readonly focus?: string }> = [
  { name: "closed" },
  { name: "open", open: true },
  { name: "the trigger focused with the keyboard", focus: "[data-slot=select-trigger]" }
]

/**
 * The first focus on a select's trigger puts the reference's closed popup in
 * the page, hidden: there the group alone is compared.
 */
const scopeOf = (focus: string | undefined) => focus === undefined ? undefined : "[data-slot=group]"

describe("a group with a select", () => {
  for (const state of states) {
    const interact = async (body: HTMLElement) => {
      expectShown("select", state.open === true)(body)
      if (state.open === true) await highlightFirst()
      if (state.focus !== undefined) await focusOn(state.focus)(body)
    }

    it(`p-group-18: before an input, ${state.name}`, async () => {
      const c = { ...protocols, open: state.open }
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="URL input">
            {cossSelect(c)}
            <CossGroupSeparator />
            <CossInput aria-label="IP address" id="ip" placeholder="192.168.1.1" type="text" />
          </CossGroup>
        ),
        effect: (h) =>
          withSelect(h, c, (select) =>
            Group(h).attr("aria-label", "URL input").children(
              select,
              GroupSeparator(h),
              Input(h).attrs({ "aria-label": "IP address", id: "ip", placeholder: "192.168.1.1", type: "text" })
            )),
        interact,
        scope: scopeOf(state.focus)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })

    it(`p-group-19: after an input, ${state.name}`, async () => {
      const c = { ...domains, open: state.open }
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="Domain input">
            <CossInput aria-label="Domain name" id="domain" placeholder="example" type="text" />
            <CossGroupSeparator />
            {cossSelect(c)}
          </CossGroup>
        ),
        effect: (h) =>
          withSelect(h, c, (select) =>
            Group(h).attr("aria-label", "Domain input").children(
              Input(h).attrs({ "aria-label": "Domain name", id: "domain", placeholder: "example", type: "text" }),
              GroupSeparator(h),
              select
            )),
        interact,
        scope: scopeOf(state.focus)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  for (const focus of ["[aria-label=Protocol]", "[aria-label='Domain extension']"]) {
    it(`p-group-15: two selects around an input, ${focus} focused`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="URL search">
            {cossSelect(protocols)}
            <CossGroupSeparator />
            <CossInput aria-label="URL" className="flex-1" defaultValue="coss.com" id="search" type="text" />
            <CossGroupSeparator />
            {cossSelect(domains)}
            <CossGroupSeparator />
            <CossButton aria-label="Search" size="icon" variant="outline">
              <LucidePlus aria-hidden="true" />
            </CossButton>
          </CossGroup>
        ),
        effect: (h) =>
          withSelect(
            h,
            protocols,
            (protocol) =>
              withSelect(h, domains, (domain) =>
                Group(h).attr("aria-label", "URL search").children(
                  protocol,
                  GroupSeparator(h),
                  Input(h, { class: "flex-1" }).attrs({
                    "aria-label": "URL",
                    id: "search",
                    type: "text",
                    value: "coss.com"
                  }),
                  GroupSeparator(h),
                  domain,
                  GroupSeparator(h),
                  Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Search").children(PlusIcon(h))
                ))
          ),
        interact: focusOn(focus),
        scope: scopeOf(focus)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }
})

const cossNumberField = (label: string, placeholder: string) => (
  <CossNumberField className="gap-0" render={<CossNumberFieldGroup />}>
    <CossNumberFieldInput aria-label={label} className="text-left" placeholder={placeholder} />
  </CossNumberField>
)

const numberField = (
  h: H,
  label: string,
  placeholder: string,
  draw: (field: View.Content<never, any>) => View.Content<never, any>
) =>
  NumberField(h, {
    key: label,
    props: { value: null },
    onEmit: () => undefined,
    view: (field) =>
      draw(
        NumberFieldRoot(h, field, { group: true, class: "gap-0" }).children(
          NumberFieldInput(h, field, { class: "text-left" }).attrs({ "aria-label": label, placeholder })
        )
      ) as never
  })

describe("a group with a number field", () => {
  for (const focus of ["[aria-label=Currency]", "[aria-label='Enter the amount']"]) {
    it(`p-group-14: a select and an amount, ${focus} focused`, async () => {
      const currency: SelectCase = { ...domains, label: "Currency" }
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="Payment amount">
            <CossGroup aria-label="Amount input">
              {cossSelect(currency)}
              <CossGroupSeparator />
              {cossNumberField("Enter the amount", "10")}
            </CossGroup>
            <CossGroup aria-label="Submit">
              <CossButton aria-label="Send" size="icon" variant="outline">
                <LucidePlus aria-hidden="true" />
              </CossButton>
            </CossGroup>
          </CossGroup>
        ),
        effect: (h) =>
          withSelect(
            h,
            currency,
            (select) =>
              numberField(h, "Enter the amount", "10", (amount) =>
                Group(h).attr("aria-label", "Payment amount").children(
                  Group(h).attr("aria-label", "Amount input").children(select, GroupSeparator(h), amount),
                  Group(h).attr("aria-label", "Submit").children(
                    Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Send").children(PlusIcon(h))
                  )
                ))
          ),
        interact: focusOn(focus),
        scope: scopeOf(focus)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  for (const focus of ["Min value", "Max value"]) {
    it(`p-group-22: a range, ${focus} focused`, async () => {
      const result = await parityInRoom({
        reference: (
          <CossGroup aria-label="Range input">
            {cossNumberField("Min value", "From")}
            <CossGroupSeparator />
            {cossNumberField("Max value", "To")}
          </CossGroup>
        ),
        effect: (h) =>
          numberField(
            h,
            "Min value",
            "From",
            (min) =>
              numberField(h, "Max value", "To", (max) =>
                Group(h).attr("aria-label", "Range input").children(min, GroupSeparator(h), max))
          ),
        interact: focusOn(`[aria-label='${focus}']`)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  for (const theme of ["light", "dark"] as const) {
    it(`a range, vertical, ${theme}`, async () => {
      if (theme === "dark") dark()
      const result = await parity({
        reference: (
          <CossGroup aria-label="Range input" orientation="vertical">
            {cossNumberField("Min value", "From")}
            <CossGroupSeparator orientation="horizontal" />
            {cossNumberField("Max value", "To")}
          </CossGroup>
        ),
        effect: (h) =>
          numberField(
            h,
            "Min value",
            "From",
            (min) =>
              numberField(h, "Max value", "To", (max) =>
                Group(h, { orientation: "vertical" }).attr("aria-label", "Range input").children(
                  min,
                  GroupSeparator(h, { props: { orientation: "horizontal" } }),
                  max
                ))
          )
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("p-group-22: each field a child that draws itself, the first focused", async () => {
    const field = (h: H, label: string, placeholder: string) =>
      NumberField(h, {
        key: label,
        props: { value: null },
        onEmit: () => undefined,
        view: (parts) =>
          NumberFieldRoot(h, parts, { class: "gap-0", group: true }).children(
            NumberFieldInput(h, parts, { class: "text-left" }).attrs({ "aria-label": label, placeholder })
          )
      })
    const result = await parityInRoom({
      reference: (
        <CossGroup aria-label="Range input">
          {cossNumberField("Min value", "From")}
          <CossGroupSeparator />
          {cossNumberField("Max value", "To")}
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Range input").children(
          field(h, "Min value", "From"),
          GroupSeparator(h),
          field(h, "Max value", "To")
        ),
      interact: focusOn("[aria-label='Min value']")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

describe("the highlight of the separators", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const name of ["A", "B"]) {
      it(`beside the hovered button ${name}, ${theme}`, async () => {
        if (theme === "dark") dark()
        const result = await parity({
          reference: (
            <CossGroup>
              <CossButton id="A" variant="outline">A</CossButton>
              <CossGroupSeparator />
              <CossButton id="B" variant="outline">B</CossButton>
              <CossGroupSeparator />
              <CossButton id="C" variant="outline">C</CossButton>
            </CossGroup>
          ),
          effect: (h) =>
            Group(h).children(
              Button(h, { variant: "outline" }).id("A").children("A"),
              GroupSeparator(h),
              Button(h, { variant: "outline" }).id("B").children("B"),
              GroupSeparator(h),
              Button(h, { variant: "outline" }).id("C").children("C")
            ),
          interact: async (body) => {
            await userEvent.hover(body.querySelector("#C")!)
            await userEvent.hover(body.querySelector(`#${name}`)!)
          }
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  for (const orientation of ["horizontal", "vertical"] as const) {
    it(`around a button focused with the keyboard, ${orientation}`, async () => {
      const line = orientation === "vertical" ? "horizontal" : "vertical"
      const result = await parity({
        reference: (
          <div className="p-4">
            <CossGroup orientation={orientation}>
              <CossButton variant="outline">A</CossButton>
              <CossGroupSeparator orientation={line} />
              <CossButton id="B" variant="outline">B</CossButton>
              <CossGroupSeparator orientation={line} />
              <CossInput aria-label="C" type="text" />
            </CossGroup>
          </div>
        ),
        effect: (h) =>
          h.div.class("p-4").children(
            Group(h, { orientation }).children(
              Button(h, { variant: "outline" }).children("A"),
              GroupSeparator(h, { props: { orientation: line } }),
              Button(h, { variant: "outline" }).id("B").children("B"),
              GroupSeparator(h, { props: { orientation: line } }),
              Input(h).attrs({ "aria-label": "C", type: "text" })
            )
          ),
        interact: focusOn("#B")
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }
})

describe("a group with children of the caller's own", () => {
  it("text, a plain element and a component without a data-slot", async () => {
    dark()
    const box = "w-24 border"
    const result = await parity({
      reference: (
        <CossGroup orientation="vertical">
          <CossButton variant="outline">A</CossButton>
          <div className={box}>
            <CossButton variant="outline">B</CossButton>
          </div>
          <CossScrollArea className="h-10 border">C</CossScrollArea>
          <CossButton variant="outline">D</CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h, { orientation: "vertical" }).children(
          Button(h, { variant: "outline" }).children("A"),
          h.div.class(box).children(Button(h, { variant: "outline" }).children("B")),
          ScrollArea(h, { class: "h-10 border", children: ["C"] }),
          Button(h, { variant: "outline" }).children("D")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

describe("a vertical group that ends in a plain element, dark", () => {
  for (const open of [undefined, false, true]) {
    it(open === undefined ? "after a button" : `after a tooltip, ${open ? "open" : "closed"}`, async () => {
      dark()
      const box = "w-24 border"
      const result = await parityInRoom({
        reference: (
          <CossGroup orientation="vertical">
            <CossButton variant="outline">A</CossButton>
            {open === undefined ? <CossButton variant="outline">T</CossButton> : cossPopup("tooltip", open)}
            <div className={box}>Total</div>
          </CossGroup>
        ),
        effect: (h) => {
          const draw = (trigger: Drawn, popup: Drawn) =>
            Group(h, { orientation: "vertical" }).children(
              Button(h, { variant: "outline" }).children("A"),
              trigger,
              popup,
              h.div.class(box).children("Total")
            )
          return open === undefined
            ? draw(Button(h, { variant: "outline" }).children("T"), undefined)
            : withPopup.tooltip(h, open, draw)
        }
      })
      expect(result.pixels).toEqual([])
      expect(besidePlacement(result)).toEqual([])
    })
  }
})

describe("a group with a label as text", () => {
  it("p-group-7: before the input", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Domain input">
          <CossGroupText render={<CossLabel aria-label="Domain" htmlFor="domain" />}>https://</CossGroupText>
          <CossGroupSeparator />
          <CossInput aria-label="Domain" defaultValue="coss.com" id="domain" type="text" />
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Domain input").children(
          LabelText(h, "Domain", "domain").children("https://"),
          GroupSeparator(h),
          Input(h).attrs({ "aria-label": "Domain", id: "domain", type: "text", value: "coss.com" })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-group-8: after the input", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Domain input">
          <CossInput aria-label="Domain" defaultValue="coss" id="domain-suffix" type="text" />
          <CossGroupSeparator />
          <CossGroupText render={<CossLabel aria-label="Domain suffix" htmlFor="domain-suffix" />}>.com</CossGroupText>
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Domain input").children(
          Input(h).attrs({ "aria-label": "Domain", id: "domain-suffix", type: "text", value: "coss" }),
          GroupSeparator(h),
          LabelText(h, "Domain suffix", "domain-suffix").children(".com")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

describe("a group on a touch screen", () => {
  const touch = (enabled: boolean) => cdp().send("Emulation.setTouchEmulationEnabled", { enabled })
  afterEach(() => touch(false))

  for (const orientation of ["horizontal", "vertical"] as const) {
    it(`${orientation}, one of its groups in a wrapper without a box`, async () => {
      await touch(true)
      await expect.poll(() => matchMedia("(pointer: coarse)").matches).toBe(true)
      const result = await parity({
        reference: (
          <CossGroup className="border" orientation={orientation}>
            <CossGroup>
              <CossButton variant="outline">A</CossButton>
            </CossGroup>
            <CossGroup>
              <CossButton variant="outline">B</CossButton>
            </CossGroup>
          </CossGroup>
        ),
        effect: (h) =>
          Group(h, { class: "border", orientation }).children(
            Group(h).children(Button(h, { variant: "outline" }).children("A")),
            h.div.class("contents").children(Group(h).children(Button(h, { variant: "outline" }).children("B")))
          )
      })
      expect(result.pixels).toEqual([])
    })
  }
})
