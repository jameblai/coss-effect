import { Button as CossButton } from "@coss/ui/components/button"
import {
  Select as CossSelect,
  SelectItem as CossSelectItem,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { ToggleGroup as CossToggleGroup, ToggleGroupItem as CossToggleGroupItem } from "@coss/ui/components/toggle-group"
import {
  Toolbar as CossToolbar,
  ToolbarButton as CossToolbarButton,
  ToolbarGroup as CossToolbarGroup,
  ToolbarInput as CossToolbarInput,
  ToolbarLink as CossToolbarLink,
  ToolbarSeparator as CossToolbarSeparator
} from "@coss/ui/components/toolbar"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipProvider as CossTooltipProvider,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Select, ToggleGroup, Toolbar, Tooltip, TooltipProvider, type ToolbarGroup as KitToolbarGroup, type ToolbarItem } from "effect/ui/kit"
import {
  AlignCenterIcon as CossAlignCenterIcon,
  AlignLeftIcon as CossAlignLeftIcon,
  AlignRightIcon as CossAlignRightIcon,
  DollarSignIcon as CossDollarSignIcon,
  PercentIcon as CossPercentIcon
} from "lucide-react"
import type { ReactElement, ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import {
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  type ToolbarParts,
  ToolbarRoot,
  ToolbarSeparator
} from "#ui/toolbar"
import { TooltipPopup, type TooltipParts, TooltipTrigger } from "#ui/tooltip"
import { parity } from "../support/parity.tsx"

const AlignLeftIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "text-align-start", [["path", { d: "M21 5H3" }], ["path", { d: "M15 12H3" }], ["path", { d: "M17 19H3" }]])
const AlignCenterIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "text-align-center", [["path", { d: "M21 5H3" }], ["path", { d: "M17 12H7" }], ["path", { d: "M19 19H5" }]])
const AlignRightIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "text-align-end", [["path", { d: "M21 5H3" }], ["path", { d: "M21 12H9" }], ["path", { d: "M21 19H7" }]])
const DollarSignIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "dollar-sign", [
    ["line", { x1: "12", x2: "12", y1: "2", y2: "22" }],
    ["path", { d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" }]
  ])
const PercentIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "percent", [
    ["line", { x1: "19", x2: "5", y1: "5", y2: "19" }],
    ["circle", { cx: "6.5", cy: "6.5", r: "2.5" }],
    ["circle", { cx: "17.5", cy: "17.5", r: "2.5" }]
  ])

const items: ReadonlyArray<ToolbarItem> = [
  { value: "left" },
  { value: "center" },
  { value: "right" },
  { value: "currency", group: "format" },
  { value: "percent", group: "format" },
  { value: "save", group: "actions" }
]
const groups: ReadonlyArray<KitToolbarGroup> = [{ value: "format" }, { value: "actions" }]

/** The formatting toolbar of the docs, without its tooltips and font select: `CossDocsToolbar` has those. */
const CossFormatting = (props: { readonly disabled?: boolean; readonly orientation?: "horizontal" | "vertical" }) => (
  <CossToolbar {...props}>
    <CossToggleGroup className="border-none p-0" defaultValue={["left"]}>
      <CossToolbarButton aria-label="Align left" render={<CossToggleGroupItem value="left" />}>
        <CossAlignLeftIcon />
      </CossToolbarButton>
      <CossToolbarButton aria-label="Align center" render={<CossToggleGroupItem aria-label="Toggle center" value="center" />}>
        <CossAlignCenterIcon />
      </CossToolbarButton>
      <CossToolbarButton aria-label="Align right" render={<CossToggleGroupItem aria-label="Toggle right" value="right" />}>
        <CossAlignRightIcon />
      </CossToolbarButton>
    </CossToggleGroup>
    <CossToolbarSeparator />
    <CossToolbarGroup>
      <CossToolbarButton aria-label="Format as currency" render={<CossButton size="icon" variant="ghost" />}>
        <CossDollarSignIcon />
      </CossToolbarButton>
      <CossToolbarButton aria-label="Format as percent" render={<CossButton size="icon" variant="ghost" />}>
        <CossPercentIcon />
      </CossToolbarButton>
    </CossToolbarGroup>
    <CossToolbarSeparator />
    <CossToolbarGroup>
      <CossToolbarButton render={<CossButton />}>Save</CossToolbarButton>
    </CossToolbarGroup>
  </CossToolbar>
)

