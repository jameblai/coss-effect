import { Button as CossButton, buttonVariants as cossButtonVariants } from "@coss/ui/components/button"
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
import { Label as CossLabel } from "@coss/ui/components/label"
import {
  InputGroup as CossInputGroup,
  InputGroupAddon as CossInputGroupAddon,
  InputGroupInput as CossInputGroupInput
} from "@coss/ui/components/input-group"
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
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Combobox, Dialog, Menu, NumberField, Popover, PreviewCard, Select, Tooltip } from "effect/ui/kit"
import type { ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { ComboboxPopup, ComboboxTrigger } from "#ui/combobox"
import { DialogPopup, DialogTitle, DialogTrigger } from "#ui/dialog"
import { EllipsisIcon, PlusIcon } from "#lib/icons"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Label } from "#ui/label"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { popoverDefaults, PopoverPopup, PopoverTitle, PopoverTrigger } from "#ui/popover"
import { previewCardDefaults, PreviewCardPopup, PreviewCardTrigger } from "#ui/preview-card"
import { ScrollArea } from "#ui/scroll-area"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Button, buttonVariants } from "#ui/button"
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
import { parity } from "../support/parity.tsx"
import { EllipsisIcon as LucideEllipsis, PlusIcon as LucidePlus } from "lucide-react"
import { cn } from "#lib/cn"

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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    // The generated id is coss Input's own (Base UI's field control), owned by #ui/input, not by the group.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("p-group-16: the separator lights up while the input after it has focus", async () => {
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    // The generated id is coss Input's own (Base UI's field control), owned by #ui/input, not by the group.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
          GroupText(h, { class: cn(buttonVariants({ size: "sm", variant: "outline" }), "pointer-events-none") }).children(
            PlusIcon(h),
            "Member"
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("groupVariants for another element", async () => {
    const result = await parity({
      reference: <div className={cossGroupVariants({ orientation: "vertical", className: "w-full p-2" })} />,
      effect: (h) => h.div.class(groupVariants({ orientation: "vertical", class: "w-full p-2" }))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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

/**
 * The group alone: the popup's own look and place are its port's tests. Base UI
 * moves it to the end of <body>, and the group draws the kit's in a boxless
 * wrapper, both taken out once everything is measured.
 */
const groupOnly = {
  scope: "[data-slot=group]",
  remove: {
    reference: ["[data-base-ui-portal]", "[data-slot=group] > span[aria-owns]"],
    effect: ["[data-slot=group] > div[style*=contents]"]
  }
}

// What `groupOnly` takes out while a popup is open: where each side puts it, not how the group looks.
const portal = `reference only: <div> (removed by "[data-base-ui-portal]")`
const popupInPlace = [
  portal,
  `reference only: <span aria-owns="…"> (removed by "[data-slot=group] > span[aria-owns]")`,
  `effect only: <div> (removed by "[data-slot=group] > div[style*=contents]")`
]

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
    { name: "p-group-6: default buttons", button: "default", icon: "icon", variant: "default", separator: "bg-primary/72" }
  ] as const
  for (const c of cases) {
    for (const open of [false, true]) {
      it(`${c.name}, ${open ? "open" : "closed"}`, async () => {
        const disabled = "disabled" in c
        const separator = "separator" in c ? c.separator : ""
        const result = await parity({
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
                  Button(h, { disabled, size: c.button, variant: c.variant }).children(PlusIcon(h), "Media"),
                  GroupSeparator(h, { class: separator }),
                  Button(h, { element: MenuTrigger(h, menu), size: c.icon, variant: c.variant })
                    .attr("aria-label", "Menu")
                    .children(EllipsisIcon(h, { class: "size-4" })),
                  MenuPopup(h, menu)?.children(
                    MenuItem(h, menu, { value: "edit" }).children("Edit"),
                    MenuItem(h, menu, { value: "archive" }).children("Archive")
                  )
                )
            }),
          ...groupOnly
        })
        expect(result.effectHtml.includes("menu-popup")).toBe(open)
        expect(result.referenceHtml.includes("menu-popup")).toBe(open)
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        // The kit hides the page behind an open menu from screen readers, and marks the trigger the menu hangs on.
        expect(result.deviations).toEqual(open
          ? [
            ...popupInPlace,
            `group > button[1]: aria-hidden (absent) is "true"`,
            `group > separator[1]: aria-hidden (absent) is "true"`,
            `group > button[2]: aria-hidden (absent) is "true"`,
            `group > separator[2]: aria-hidden (absent) is "true"`,
            `group > menu-trigger: data-menu-active (absent) is ""`
          ]
          : [])
      })
    }
  }
})

