import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, Tabs } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import type { ButtonLinkElement } from "#ui/button"
import {
  segmentedControlIndicatorSurfaceClassName,
  segmentedControlItemLayoutClassName,
  segmentedControlItemSizeClassNames,
  type SegmentedControlSize
} from "#ui/segmented-control"

/** What a kit `Tabs`'s `view` closure receives. */
export type TabsParts = Component.Headless.Parts<typeof Tabs>

/** The look of a `TabsList`: a pill on a muted surface, or a line under the active tab. */
export type TabsVariant = "default" | "underline"
/** The height of a `TabsList`'s tabs: `"sm"`, `"default"` or `"lg"`. */
export type TabsSize = SegmentedControlSize

interface ClassOption {
  readonly class?: string | undefined
}

/** What the list and the panels of one drawing tell its tabs. */
interface DrawnTabs {
  size?: TabsSize
  readonly panelIds: Map<string, string>
}

const drawnTabs = new WeakMap<TabsParts, DrawnTabs>()

const drawnBy = (tabs: TabsParts): DrawnTabs => {
  const existing = drawnTabs.get(tabs)
  if (existing !== undefined) return existing
  const drawn: DrawnTabs = { panelIds: new Map() }
  drawnTabs.set(tabs, drawn)
  return drawn
}

/**
 * Around the list and the panels, beside each other when the kit `Tabs` is
 * vertical. Draw it in the kit's `view`:
 * `TabsRoot(h, tabs).children(TabsList(h, tabs).children(...), TabsPanel(h, tabs, { value: "a" })?.children("..."))`.
 */
export const TabsRoot = <Msg>(h: Html.H<Msg>, tabs: TabsParts, options: ClassOption = {}) =>
  tabs.root(
    h.div
      .class(cn("flex flex-col gap-2 data-[orientation=vertical]:flex-row", options.class))
      .attr("data-slot", "tabs")
  )

/** The options of `TabsList`. */
export interface TabsListOptions extends ClassOption {
  /** `"default"` draws the tabs on a muted surface under a sliding pill; `"underline"` under a sliding line. */
  readonly variant?: TabsVariant | undefined
  /** The height and padding of the list's tabs. `"default"` unless set. */
  readonly size?: TabsSize | undefined
}

/**
 * The row (or column) of tabs, with the indicator that slides to the active
 * one. Chain the tabs as children:
 * `TabsList(h, tabs).children(TabsTab(h, tabs, { value: "a" }).children("A"))`.
 * It styles its direct children, so call a component a tab belongs to around
 * the tabs instead of wrapping the tab in a `<div>`:
 * `Tooltip(h, { props, onEmit, view: (tooltip) => TabsRoot(h, tabs).children(TabsList(h, tabs).children(...), TooltipPopup(h, tooltip).children("A")) })`.
 */
export const TabsList = <Msg>(h: Html.H<Msg>, tabs: TabsParts, options: TabsListOptions = {}) => {
  const variant = options.variant ?? "default"
  const size = options.size ?? "default"
  drawnBy(tabs).size = size
  return tabs
    .list(
      h.div
        .class(cn(
          "relative z-0 flex w-fit items-center justify-center gap-x-0.5 text-muted-foreground",
          "data-[orientation=vertical]:flex-col",
          variant === "default"
            ? "rounded-lg bg-muted p-0.5 text-muted-foreground/72"
            : "data-[orientation=vertical]:px-1 data-[orientation=horizontal]:py-1 *:data-[slot=tabs-tab]:hover:bg-accent",
          options.class
        ))
        .attrs({ "data-size": size, "data-slot": "tabs-list" })
    )
    .forward((list) =>
      list.children(
        tabs.indicator(
          h.span
            .class(cn(
              "absolute bottom-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom) transition-[width,translate] duration-200 ease-in-out motion-reduce:transition-none",
              variant === "underline"
                ? "z-10 bg-primary data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:-translate-x-px data-[orientation=horizontal]:translate-y-px"
                : cn("-z-1", segmentedControlIndicatorSurfaceClassName)
            ))
            .attr("data-slot", "tab-indicator")
        )
      )
    )
}

/** The options of `TabsTab`, next to `element`. */
export interface TabsTabOptions extends ClassOption {
  /** The value of the entry in the `tabs` prop this tab stands for. */
  readonly value: string
  /** The tab's height and padding, the `size` of its `TabsList` unless set. */
  readonly size?: TabsSize | undefined
}

const tabClass = (size: TabsSize, className: string | undefined): string =>
  cn(
    "relative flex shrink-0 grow cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-transparent font-medium text-base outline-none transition-[color,background-color,box-shadow] hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-active:text-foreground data-disabled:opacity-64 sm:text-sm",
    segmentedControlItemLayoutClassName,
    segmentedControlItemSizeClassNames[size],
    className
  )

/**
 * One tab, a button: `TabsTab(h, tabs, { value: "overview" }).children("Overview")`.
 * Pass `element: h.a.attr("href", "/overview")` for a tab that is a link, or
 * another part to stack the tab on: `element: TooltipTrigger(h, tooltip)`, with
 * the `Tooltip` called around the tabs, as `TabsList` shows.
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
  const drawn = drawnBy(tabs)
  const known = options.size ?? drawn.size
  const size = known ?? "default"
  const className = tabClass(size, options.class)
  const element = styled((options.element ?? h.button) as ButtonElement<Msg, R>, "tabs-tab", className)
    .attr("data-size", size)
    .forward((node) => {
      // A tab built before its list learns the size only now.
      const listSize = known ?? drawn.size ?? size
      const sized = listSize === size ? node : node.attrs({
        class: node.elementAttrs["class"]?.replace(className, () => tabClass(listSize, options.class)),
        "data-size": listSize
      })
      const marked = node.elementAttrs["aria-selected"] === "true" ? sized.attr("data-composite-item-active", "") : sized
      // The kit links a tab to its panel, but not from inside another component, such as a tooltip.
      return node.elementAttrs["aria-controls"] === undefined
        ? marked.attr("aria-controls", drawn.panelIds.get(options.value))
        : marked
    })
  const tab = tabs.tab({ element, value: options.value })
  // An enabled button tab says so, as a disabled one does.
  return tab.elementAttrs["aria-disabled"] === undefined && tab.elementAttrs["type"] === "button"
    ? tab.attr("aria-disabled", "false")
    : tab
}

/**
 * The content of one tab. `undefined` while its tab isn't active, unless it is
 * kept mounted, so chain with `?.`: `TabsPanel(h, tabs, { value: "a" })?.children(...)`.
 */
export const TabsPanel = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: ClassOption & { readonly value: string }
) => {
  const { panelIds } = drawnBy(tabs)
  // Its place among the panels drawn, where the kit writes its tab's place among the tabs.
  const index = panelIds.size
  const panel = tabs.panel({
    element: h.div
      .class(cn("flex-1 outline-none", options.class))
      .attr("data-slot", "tabs-content")
      .forward((node) => node.attr("data-index", String(index))),
    value: options.value
  })
  const id = panel?.elementAttrs["id"]
  if (id !== undefined) panelIds.set(options.value, id)
  return panel
}

/** Other names of `TabsPanel` and `TabsTab`. */
export { TabsPanel as TabsContent, TabsTab as TabsTrigger }
