import { Effect } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"

export type SegmentedControlSize = "default" | "lg" | "sm"

/** The height and padding of an item of each size, shared with `TabsTab`. */
export const segmentedControlItemSizeClassNames: Record<SegmentedControlSize, string> = {
  default: "h-8.5 px-[calc(--spacing(2.5)-1px)] sm:h-7.5",
  lg: "h-9.5 px-[calc(--spacing(3)-1px)] sm:h-8.5",
  sm: "h-7.5 px-[calc(--spacing(2)-1px)] sm:h-6.5"
}

/** The gap and icon sizing of an item, shared with `TabsTab`. */
export const segmentedControlItemLayoutClassName =
  "gap-1.5 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0"

/** The look of the pill behind the active item, shared with the tabs' indicator. */
export const segmentedControlIndicatorSurfaceClassName = "rounded-md bg-background shadow-sm/5 dark:bg-input"

type DivElement<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>
type ButtonElement<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>

interface ActiveItemRect {
  readonly height: number
  readonly left: number
  readonly top: number
  readonly width: number
}

const activeItemSelector = ":scope > [data-checked], :scope > [aria-current=\"page\"], :scope > [data-pressed]"

const observedAttributes = ["data-checked", "aria-current", "data-pressed"]

const MAX_LAYOUT_ROUNDING_ERROR = 2

const isSameRect = (a: ActiveItemRect | null, b: ActiveItemRect | null): boolean =>
  a?.left === b?.left && a?.top === b?.top && a?.width === b?.width && a?.height === b?.height

const cssSize = (element: HTMLElement): { height: number; width: number } => {
  const style = getComputedStyle(element)
  const width = Number.parseFloat(style.width) || 0
  const height = Number.parseFloat(style.height) || 0
  if (Math.round(width) !== element.offsetWidth || Math.round(height) !== element.offsetHeight) {
    return { height: element.offsetHeight, width: element.offsetWidth }
  }
  return { height, width }
}

const measureItem = (item: HTMLElement, root: HTMLElement): ActiveItemRect => {
  const { width, height } = cssSize(item)
  const rootSize = cssSize(root)
  const itemRect = item.getBoundingClientRect()
  const rootRect = root.getBoundingClientRect()
  const scaleX = rootSize.width > 0 ? rootRect.width / rootSize.width : 1
  const scaleY = rootSize.height > 0 ? rootRect.height / rootSize.height : 1
  const rectLeft = (itemRect.left - rootRect.left) / scaleX - root.clientLeft + root.scrollLeft
  const rectTop = (itemRect.top - rootRect.top) / scaleY - root.clientTop + root.scrollTop
  const isUndistorted = Math.abs(rectLeft - item.offsetLeft) <= MAX_LAYOUT_ROUNDING_ERROR &&
    Math.abs(rectTop - item.offsetTop) <= MAX_LAYOUT_ROUNDING_ERROR
  return {
    height,
    left: isUndistorted ? rectLeft : item.offsetLeft,
    top: isUndistorted ? rectTop : item.offsetTop,
    width
  }
}

const indicatorStyle = (rect: ActiveItemRect | null) => ({
  "--active-item-height": `${rect?.height ?? 0}px`,
  "--active-item-left": `${rect?.left ?? 0}px`,
  "--active-item-top": `${rect?.top ?? 0}px`,
  "--active-item-width": `${rect?.width ?? 0}px`
})

const TrackSegmentedControlIndicator = Mount.make("TrackSegmentedControlIndicator", {}, (indicator: HTMLElement) =>
  Effect.callback<Component.Noop>((_resume, signal) => {
    const root = indicator.parentElement
    if (root === null) return
    let rect: ActiveItemRect | null = null
    let measured = false
    const update = (): void => {
      const item = root.querySelector<HTMLElement>(activeItemSelector)
      const next = item ? measureItem(item, root) : null
      if (measured && isSameRect(rect, next)) return
      measured = true
      rect = next
      for (const [name, value] of Object.entries(indicatorStyle(next))) indicator.style.setProperty(name, value)
      indicator.hidden = next === null
    }
    update()
    const resizeObserver = new ResizeObserver(update)
    const mutationObserver = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeItems()
      update()
    })
    const observeItems = (): void => {
      resizeObserver.disconnect()
      resizeObserver.observe(root)
      for (const child of Array.from(root.children)) {
        resizeObserver.observe(child)
        mutationObserver.observe(child, { attributeFilter: observedAttributes, attributes: true })
      }
    }
    mutationObserver.observe(root, { childList: true })
    observeItems()
    signal.addEventListener("abort", () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    })
  }))

