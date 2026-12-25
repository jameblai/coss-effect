import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import {
  segmentedControlIndicatorSurfaceClassName,
  segmentedControlItemLayoutClassName,
  segmentedControlItemSizeClassNames,
  type SegmentedControlSize
} from "#ui/segmented-control"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Tabs } from "effect/ui/kit"

/** What a `Tabs`'s `view` closure receives. */
export type TabsParts = Component.Headless.Parts<typeof Tabs>

const lists = {
  default: "rounded-lg bg-muted p-0.5 text-muted-foreground/72",
  underline:
    "data-[orientation=vertical]:px-1 data-[orientation=horizontal]:py-1 *:data-[slot=tabs-tab]:hover:bg-accent"
} as const

const indicators = {
  default: `-z-1 ${segmentedControlIndicatorSurfaceClassName}`,
  underline:
    "z-10 bg-primary data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:-translate-x-px data-[orientation=horizontal]:translate-y-px"
} as const

export type TabsVariant = keyof typeof lists
export type TabsSize = SegmentedControlSize

/** The `<div>` around the list and the panels, which stand beside each other when the tabs are vertical. */
export const TabsRoot = <Msg>(h: Html.H<Msg>, tabs: TabsParts, options: ClassOption = {}) =>
  tabs.root(styled(h.div, "tabs", "flex flex-col gap-2 data-[orientation=vertical]:flex-row", options.class))

/**
 * The row or column of tabs, on a muted surface with a pill that slides to the
 * active one, or with a line that does (`variant: "underline"`):
 * `TabsList(h, tabs).children(TabsTab(h, tabs, { value: "a" }).children("A"))`.
 *
 * For a tooltip on each tab, return the tab and its popup from the `Tooltip`'s
 * `view` in a wrapper without a box, `h.div.class("contents")`.
 */
export const TabsList = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: ClassOption & { readonly variant?: TabsVariant | undefined } = {}
) => {
  const variant = options.variant ?? "default"
  return tabs
    .list(
      styled(
        h.div,
        "tabs-list",
        "relative z-0 flex w-fit items-center justify-center gap-x-0.5 text-muted-foreground",
        "data-[orientation=vertical]:flex-col",
        lists[variant],
        options.class
      )
    )
    .children(
      tabs.indicator(
        styled(
          h.span,
          "tab-indicator",
          "absolute bottom-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom) transition-[width,translate] duration-200 ease-in-out motion-reduce:transition-none",
          indicators[variant]
        )
      )
    )
}

/**
 * One tab, for the `value` of its entry in the `tabs` prop. Pass the same
 * `size` to every tab of a list.
 *
 * For a tab that is a link pass `element: h.a.attr("href", "/overview")`, and
 * for one with a tooltip `element: TooltipTrigger(h, tooltip)`.
 */
export const TabsTab = <Msg, E extends Styleable<"button" | "a"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: ClassOption & ElementOption<E> & {
    readonly value: string
    readonly size?: TabsSize | undefined
  }
): ReturnType<E["attr"]> =>
  tabs.tab({
    element: styled(
      elementOr(options.element, h.button),
      "tabs-tab",
      "relative flex shrink-0 grow cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-transparent font-medium text-base outline-none transition-[color,background-color,box-shadow] hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-active:text-foreground data-disabled:opacity-64 sm:text-sm",
      segmentedControlItemLayoutClassName,
      segmentedControlItemSizeClassNames[options.size ?? "default"],
      options.class
    ),
    value: options.value
  })

/**
 * The content of one tab. `undefined` while its tab isn't active, unless it is
 * kept mounted, so chain with `?.`: `TabsPanel(h, tabs, { value: "a" })?.children("Text")`.
 *
 * The panel that leaves is hidden at once. To animate its exit, pass
 * `data-ending-style:block` with the classes of the animation.
 */
export const TabsPanel = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: ClassOption & { readonly value: string }
) =>
  tabs.panel({
    element: styled(
      h.div,
      "tabs-content",
      // The tabs may take the old panel out a frame after they draw the new one, which stands below it until then.
      "data-ending-style:hidden",
      "flex-1 outline-none",
      options.class
    ),
    value: options.value
  })

export { TabsPanel as TabsContent, TabsTab as TabsTrigger }