const formattingContent = (h: Html.H<never>, toolbar: ToolbarParts) => [
  ToggleGroup(h, {
    props: { value: ["left"], items: [{ value: "left" }, { value: "center" }, { value: "right" }] },
    onEmit: () => undefined,
    view: (toggleGroup) =>
      ToggleGroupRoot(h, toggleGroup, { class: "border-none p-0" }).children(
        ToolbarButton(h, toolbar, { value: "left", element: ToggleGroupItem(h, toggleGroup, { value: "left" }) })
          .attr("aria-label", "Align left")
          .children(AlignLeftIcon(h)),
        ToolbarButton(h, toolbar, {
          value: "center",
          element: ToggleGroupItem(h, toggleGroup, { value: "center" })
        })
          // The reference's item keeps its own label over the toolbar button's: the name it ends with.
          .attr("aria-label", "Toggle center")
          .children(AlignCenterIcon(h)),
        ToolbarButton(h, toolbar, {
          value: "right",
          element: ToggleGroupItem(h, toggleGroup, { value: "right" })
        })
          .attr("aria-label", "Toggle right")
          .children(AlignRightIcon(h))
      )
  }),
  ToolbarSeparator(h, toolbar),
  ToolbarGroup(h, toolbar, { value: "format" }).children(
    Button(h, {
      element: ToolbarButton(h, toolbar, { value: "currency" }).attr("aria-label", "Format as currency"),
      size: "icon",
      variant: "ghost"
    }).children(DollarSignIcon(h)),
    Button(h, {
      element: ToolbarButton(h, toolbar, { value: "percent" }).attr("aria-label", "Format as percent"),
      size: "icon",
      variant: "ghost"
    }).children(PercentIcon(h))
  ),
  ToolbarSeparator(h, toolbar),
  ToolbarGroup(h, toolbar, { value: "actions" }).children(
    Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }) }).children("Save")
  )
]

const fonts = [
  { label: "Helvetica", value: "helvetica" },
  { label: "Arial", value: "arial" },
  { label: "Times New Roman", value: "times-new-roman" }
]

/** The formatting toolbar of the docs whole: every button in a tooltip, and a select. `open` names the popup that shows. */
type DocsPopup = "currency" | "font"

const CossTip = (props: { readonly children: ReactNode; readonly open?: boolean; readonly render: ReactElement }) => (
  <CossTooltip open={props.open ?? false}>
    <CossTooltipTrigger render={props.render} />
    <CossTooltipPopup sideOffset={8}>{props.children}</CossTooltipPopup>
  </CossTooltip>
)

const CossDocsToolbar = (props: { readonly open?: DocsPopup }) => (
  <div className="flex h-96 items-center">
    <CossTooltipProvider>
      <CossToolbar>
        <CossToggleGroup className="border-none p-0" defaultValue={["left"]}>
          <CossTip render={<CossToolbarButton aria-label="Align left" render={<CossToggleGroupItem value="left" />}><CossAlignLeftIcon /></CossToolbarButton>}>
            Align left
          </CossTip>
          <CossTip render={<CossToolbarButton aria-label="Align center" render={<CossToggleGroupItem value="center" />}><CossAlignCenterIcon /></CossToolbarButton>}>
            Align center
          </CossTip>
          <CossTip render={<CossToolbarButton aria-label="Align right" render={<CossToggleGroupItem value="right" />}><CossAlignRightIcon /></CossToolbarButton>}>
            Align right
          </CossTip>
        </CossToggleGroup>
        <CossToolbarSeparator />
        <CossToolbarGroup>
          <CossTip
            open={props.open === "currency"}
            render={<CossToolbarButton aria-label="Format as currency" render={<CossButton size="icon" variant="ghost" />}><CossDollarSignIcon /></CossToolbarButton>}
          >
            Format as currency
          </CossTip>
          <CossTip render={<CossToolbarButton aria-label="Format as percent" render={<CossButton size="icon" variant="ghost" />}><CossPercentIcon /></CossToolbarButton>}>
            Format as percent
          </CossTip>
        </CossToolbarGroup>
        <CossToolbarSeparator />
        <CossToolbarGroup>
          <CossSelect defaultValue="helvetica" items={fonts} open={props.open === "font"}>
            <CossTip render={<CossToolbarButton render={<CossSelectTrigger aria-label="Font"><CossSelectValue /></CossSelectTrigger>} />}>
              Select a different font
            </CossTip>
            <CossSelectPopup>
              {fonts.map(({ label, value }) => <CossSelectItem key={value} value={value}>{label}</CossSelectItem>)}
            </CossSelectPopup>
          </CossSelect>
        </CossToolbarGroup>
        <CossToolbarSeparator />
        <CossToolbarGroup>
          <CossToolbarButton render={<CossButton />}>Save</CossToolbarButton>
        </CossToolbarGroup>
      </CossToolbar>
    </CossTooltipProvider>
  </div>
)