describe("a group with a tooltip or a popover", () => {
  for (const open of [false, true]) {
    const state = open ? "open" : "closed"

    it(`p-group-2: an input and a button with a tooltip, ${state}`, async () => {
      const result = await parity({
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
                TooltipPopup(h, tooltip)?.children(h.p("Copy to clipboard"))
              )
          }),
        ...groupOnly
      })
      expect(result.effectHtml.includes("tooltip-popup")).toBe(open)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([
        ...(open ? [portal, popupInPlace[2]] : []),
        `group > tooltip-trigger: id "(generated)" is (absent)`
      ])
    })

    it(`p-group-11: a button and a popover, ${state}`, async () => {
      const result = await parity({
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
        ...groupOnly
      })
      expect(result.effectHtml.includes("popover-popup")).toBe(open)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual(open ? popupInPlace : [])
    })

    it(`p-group-12: nested groups, a tooltip in an input group, ${state}`, async () => {
      const result = await parity({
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
              Group(h, { class: "[--radius-lg:9999px] [--radius:9999rem]" }).attr("aria-label", "Message composer").children(
                Group(h).attr("aria-label", "Attachments").children(
                  Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Attach file").children(PlusIcon(h))
                ),
                Group(h).attr("aria-label", "Message input").children(
                  InputGroup(h).children(
                    InputGroupInput(h).attrs({ id: "message", placeholder: "Send a message" }),
                    InputGroupAddon(h, { align: "inline-end" }).children(
                      Button(h, { element: TooltipTrigger(h, tooltip), size: "icon-xs", variant: "ghost" })
                        .attr("aria-label", "Voice Mode")
                        .children(PlusIcon(h)),
                      TooltipPopup(h, tooltip)?.children("Voice Mode")
                    )
                  )
                )
              )
          }),
        scope: "[data-slot=group]",
        remove: { reference: ["[data-base-ui-portal]"], effect: ["[data-slot=tooltip-positioner]"] }
      })
      expect(result.effectHtml.includes("tooltip-popup")).toBe(open)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations.map((line) => line.replace(/<div data-slot="tooltip-positioner".*?>/, "<positioner>"))).toEqual([
        ...(open ? [portal, `effect only: <positioner> (removed by "[data-slot=tooltip-positioner]")`] : []),
        `group > group[2] > input-group > input-group-addon > tooltip-trigger: id "(generated)" is (absent)`
      ])
    })

    it(`p-group-23: a combobox between two others, ${state}`, async () => {
      const result = await parity({
        reference: (
          <CossGroup>
            <CossGroupText className={cn(cossButtonVariants({ size: "sm", variant: "outline" }), "pointer-events-none")}>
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
            props: { inputInPopup: true, inputValue: "", items: [{ value: "alex", label: "Alex Chen" }], open, value: "" },
            onEmit: () => undefined,
            view: (combobox) =>
              Group(h).children(
                GroupText(h, {
                  class: cn(buttonVariants({ size: "sm", variant: "outline" }), "pointer-events-none")
                }).children(PlusIcon(h), "Member"),
                GroupSeparator(h),
                Button(h, { element: ComboboxTrigger(h, combobox), size: "sm", variant: "outline" }).children("Alex Chen"),
                ComboboxPopup(h, combobox, {})?.children("Members"),
                GroupSeparator(h),
                Button(h, { size: "icon-sm", variant: "outline" }).attr("aria-label", "Remove filter").children(PlusIcon(h))
              )
          }),
        ...groupOnly
      })
      expect(result.effectHtml.includes("combobox-popup")).toBe(open)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual(open ? popupInPlace : [])
    })
  }
})

