import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

/** The height and padding of an item, shared with `TabsTab`. */
export const segmentedControlItemSizeClassNames = {
  default: "h-8.5 px-[calc(--spacing(2.5)-1px)] sm:h-7.5",
  lg: "h-9.5 px-[calc(--spacing(3)-1px)] sm:h-8.5",
  sm: "h-7.5 px-[calc(--spacing(2)-1px)] sm:h-6.5"
} as const

export type SegmentedControlSize = keyof typeof segmentedControlItemSizeClassNames

/** The gap and the icons of an item, shared with `TabsTab`. */
export const segmentedControlItemLayoutClassName =
  "gap-1.5 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0"

/** The look of the pill behind the active item, shared with `TabsList`. */
export const segmentedControlIndicatorSurfaceClassName = "rounded-md bg-background shadow-sm/5 dark:bg-input"

/**
 * A row of segments on a muted surface, with a pill that slides to the active
 * one. The `element` says what the segments are, a radio group, a toggle group
 * or links: `SegmentedControl(h, { element: radioGroup.root(h.div) }).children(items)`.
 */
export const SegmentedControl = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.div),
    "segmented-control",
    "relative z-0 flex w-fit items-center justify-center gap-0.5 rounded-lg bg-muted p-0.5",
    options.class
  ).children(
    // The active item names itself an anchor, and the pill takes its place and size. A browser without anchors has no
    // pill: there the active item draws its own.
    styled(
      h.span,
      "segmented-control-indicator",
      "pointer-events-none absolute -z-1 top-[anchor(top)] left-[anchor(left)] h-[anchor-size(height)] w-[anchor-size(width)] [position-anchor:--segmented-control-item] transition-[width,height,top,left] duration-200 ease-in-out motion-reduce:transition-none",
      "not-supports-[anchor-name:none]:hidden [:not(:has([data-checked],[aria-current=page],[data-pressed]))>&]:hidden",
      segmentedControlIndicatorSurfaceClassName
    )
  )

/**
 * One segment, a `<button>` unless `element` is another part or a link:
 * `SegmentedControlItem(h, { element: radioGroup.radio({ element: h.button, value }) }).children("Monthly")`.
 *
 * It is the active one while it is a checked radio, a pressed toggle or a link
 * with `aria-current="page"`. Pass the same `size` to every item of a control.
 */
export const SegmentedControlItem = <Msg, E extends Styleable = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> & { readonly size?: SegmentedControlSize | undefined } = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.button.attr("type", "button")),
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