const docsToolbar = (h: Html.H<never>, open?: DocsPopup) => {
  const requested = { RequestedOpen: () => undefined, RequestedClose: () => undefined }
  const tip = (
    key: string,
    text: string,
    trigger: (tooltip: TooltipParts) => View.Content<never, never>
  ) =>
    Tooltip(h, {
      key,
      props: { open: open === key, sideOffset: 8 },
      onEmit: requested,
      view: (tooltip) => h.div.class("contents").children(trigger(tooltip), TooltipPopup(h, tooltip)?.children(text))
    })
  const alignments = [
    { value: "left", icon: AlignLeftIcon },
    { value: "center", icon: AlignCenterIcon },
    { value: "right", icon: AlignRightIcon }
  ]
  return h.div.class("flex h-96 items-center").children(
    TooltipProvider(h, {
      props: {},
      view: () =>
        Toolbar(h, {
          props: { items: [...items.slice(0, 5), { value: "font", group: "text" }, items[5]!], groups: [...groups, { value: "text" }] },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar).children(
              ToggleGroup(h, {
                props: { value: ["left"], items: alignments.map(({ value }) => ({ value })) },
                onEmit: () => undefined,
                view: (toggleGroup) =>
                  ToggleGroupRoot(h, toggleGroup, { class: "border-none p-0" }).children(
                    alignments.map(({ icon, value }) =>
                      tip(value, `Align ${value}`, (tooltip) =>
                        ToolbarButton(h, toolbar, {
                          value,
                          element: ToggleGroupItem(h, toggleGroup, { value, element: TooltipTrigger(h, tooltip) })
                        }).attr("aria-label", `Align ${value}`).children(icon(h)))
                    )
                  )
              }),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "format" }).children(
                [{ value: "currency", icon: DollarSignIcon }, { value: "percent", icon: PercentIcon }].map(({ icon, value }) =>
                  tip(value, `Format as ${value}`, (tooltip) =>
                    Button(h, {
                      element: ToolbarButton(h, toolbar, { value, element: TooltipTrigger(h, tooltip) })
                        .attr("aria-label", `Format as ${value}`),
                      size: "icon",
                      variant: "ghost"
                    }).children(icon(h)))
                )
              ),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "text" }).children(
                Select(h, {
                  props: { ...selectDefaults, items: fonts, open: open === "font", value: "helvetica" },
                  onEmit: { ...requested, Picked: () => undefined, Settled: () => undefined },
                  view: (select) =>
                    h.div.class("contents").children(
                      tip("select", "Select a different font", (tooltip) =>
                        ToolbarButton(h, toolbar, {
                          value: "font",
                          element: SelectTrigger(h, select, { element: TooltipTrigger(h, tooltip) }).attr("aria-label", "Font")
                        }).children(SelectValue(h, select))),
                      SelectPopup(h, select)?.children(
                        fonts.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                      )
                    )
                })
              ),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "actions" }).children(
                Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }) }).children("Save")
              )
            )
        })
    })
  )
}