type Kind = "combobox" | "dialog" | "menu" | "popover" | "preview-card" | "select" | "tooltip"
type Position = "first" | "middle" | "last"

const letters = [{ label: "T", value: "t" }]

const cossTrigger = <CossButton aria-label="T" size="icon" variant="outline" />

const cossPopup: Readonly<Record<Kind, ReactNode>> = {
  combobox: (
    <CossCombobox items={["Popup"]} key="T" open>
      <CossComboboxTrigger render={cossTrigger}>T</CossComboboxTrigger>
      <CossComboboxPopup aria-label="Letters">Popup</CossComboboxPopup>
    </CossCombobox>
  ),
  dialog: (
    <CossDialog key="T" open>
      <CossDialogTrigger render={cossTrigger}>T</CossDialogTrigger>
      <CossDialogPopup>
        <CossDialogTitle>Popup</CossDialogTitle>
      </CossDialogPopup>
    </CossDialog>
  ),
  menu: (
    <CossMenu key="T" open>
      <CossMenuTrigger render={cossTrigger}>T</CossMenuTrigger>
      <CossMenuPopup>
        <CossMenuItem>Popup</CossMenuItem>
      </CossMenuPopup>
    </CossMenu>
  ),
  popover: (
    <CossPopover key="T" open>
      <CossPopoverTrigger render={cossTrigger}>T</CossPopoverTrigger>
      <CossPopoverPopup>Popup</CossPopoverPopup>
    </CossPopover>
  ),
  "preview-card": (
    <CossPreviewCard key="T" open>
      <CossPreviewCardTrigger render={<CossButton render={<a href="#t" />} size="icon" variant="outline" />}>
        T
      </CossPreviewCardTrigger>
      <CossPreviewCardPopup>Popup</CossPreviewCardPopup>
    </CossPreviewCard>
  ),
  select: (
    <CossSelect defaultValue="t" items={letters} key="T" open>
      <CossSelectTrigger aria-label="T" className="w-fit min-w-none">
        <CossSelectValue />
      </CossSelectTrigger>
      <CossSelectPopup>
        <CossSelectItem value="t">T</CossSelectItem>
      </CossSelectPopup>
    </CossSelect>
  ),
  tooltip: (
    <CossTooltip key="T" open>
      <CossTooltipTrigger render={cossTrigger}>T</CossTooltipTrigger>
      <CossTooltipPopup>Popup</CossTooltipPopup>
    </CossTooltip>
  )
}

type Drawn = View.Content<never, any> | undefined

const iconButton = (h: H, element: ReturnType<H["button"]["attr"]>) =>
  Button(h, { element, size: "icon", variant: "outline" }).attr("aria-label", "T").children("T")