const SegmentedControlIndicator = <Msg>(h: Html.H<Msg>) =>
  h.span
    .attrs({ "aria-hidden": "true", "data-slot": "segmented-control-indicator", hidden: "" })
    .class(cn(
      "pointer-events-none absolute top-0 left-0 -z-1 h-(--active-item-height) w-(--active-item-width) translate-x-(--active-item-left) translate-y-(--active-item-top) transition-[width,height,translate] duration-200 ease-in-out motion-reduce:transition-none",
      segmentedControlIndicatorSurfaceClassName
    ))
    .style(indicatorStyle(null))
    .onMount(TrackSegmentedControlIndicator())

export interface SegmentedControlOptions {
  /** The height and padding of the items. Pass the same `size` to each `SegmentedControlItem`. `"default"` unless set. */
  readonly size?: SegmentedControlSize | undefined
  readonly class?: string | undefined
}

/**
 * The segmented surface, with a pill that slides to the active item. Chain the
 * items as children. The element gives the semantics: a kit radio group's
 * root, a `h.nav`, a kit toggle group's root.
 * `SegmentedControl(h, { element: radioGroup.root(h.div) }).children(SegmentedControlItem(h, { element: ... }))`.
 * A `h.div` when `element` is left out.
 *
 * The pill follows its direct children, so don't wrap an item: call a kit
 * component that an item belongs to around the control, and return the control
 * or a wrapper of it from that view:
 * `Tooltip(h, { ..., view: (tooltip) => h.div.children(SegmentedControl(h).children(items), TooltipPopup(h, tooltip)) })`.
 */
export function SegmentedControl<Msg>(h: Html.H<Msg>, options?: SegmentedControlOptions): DivElement<Msg>
export function SegmentedControl<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: SegmentedControlOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function SegmentedControl<Msg>(
  h: Html.H<Msg>,
  options: SegmentedControlOptions & { readonly element?: DivElement<Msg> | undefined } = {}
): DivElement<Msg> {
  return styled<DivElement<Msg>>(
    options.element ?? h.div,
    "segmented-control",
    "relative z-0 flex w-fit items-center justify-center gap-0.5 rounded-lg bg-muted p-0.5",
    options.class
  )
    .attr("data-size", options.size ?? "default")
    // The indicator comes after the caller's items.
    .forward((node) => node.children(SegmentedControlIndicator(h)))
}

export interface SegmentedControlItemOptions {
  /** The item's height and padding: the `size` of its `SegmentedControl`. `"default"` unless set. */
  readonly size?: SegmentedControlSize | undefined
  readonly class?: string | undefined
}

/**
 * One segment. It is active, under the sliding pill, while it has
 * `data-checked` (a kit radio), `aria-current="page"` (a link) or
 * `data-pressed` (a kit toggle group item): pass that part as `element`.
 * A `<button type="button">` when `element` is left out.
 */
export function SegmentedControlItem<Msg>(
  h: Html.H<Msg>,
  options?: SegmentedControlItemOptions
): ButtonElement<Msg>
export function SegmentedControlItem<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: SegmentedControlItemOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function SegmentedControlItem<Msg>(
  h: Html.H<Msg>,
  options: SegmentedControlItemOptions & { readonly element?: ButtonElement<Msg> | undefined } = {}
): ButtonElement<Msg> {
  const size = options.size ?? "default"
  return styled<ButtonElement<Msg>>(
    options.element ?? h.button.attr("type", "button"),
    "segmented-control-item",
    "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-md border border-transparent font-medium text-base text-muted-foreground/72 outline-2 outline-transparent transition-[color,outline-color] hover:bg-transparent hover:text-muted-foreground focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-64 data-disabled:pointer-events-none data-disabled:opacity-64 sm:text-sm",
    "data-checked:bg-background data-checked:text-foreground data-checked:shadow-sm/5 dark:data-checked:bg-input",
    "aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm/5 dark:aria-[current=page]:bg-input",
    "data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-sm/5 dark:data-pressed:bg-input",
    "[:has(>[data-slot=segmented-control-indicator]:not([hidden]))>&]:bg-transparent! [:has(>[data-slot=segmented-control-indicator]:not([hidden]))>&]:shadow-none!",
    segmentedControlItemLayoutClassName,
    segmentedControlItemSizeClassNames[size],
    options.class
  ).attr("data-size", size)
}