describe("toolbar", () => {
  it("the formatting toolbar", async () => {
    const result = await parity({
      reference: <CossFormatting />,
      effect: (h) =>
        Toolbar(h, {
          props: { items, groups },
          view: (toolbar) => ToolbarRoot(h, toolbar).children(formattingContent(h, toolbar))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossFormatting disabled />,
      effect: (h) =>
        Toolbar(h, {
          props: { items, groups, disabled: true },
          view: (toolbar) => ToolbarRoot(h, toolbar).children(formattingContent(h, toolbar))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("vertical", async () => {
    const result = await parity({
      reference: <CossFormatting orientation="vertical" />,
      effect: (h) =>
        Toolbar(h, {
          props: { items, groups, orientation: "vertical" },
          view: (toolbar) => ToolbarRoot(h, toolbar).children(formattingContent(h, toolbar))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("vertical, with classes for a column", async () => {
    const result = await parity({
      reference: (
        <CossToolbar className="w-fit flex-col" orientation="vertical">
          <CossToolbarGroup className="flex-col">
            <CossToolbarButton aria-label="Format as currency" render={<CossButton size="icon" variant="ghost" />}>
              <CossDollarSignIcon />
            </CossToolbarButton>
            <CossToolbarButton aria-label="Format as percent" render={<CossButton size="icon" variant="ghost" />}>
              <CossPercentIcon />
            </CossToolbarButton>
          </CossToolbarGroup>
          <CossToolbarSeparator />
          <CossToolbarButton render={<CossButton size="icon" variant="outline" />}>
            <CossAlignLeftIcon />
          </CossToolbarButton>
        </CossToolbar>
      ),
      effect: (h) =>
        Toolbar(h, {
          props: {
            orientation: "vertical",
            groups: [{ value: "format" }],
            items: [{ value: "currency", group: "format" }, { value: "percent", group: "format" }, { value: "left" }]
          },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar, { class: "w-fit flex-col" }).children(
              ToolbarGroup(h, toolbar, { value: "format", class: "flex-col" }).children(
                Button(h, {
                  element: ToolbarButton(h, toolbar, { value: "currency" }).attr("aria-label", "Format as currency"),
                  size: "icon",
                  variant: "ghost"
                }).children(DollarSignIcon(h)),
                Button(h, {
                  element: ToolbarButton(h, toolbar, { value: "percent" }).attr("aria-label", "Format as percent"),
                  size: "icon",
                  variant: "ghost"
                }).children(PercentIcon(h))
              ),
              ToolbarSeparator(h, toolbar),
              Button(h, { element: ToolbarButton(h, toolbar, { value: "left" }), size: "icon", variant: "outline" })
                .children(AlignLeftIcon(h))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a disabled group", async () => {
    const result = await parity({
      reference: (
        <CossToolbar>
          <CossToolbarGroup disabled>
            <CossToolbarButton render={<CossButton size="sm" variant="ghost" />}>Cut</CossToolbarButton>
            <CossToolbarButton render={<CossButton size="sm" variant="ghost" />}>Copy</CossToolbarButton>
          </CossToolbarGroup>
          <CossToolbarSeparator />
          <CossToolbarGroup>
            <CossToolbarButton render={<CossButton size="sm" variant="ghost" />}>Paste</CossToolbarButton>
          </CossToolbarGroup>
        </CossToolbar>
      ),
      effect: (h) =>
        Toolbar(h, {
          props: {
            groups: [{ value: "clipboard", disabled: true }, { value: "paste" }],
            items: [
              { value: "cut", group: "clipboard" },
              { value: "copy", group: "clipboard" },
              { value: "paste", group: "paste" }
            ]
          },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar).children(
              ToolbarGroup(h, toolbar, { value: "clipboard" }).children(
                Button(h, { element: ToolbarButton(h, toolbar, { value: "cut" }), size: "sm", variant: "ghost" })
                  .children("Cut"),
                Button(h, { element: ToolbarButton(h, toolbar, { value: "copy" }), size: "sm", variant: "ghost" })
                  .children("Copy")
              ),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "paste" }).children(
                Button(h, { element: ToolbarButton(h, toolbar, { value: "paste" }), size: "sm", variant: "ghost" })
                  .children("Paste")
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a disabled button", async () => {
    const result = await parity({
      reference: (
        <CossToolbar>
          <CossToolbarButton render={<CossButton size="sm" variant="ghost" />}>Undo</CossToolbarButton>
          <CossToolbarButton disabled render={<CossButton size="sm" variant="ghost" />}>Redo</CossToolbarButton>
        </CossToolbar>
      ),
      effect: (h) =>
        Toolbar(h, {
          props: { items: [{ value: "undo" }, { value: "redo", disabled: true }] },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar).children(
              Button(h, { element: ToolbarButton(h, toolbar, { value: "undo" }), size: "sm", variant: "ghost" })
                .children("Undo"),
              Button(h, { element: ToolbarButton(h, toolbar, { value: "redo" }), size: "sm", variant: "ghost" })
                .children("Redo")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("unstyled parts with classes, a link and an input", async () => {
    const result = await parity({
      reference: (
        <CossToolbar className="items-center">
          <CossToolbarButton className="px-2 text-sm">Bold</CossToolbarButton>
          <CossToolbarSeparator className="h-4" />
          <CossToolbarLink className="text-sm underline" href="/docs">Docs</CossToolbarLink>
          <CossToolbarSeparator />
          <CossToolbarInput className="h-7 rounded-md border px-2 text-sm" defaultValue="Hello" />
        </CossToolbar>
      ),
      effect: (h) =>
        Toolbar(h, {
          props: { items: [{ value: "bold" }, { value: "docs" }, { value: "search" }] },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar, { class: "items-center" }).children(
              ToolbarButton(h, toolbar, { value: "bold", class: "px-2 text-sm" }).children("Bold"),
              ToolbarSeparator(h, toolbar, { class: "h-4" }),
              ToolbarLink(h, toolbar, { value: "docs", class: "text-sm underline" }).attr("href", "/docs").children("Docs"),
              ToolbarSeparator(h, toolbar),
              ToolbarInput(h, toolbar, { value: "search", class: "h-7 rounded-md border px-2 text-sm" }).attr("value", "Hello")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("buttons inside closed tooltips, as the docs draw them", async () => {
    const result = await parity({
      reference: (
        <CossTooltipProvider>
          <CossToolbar>
            <CossToggleGroup className="border-none p-0" defaultValue={["left"]}>
              <CossTooltip>
                <CossTooltipTrigger
                  render={<CossToolbarButton aria-label="Align left" render={<CossToggleGroupItem value="left" />}><CossAlignLeftIcon /></CossToolbarButton>}
                />
                <CossTooltipPopup sideOffset={8}>Align left</CossTooltipPopup>
              </CossTooltip>
            </CossToggleGroup>
            <CossToolbarSeparator />
            <CossToolbarGroup>
              <CossTooltip>
                <CossTooltipTrigger
                  render={
                    <CossToolbarButton aria-label="Format as currency" render={<CossButton size="icon" variant="ghost" />}>
                      <CossDollarSignIcon />
                    </CossToolbarButton>
                  }
                />
                <CossTooltipPopup sideOffset={8}>Format as currency</CossTooltipPopup>
              </CossTooltip>
            </CossToolbarGroup>
          </CossToolbar>
        </CossTooltipProvider>
      ),
      effect: (h) =>
        TooltipProvider(h, {
          props: {},
          view: () =>
            Toolbar(h, {
              props: { items: [{ value: "left" }, { value: "currency", group: "format" }], groups: [{ value: "format" }] },
              view: (toolbar) =>
                ToolbarRoot(h, toolbar).children(
                  ToggleGroup(h, {
                    props: { value: ["left"], items: [{ value: "left" }] },
                    onEmit: () => undefined,
                    view: (toggleGroup) =>
                      ToggleGroupRoot(h, toggleGroup, { class: "border-none p-0" }).children(
                        Tooltip(h, {
                          key: "left",
                          props: { open: false, sideOffset: 8 },
                          onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
                          view: (tooltip) =>
                            h.div.class("contents").children(
                              // The outermost component's data-slot wins in the reference: the trigger goes innermost here.
                              ToolbarButton(h, toolbar, {
                                value: "left",
                                element: ToggleGroupItem(h, toggleGroup, { value: "left", element: TooltipTrigger(h, tooltip) })
                              })
                                .attr("aria-label", "Align left")
                                .children(AlignLeftIcon(h)),
                              TooltipPopup(h, tooltip)?.children("Align left")
                            )
                        })
                      )
                  }),
                  ToolbarSeparator(h, toolbar),
                  ToolbarGroup(h, toolbar, { value: "format" }).children(
                    Tooltip(h, {
                      key: "currency",
                      props: { open: false, sideOffset: 8 },
                      onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
                      view: (tooltip) =>
                        h.div.class("contents").children(
                          Button(h, {
                            element: ToolbarButton(h, toolbar, { value: "currency", element: TooltipTrigger(h, tooltip) })
                              .attr("aria-label", "Format as currency"),
                            size: "icon",
                            variant: "ghost"
                          }).children(DollarSignIcon(h)),
                          TooltipPopup(h, tooltip)?.children("Format as currency")
                        )
                    })
                  )
                )
            })
        }),
      // An Effect view returns one node, so each tooltip's trigger and popup share a wrapper.
      // The wrappers are `contents`, so the buttons stay flex items of the group, as in the reference.
      unwrap: { effect: ["[data-slot=toggle-group] > div", "[data-slot=toolbar-group] > div"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    // The kit's tooltip names its trigger by a generated id.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "[data-slot=toggle-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toolbar-group] > div")",
        "toolbar > toggle-group > tooltip-trigger: id "(generated)" is (absent)",
        "toolbar > toolbar-group > tooltip-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the toolbar of the docs whole, with its tooltips and font select", async () => {
    const result = await parity({
      reference: <CossDocsToolbar />,
      effect: (h) => docsToolbar(h),
      // Each kit component with a popup draws one node: its trigger and popup share a wrapper that takes no box.
      unwrap: {
        effect: [
          "[data-slot=toggle-group] > div",
          "[data-slot=toolbar-group] > div",
          "[data-slot=toolbar-group] > div"
        ]
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "[data-slot=toggle-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toggle-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toggle-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toolbar-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toolbar-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toolbar-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toolbar-group] > div")",
        "div > toolbar > toggle-group > tooltip-trigger[1]: id "(generated)" is (absent)",
        "div > toolbar > toggle-group > tooltip-trigger[2]: id "(generated)" is (absent)",
        "div > toolbar > toggle-group > tooltip-trigger[3]: id "(generated)" is (absent)",
        "div > toolbar > toolbar-group[1] > tooltip-trigger[1]: id "(generated)" is (absent)",
        "div > toolbar > toolbar-group[1] > tooltip-trigger[2]: id "(generated)" is (absent)",
        "div > toolbar > toolbar-group[2] > tooltip-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("the toolbar of the docs, a tooltip open", async () => {
    const result = await parity({
      reference: <CossDocsToolbar open="currency" />,
      effect: (h) => docsToolbar(h, "currency"),
      scope: ["[aria-label=\"Format as currency\"]", "[data-slot=tooltip-popup]"]
    })
    expect(result.design).toEqual([])
    // The kit snaps the popup to whole pixels, and its gap to the button is padding in the positioner.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: bottom, inset-block-end "0px" is "8px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 74.19,142 127.59×26 is 74,142 127.59×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 75.19,143 125.59×24 is 75,143 125.59×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 83.19,147 109.59×16 is 83,147 109.59×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > toolbar > toolbar-group[1] > tooltip-trigger[1]: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style bottom "0px" is "8px"",
      ]
    `)
  })

  it("the toolbar of the docs, its select open", async () => {
    const result = await parity({
      reference: <CossDocsToolbar open="font" />,
      effect: (h) => docsToolbar(h, "font"),
      scope: ["[aria-label=Font]", "[data-slot=select-popup]"],
      // The reference highlights the selected item as it opens; a select drawn open from the start has none in the kit.
      interact: async (body) => {
        await userEvent.keyboard("{Home}{ArrowDown}")
        await expect.poll(() => body.querySelector("[data-highlighted]")?.textContent).toBe("Arial")
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > toolbar > toolbar-group[2] > tooltip-trigger > select-value: data-select-value (absent) is """,
        "div[2] > select-positioner > select-popup: id (absent) is "(generated)"",
        "div[2] > select-positioner > select-popup > div > select-list: style scrollbar-width (absent) is "none"",
        "div[2] > select-positioner > select-popup > div > select-list > select-item[1]: id (absent) is "(generated)"",
        "div[2] > select-positioner > select-popup > div > select-list > select-item[1] > div: data-select-item-text (absent) is """,
        "div[2] > select-positioner > select-popup > div > select-list > select-item[2]: id (absent) is "(generated)"",
        "div[2] > select-positioner > select-popup > div > select-list > select-item[2] > div: data-select-item-text (absent) is """,
        "div[2] > select-positioner > select-popup > div > select-list > select-item[3]: id (absent) is "(generated)"",
        "div[2] > select-positioner > select-popup > div > select-list > select-item[3] > div: data-select-item-text (absent) is """,
      ]
    `)
  })

  it("a hovered item", async () => {
    const result = await parity({
      reference: <CossFormatting />,
      effect: (h) => Toolbar(h, { props: { items, groups }, view: (toolbar) => ToolbarRoot(h, toolbar).children(formattingContent(h, toolbar)) }),
      interact: (body) => userEvent.hover(body.querySelector("[aria-label=\"Format as currency\"]")!)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("an item focused from the keyboard", async () => {
    const result = await parity({
      reference: <CossFormatting />,
      effect: (h) => Toolbar(h, { props: { items, groups }, view: (toolbar) => ToolbarRoot(h, toolbar).children(formattingContent(h, toolbar)) }),
      interact: async (body) => {
        await userEvent.keyboard("{Tab}{ArrowRight}")
        await expect.poll(() => document.activeElement).toBe(body.querySelector("[aria-label=\"Toggle center\"]"))
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
