import type { Html } from "effect/ui/html"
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

/**
 * The pill, placed over the active item by CSS anchor positioning: the item
 * names itself an anchor and the pill takes its place and size. It goes when no
 * item is active. A browser without anchors has no sliding pill: there the
 * active item draws one of its own.
 */
const SegmentedControlIndicator = <Msg>(h: Html.H<Msg>) =>
  styled(
    h.span,
    "segmented-control-indicator",
    "pointer-events-none absolute -z-1 top-[anchor(top)] left-[anchor(left)] h-[anchor-size(height)] w-[anchor-size(width)] [position-anchor:--segmented-control-item] transition-[width,height,top,left] duration-200 ease-in-out motion-reduce:transition-none",
    "not-supports-[anchor-name:none]:hidden [:not(:has([data-checked],[aria-current=page],[data-pressed]))>&]:hidden",
    segmentedControlIndicatorSurfaceClassName
  )

export interface SegmentedControlOptions {
  readonly class?: string | undefined
}

/**
 * The segmented surface, with a pill that slides to the active item. Chain the
 * items as children. The element gives the semantics: a kit radio group's
 * root, a `h.nav`, a kit toggle group's root.
 * `SegmentedControl(h, { element: radioGroup.root(h.div) }).children(SegmentedControlItem(h, { element: ... }))`.
 * A `h.div` when `element` is left out.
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
  ).children(SegmentedControlIndicator(h))
}

export interface SegmentedControlItemOptions {
  /** The item's height and padding. Pass the same `size` to every item of a control. `"default"` unless set. */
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
  return styled<ButtonElement<Msg>>(
    options.element ?? h.button.attr("type", "button"),
    "segmented-control-item",
    "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-md border border-transparent font-medium text-base text-muted-foreground/72 outline-2 outline-transparent transition-[color,outline-color] hover:bg-transparent hover:text-muted-foreground focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-64 data-disabled:pointer-events-none data-disabled:opacity-64 sm:text-sm",
    "data-checked:bg-background data-checked:text-foreground data-checked:shadow-sm/5 dark:data-checked:bg-input",
    "aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm/5 dark:aria-[current=page]:bg-input",
    "data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-sm/5 dark:data-pressed:bg-input",
    "data-checked:[anchor-name:--segmented-control-item] aria-[current=page]:[anchor-name:--segmented-control-item] data-pressed:[anchor-name:--segmented-control-item]",
    "supports-[anchor-name:none]:bg-transparent! supports-[anchor-name:none]:shadow-none!",
    segmentedControlItemLayoutClassName,
    segmentedControlItemSizeClassNames[options.size ?? "default"],
    options.class
  )
}
