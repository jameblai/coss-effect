import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import type { ButtonLinkElement } from "#ui/button"
import {
  segmentedControlIndicatorSurfaceClassName,
  segmentedControlItemLayoutClassName,
  segmentedControlItemSizeClassNames,
  type SegmentedControlSize
} from "#ui/segmented-control"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, Tabs } from "effect/ui/kit"

/** What a kit `Tabs`'s `view` closure receives. */
export type TabsParts = Component.Headless.Parts<typeof Tabs>

/** The look of a `TabsList`: a pill on a muted surface, or a line under the active tab. */
export type TabsVariant = "default" | "underline"
/** The height of a tab: `"sm"`, `"default"` or `"lg"`. */
export type TabsSize = SegmentedControlSize

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Around the list and the panels, beside each other when the kit `Tabs` is
 * vertical. Draw it in the kit's `view`:
 * `TabsRoot(h, tabs).children(TabsList(h, tabs).children(...), TabsPanel(h, tabs, { value: "a" })?.children("..."))`.
 */
export const TabsRoot = <Msg>(h: Html.H<Msg>, tabs: TabsParts, options: ClassOption = {}) =>
  tabs.root(styled(h.div, "tabs", "flex flex-col gap-2 data-[orientation=vertical]:flex-row", options.class))

/** The options of `TabsList`. */
export interface TabsListOptions extends ClassOption {
  /** `"default"` draws the tabs on a muted surface under a sliding pill; `"underline"` under a sliding line. */
  readonly variant?: TabsVariant | undefined
}

/**
 * The row (or column) of tabs, with the indicator that slides to the active
 * one. Chain the tabs as children:
 * `TabsList(h, tabs).children(TabsTab(h, tabs, { value: "a" }).children("A"))`.
 *
 * To give each tab a tooltip, call one `Tooltip` per tab in the list and
 * return the tab and its popup in a wrapper that takes no box:
 * `h.div.class("contents").children(TabsTab(h, tabs, { value, element: TooltipTrigger(h, tooltip) }), TooltipPopup(h, tooltip).children("Overview"))`.
 */
export const TabsList = <Msg>(h: Html.H<Msg>, tabs: TabsParts, options: TabsListOptions = {}) => {
  const variant = options.variant ?? "default"
  return tabs
    .list(
      styled(
        h.div,
        "tabs-list",
        "relative z-0 flex w-fit items-center justify-center gap-x-0.5 text-muted-foreground",
        "data-[orientation=vertical]:flex-col",
        variant === "default"
          ? "rounded-lg bg-muted p-0.5 text-muted-foreground/72"
          : "data-[orientation=vertical]:px-1 data-[orientation=horizontal]:py-1 *:data-[slot=tabs-tab]:hover:bg-accent",
        options.class
      )
    )
    .children(
      tabs.indicator(
        styled(
          h.span,
          "tab-indicator",
          "absolute bottom-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom) transition-[width,translate] duration-200 ease-in-out motion-reduce:transition-none",
          variant === "underline"
            ? "z-10 bg-primary data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:-translate-x-px data-[orientation=horizontal]:translate-y-px"
            : cn("-z-1", segmentedControlIndicatorSurfaceClassName)
        )
      )
    )
}

/** The options of `TabsTab`, next to `element`. */
export interface TabsTabOptions extends ClassOption {
  /** The value of the entry in the `tabs` prop this tab stands for. */
  readonly value: string
  /** The tab's height and padding. Pass the same `size` to every tab of a list. `"default"` unless set. */
  readonly size?: TabsSize | undefined
}

/**
 * One tab, a button: `TabsTab(h, tabs, { value: "overview" }).children("Overview")`.
 * Pass `element: h.a.attr("href", "/overview")` for a tab that is a link, or
 * another part to stack the tab on: `element: TooltipTrigger(h, tooltip)`, as
 * `TabsList` shows.
 */
export function TabsTab<Msg, R = never>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: TabsTabOptions & { readonly element?: ButtonElement<Msg, R> | undefined }
): ButtonElement<Msg, R>
export function TabsTab<Msg, R = never>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: TabsTabOptions & { readonly element: ButtonLinkElement<Msg, R> }
): ButtonLinkElement<Msg, R>
export function TabsTab<Msg, R = never>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: TabsTabOptions & { readonly element?: ButtonElement<Msg, R> | ButtonLinkElement<Msg, R> | undefined }
): ButtonElement<Msg, R> | ButtonLinkElement<Msg, R> {
  return tabs.tab({
    element: styled(
      (options.element ?? h.button) as ButtonElement<Msg, R>,
      "tabs-tab",
      "relative flex shrink-0 grow cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-transparent font-medium text-base outline-none transition-[color,background-color,box-shadow] hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-active:text-foreground data-disabled:opacity-64 sm:text-sm",
      segmentedControlItemLayoutClassName,
      segmentedControlItemSizeClassNames[options.size ?? "default"],
      options.class
    ),
    value: options.value
  })
}

/**
 * The content of one tab. `undefined` while its tab isn't active, unless it is
 * kept mounted, so chain with `?.`: `TabsPanel(h, tabs, { value: "a" })?.children(...)`.
 */
export const TabsPanel = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: ClassOption & { readonly value: string }
) =>
  tabs.panel({
    element: styled(h.div, "tabs-content", "flex-1 outline-none", options.class),
    value: options.value
  })

/** Other names of `TabsPanel` and `TabsTab`. */
export { TabsPanel as TabsContent, TabsTab as TabsTrigger }