/** Draws an open popup of one kind around the group it is in: `draw` gets its trigger and its popup. */
const withPopup: Readonly<Record<Kind, (h: H, draw: (trigger: Drawn, popup: Drawn) => Drawn) => unknown>> = {
  combobox: (h, draw) =>
    Combobox(h, {
      props: { inputInPopup: true, inputValue: "", items: [{ value: "t", label: "Popup" }], open: true, value: "" },
      onEmit: () => undefined,
      view: (combobox) =>
        draw(iconButton(h, ComboboxTrigger(h, combobox)), ComboboxPopup(h, combobox)?.children("Popup")) as never
    }),
  dialog: (h, draw) =>
    Dialog(h, {
      props: { open: true },
      onEmit: () => undefined,
      view: (dialog) =>
        draw(
          iconButton(h, DialogTrigger(h, dialog)),
          DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Popup"))
        ) as never
    }),
  menu: (h, draw) =>
    Menu(h, {
      props: { ...menuDefaults, items: letters, open: true },
      onEmit: ignore,
      view: (menu) =>
        draw(
          iconButton(h, MenuTrigger(h, menu)),
          MenuPopup(h, menu)?.children(MenuItem(h, menu, { value: "t" }).children("Popup"))
        ) as never
    }),
  popover: (h, draw) =>
    Popover(h, {
      props: { ...popoverDefaults, open: true },
      onEmit: ignore,
      view: (popover) =>
        draw(iconButton(h, PopoverTrigger(h, popover)), PopoverPopup(h, popover)?.children("Popup")) as never
    }),
  "preview-card": (h, draw) =>
    PreviewCard(h, {
      props: { ...previewCardDefaults, open: true },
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
  select: (h, draw) =>
    Select(h, {
      props: { ...selectDefaults, items: letters, open: true, value: "t" },
      onEmit: ignore,
      view: (select) =>
        draw(
          SelectTrigger(h, select, { class: "w-fit min-w-none" }).attr("aria-label", "T").children(SelectValue(h, select)),
          SelectPopup(h, select)?.children(SelectItem(h, select, { value: "t" }).children("T"))
        ) as never
    }),
  tooltip: (h, draw) =>
    Tooltip(h, {
      props: { ...tooltipDefaults, open: true },
      onEmit: ignore,
      view: (tooltip) =>
        draw(iconButton(h, TooltipTrigger(h, tooltip)), TooltipPopup(h, tooltip)?.children("Popup")) as never
    })
}

const around = { first: [[], ["A", "B"]], middle: [["A"], ["B"]], last: [["A", "B"], []] } as const

describe("an open popup changes no control of its group", () => {
  const kinds: ReadonlyArray<Kind> = [
    "combobox",
    "dialog",
    "menu",
    "popover",
    "preview-card",
    "select",
    "tooltip"
  ]
  const themes = { light: "p-8", dark: "dark p-8" }
  const popupSlot = (kind: Kind) => `data-slot="${kind === "preview-card" ? "preview-card-content" : `${kind}-popup`}"`

  const inGroup = (
    kind: Kind,
    options: {
      readonly theme: keyof typeof themes
      readonly orientation: "horizontal" | "vertical"
      readonly position: Position
      /** Where the popup is written among the group's children: after its trigger unless set. */
      readonly written?: "first" | "last" | undefined
    }
  ) => {
    const { orientation, position, written } = options
    const line = orientation === "vertical" ? "horizontal" : "vertical"
    const [before, after] = around[position]
    const cossButton = (name: string) => <CossButton key={name} variant="outline">{name}</CossButton>
    const button = (h: H, name: string) => Button(h, { variant: "outline" }).children(name)
    return parity({
      reference: (
        <div className={themes[options.theme]}>
          <CossGroup orientation={orientation}>
            {[...before.map(cossButton), cossPopup[kind], ...after.map(cossButton)].flatMap((control, index) =>
              index === 0 ? [control] : [<CossGroupSeparator key={index} orientation={line} />, control]
            )}
          </CossGroup>
        </div>
      ),
      effect: (h) =>
        h.div.class(themes[options.theme]).children(
          withPopup[kind](h, (trigger, popup) => {
            const controls: ReadonlyArray<ReadonlyArray<Drawn>> = [
              ...before.map((name) => [button(h, name)]),
              [trigger, written === undefined && popup ? popup : undefined],
              ...after.map((name) => [button(h, name)])
            ]
            return Group(h, { orientation }).children(
              written === "first" ? popup : undefined,
              controls.flatMap((control, index) =>
                index === 0 ? control : [GroupSeparator(h, { props: { orientation: line } }), ...control]
              ),
              written === "last" ? popup : undefined
            )
          }) as never
        ),
      ...groupOnly
    })
  }

  for (const kind of kinds) {
    for (const theme of ["light", "dark"] as const) {
      for (const orientation of ["horizontal", "vertical"] as const) {
        for (const position of ["first", "middle", "last"] as const) {
          it(`${kind} of the ${position} control, ${orientation}, ${theme}`, async () => {
            const result = await inGroup(kind, { orientation, position, theme })
            expect(result.effectHtml).toContain(popupSlot(kind))
            expect(result.referenceHtml).toContain(popupSlot(kind))
            expect(result.design).toEqual([])
            expect(result.rendered).toEqual([])
          })
        }
      }
    }
    for (const [written, position] of [["last", "first"], ["first", "last"]] as const) {
      it(`${kind} written ${written} in the group, its trigger ${position}, vertical, dark`, async () => {
        const result = await inGroup(kind, { orientation: "vertical", position, theme: "dark", written })
        expect(result.effectHtml).toContain(popupSlot(kind))
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  it("a tooltip of the only control, vertical, dark", async () => {
    const result = await parity({
      reference: (
        <div className="dark">
          <CossGroup orientation="vertical">{cossPopup.tooltip}</CossGroup>
        </div>
      ),
      effect: (h) =>
        h.div.class("dark").children(
          withPopup.tooltip(h, (trigger, popup) => Group(h, { orientation: "vertical" }).children(trigger, popup)) as never
        ),
      ...groupOnly
    })
    expect(result.effectHtml).toContain(`data-slot="tooltip-popup"`)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const orientation of ["horizontal", "vertical"] as const) {
    it(`an open tooltip beside a focused input keeps the separator lit, ${orientation}`, async () => {
      const line = orientation === "vertical" ? "horizontal" : "vertical"
      const result = await parity({
        reference: (
          <CossGroup orientation={orientation}>
            <CossInput aria-label="Url" type="text" />
            <CossGroupSeparator orientation={line} />
            {cossPopup.tooltip}
          </CossGroup>
        ),
        effect: (h) =>
          withPopup.tooltip(h, (trigger, popup) =>
            Group(h, { orientation }).children(
              Input(h).attrs({ "aria-label": "Url", type: "text" }),
              // Written where it would come between the input and the separator.
              popup,
              GroupSeparator(h, { props: { orientation: line } }),
              trigger
            )),
        interact: (body) => body.querySelector("input")!.focus(),
        ...groupOnly
      })
      expect(result.effectHtml).toContain(`data-slot="tooltip-popup"`)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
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
  readonly name?: string | undefined
}

const cossSelect = (c: SelectCase) => (
  <CossSelect defaultValue={c.value} items={c.items} name={c.name} open={c.open ?? false}>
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
      value: c.value,
      ...(c.name === undefined ? {} : { name: c.name })
    },
    onEmit: ignore,
    view: (select) =>
      draw([
        SelectTrigger(h, select, { class: "w-fit min-w-none" })
          .attr("aria-label", c.label)
          .children(SelectValue(h, select)),
        SelectPopup(h, select)?.children(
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

interface SelectState {
  readonly name: string
  readonly select?: Partial<SelectCase>
  readonly focus?: string
  /** What differs from coss's document, in no order. */
  readonly deviations: ReadonlyArray<string>
}

const selectValue = `group > select-trigger > select-value: data-select-value (absent) is ""`
// The kit hides the page behind an open select from screen readers.
const hidden = [
  `group > input-control: aria-hidden (absent) is "true"`,
  `group > separator: aria-hidden (absent) is "true"`
]
const trigger = "[data-slot=select-trigger]"

const states: ReadonlyArray<SelectState> = [
  { name: "closed", deviations: [selectValue] },
  { name: "open", select: { open: true }, deviations: [...popupInPlace, ...hidden, selectValue] },
  { name: "the trigger focused with the keyboard", focus: trigger, deviations: [portal, selectValue] },
  { name: "with a name", select: { name: "choice" }, deviations: [selectValue] },
  {
    name: "with a name, open",
    select: { name: "choice", open: true },
    deviations: [...popupInPlace, ...hidden, selectValue]
  },
  {
    name: "with a name, the trigger focused with the keyboard",
    select: { name: "choice" },
    focus: trigger,
    deviations: [portal, selectValue]
  }
]

describe("a group with a select", () => {
  for (const state of states) {
    const interact = state.focus === undefined ? undefined : focusOn(state.focus)

    it(`p-group-18: before an input, ${state.name}`, async () => {
      const c = { ...protocols, ...state.select }
      const result = await parity({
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
        ...groupOnly
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect([...result.deviations].sort()).toEqual([...state.deviations].sort())
    })

    it(`p-group-19: after an input, ${state.name}`, async () => {
      const c = { ...domains, ...state.select }
      const result = await parity({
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
        ...groupOnly
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect([...result.deviations].sort()).toEqual([...state.deviations].sort())
    })
  }

  // Each select's portal is added once its trigger has had focus.
  for (
    const [focus, portals] of [
      ["[aria-label=Protocol]", [portal]],
      ["[aria-label='Domain extension']", [portal, portal]]
    ] as const
  ) {
    it(`p-group-15: two selects around an input, ${focus} focused`, async () => {
      const result = await parity({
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
          withSelect(h, protocols, (protocol) =>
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
              ))),
        interact: focusOn(focus),
        ...groupOnly
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([
        ...portals,
        `group > select-trigger[1] > select-value: data-select-value (absent) is ""`,
        `group > select-trigger[2] > select-value: data-select-value (absent) is ""`
      ])
    })
  }
})

const cossNumberField = (label: string, placeholder: string) => (
  <CossNumberField className="gap-0" render={<CossNumberFieldGroup />}>
    <CossNumberFieldInput aria-label={label} className="text-left" placeholder={placeholder} />
  </CossNumberField>
)

const numberField = (h: H, label: string, placeholder: string, draw: (field: View.Content<never, any>) => View.Content<never, any>) =>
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
      const result = await parity({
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
          withSelect(h, currency, (select) =>
            numberField(h, "Enter the amount", "10", (amount) =>
              Group(h).attr("aria-label", "Payment amount").children(
                Group(h).attr("aria-label", "Amount input").children(select, GroupSeparator(h), amount),
                Group(h).attr("aria-label", "Submit").children(
                  Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Send").children(PlusIcon(h))
                )
              ))),
        interact: focusOn(focus),
        ...groupOnly
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([
        portal,
        `group > group[1] > select-trigger > select-value: data-select-value (absent) is ""`
      ])
    })
  }

  for (const focus of ["Min value", "Max value"]) {
    it(`p-group-22: a range, ${focus} focused`, async () => {
      const result = await parity({
        reference: (
          <CossGroup aria-label="Range input">
            {cossNumberField("Min value", "From")}
            <CossGroupSeparator />
            {cossNumberField("Max value", "To")}
          </CossGroup>
        ),
        effect: (h) =>
          numberField(h, "Min value", "From", (min) =>
            numberField(h, "Max value", "To", (max) =>
              Group(h).attr("aria-label", "Range input").children(min, GroupSeparator(h), max))),
        interact: focusOn(`[aria-label='${focus}']`),
        ...groupOnly
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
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
    const result = await parity({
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
      interact: focusOn("[aria-label='Min value']"),
      ...groupOnly
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })
})

describe("a group with children of the caller's own", () => {
  it("text, a plain element and a component without a data-slot", async () => {
    const box = "w-24 border"
    const result = await parity({
      reference: (
        <div className="dark">
          <CossGroup orientation="vertical">
            <CossButton variant="outline">A</CossButton>
            <div className={box}>
              <CossButton variant="outline">B</CossButton>
            </div>
            <CossScrollArea className="h-10 border">C</CossScrollArea>
            <CossButton variant="outline">D</CossButton>
          </CossGroup>
        </div>
      ),
      effect: (h) =>
        h.div.class("dark").children(
          Group(h, { orientation: "vertical" }).children(
            Button(h, { variant: "outline" }).children("A"),
            h.div.class(box).children(Button(h, { variant: "outline" }).children("B")),
            ScrollArea(h, { class: "h-10 border", children: ["C"] }),
            Button(h, { variant: "outline" }).children("D")
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    // The scroll area's own.
    expect(result.deviations).toEqual([
      `div > group > div[2] > scroll-area-viewport: style scrollbar-width (absent) is "none"`
    ])
  })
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
