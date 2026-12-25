import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Slider as KitSlider, type SliderEvents, type SliderProps } from "effect/ui/kit"

/** What a kit `Slider`'s `view` closure receives, and what `Slider`'s `children` function gets. */
export type SliderParts = Component.Headless.Parts<typeof KitSlider>

interface ClassOption {
  readonly class?: string | undefined
}

const control =
  "flex touch-none select-none data-disabled:pointer-events-none data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-44 data-[orientation=vertical]:flex-col data-disabled:opacity-64"

const track =
  "relative grow select-none before:absolute before:rounded-full before:bg-input data-[orientation=horizontal]:h-1 data-[orientation=vertical]:h-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1 data-[orientation=horizontal]:before:inset-x-0.5 data-[orientation=vertical]:before:inset-x-0 data-[orientation=horizontal]:before:inset-y-0 data-[orientation=vertical]:before:inset-y-0.5"

const indicator =
  "select-none rounded-full bg-primary data-[orientation=horizontal]:ms-0.5 data-[orientation=vertical]:mb-0.5"

const thumb =
  "block size-5 shrink-0 select-none rounded-full border border-input bg-white not-dark:bg-clip-padding shadow-xs/5 outline-none transition-[box-shadow,scale] before:absolute before:inset-0 before:rounded-full before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:ring-[3px] has-focus-visible:ring-ring/24 data-dragging:scale-120 sm:size-4 dark:border-background dark:has-focus-visible:ring-ring/48 [:has(*:focus-visible),[data-dragging]]:shadow-none"

// The ends of the scale are half a thumb in from the control's, so the thumb never overhangs: the control is
// padded by that much, and the rail and the fill are drawn back out over it. A held thumb grows from its own share
// of its length, so it doesn't overhang then either: from its left side at 0%, from its right side at 100%.
const placed = {
  horizontal: {
    control: "px-2.5 sm:px-2",
    track: "before:-inset-x-2! sm:before:-inset-x-1.5!",
    fromStart:
      "absolute -start-2.5 h-full w-[calc(var(--slider-indicator-size)+--spacing(2.5))] sm:-start-2 sm:w-[calc(var(--slider-indicator-size)+--spacing(2))]",
    betweenThumbs:
      "absolute start-(--slider-indicator-start) h-full w-(--slider-indicator-size) rtl:start-[calc(100%-var(--slider-indicator-start)-var(--slider-indicator-size))]",
    thumb:
      "absolute top-1/2 left-(--slider-thumb-position) origin-[var(--slider-thumb-position)_50%] -translate-1/2 focus-within:z-1"
  },
  vertical: {
    control: "py-2.5 sm:py-2",
    track: "before:-inset-y-2! sm:before:-inset-y-1.5!",
    fromStart:
      "absolute -bottom-2.5 h-[calc(var(--slider-indicator-size)+--spacing(2.5))] w-full sm:-bottom-2 sm:h-[calc(var(--slider-indicator-size)+--spacing(2))]",
    betweenThumbs: "absolute bottom-(--slider-indicator-start) h-(--slider-indicator-size) w-full",
    thumb:
      "absolute bottom-(--slider-thumb-position) left-1/2 origin-[50%_calc(100%-var(--slider-thumb-position))] -translate-x-1/2 translate-y-1/2 focus-within:z-1"
  }
} as const

export interface SliderOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** Tells two sliders drawn by one view apart. */
  readonly key?: string | undefined
  /**
   * `value` (a number, or an array for a thumb per value), `min` and `max`
   * (`0` and `100` unless set), `step`, `largeStep`, `orientation`,
   * `thumbCollisionBehavior`, `minStepsBetweenValues` and `disabled`.
   */
  readonly props: SliderProps
  /** What the slider's `Moved` and `Committed` events become. */
  readonly onEmit?:
    | {
      readonly Moved?: ((event: Extract<SliderEvents, { readonly _tag: "Moved" }>) => Msg | undefined) | undefined
      readonly Committed?:
        | ((event: Extract<SliderEvents, { readonly _tag: "Committed" }>) => Msg | undefined)
        | undefined
    }
    | undefined
  /** Names each thumb, by its index: `getAriaLabel: (index) => index === 0 ? "Minimum" : "Maximum"`. */
  readonly getAriaLabel?: ((index: number) => string) | undefined
  /**
   * The caller's `h.div` for the root, to give it an `aria-label` or a
   * field's group: `element: h.div.attr("aria-label", "Opacity")`,
   * `element: field.group(h.div)`.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /**
   * The range input inside each thumb, by index, for a form name, the text of
   * its value, or a field: `input: () => h.input.attr("name", "volume")`,
   * `input: () => field.control(h.input)`, with `disabled: field.disabled` in
   * `props`. `h.input` unless set.
   */
  readonly input?: ((index: number) => ReturnType<Html.H<Msg>["input"]["attr"]>) | undefined
  /** What goes above the track, such as a label row with `SliderValue`. A function gets the slider's parts. */
  readonly children?: C | ((slider: SliderParts) => C) | undefined
}

/**
 * A slider with a thumb per value, drawn whole: the track, its fill and the
 * thumbs. Pass the value in `props` and store what `onEmit.Moved` reports:
 * `Slider(h, { props: { value: model.volume }, onEmit: { Moved: ({ value }) => MovedVolume({ value }) }, getAriaLabel: () => "Volume" })`.
 * An array value draws a range with a thumb per value.
 */
export const Slider = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: SliderOptions<Msg, C>
) =>
  KitSlider(h, {
    key: options.key,
    props: options.props,
    onEmit: {
      Moved: (event) => options.onEmit?.Moved?.(event),
      Committed: (event) => options.onEmit?.Committed?.(event)
    },
    view: (slider) => {
      const place = placed[slider.orientation]
      return slider
        .root((options.element ?? h.div).class(cn("data-[orientation=horizontal]:w-full", options.class)))
        .children(
          (typeof options.children === "function" ? options.children(slider) : options.children) ?? [],
          slider.control(styled(h.div, "slider-control", control, place.control)).children(
            slider.track(styled(h.div, "slider-track", track, place.track)).children(
              slider.indicator(
                styled(
                  h.div,
                  "slider-indicator",
                  indicator,
                  slider.values.length > 1 ? place.betweenThumbs : place.fromStart
                )
              ),
              slider.values.map((_, index) => {
                const input = options.input?.(index) ?? h.input
                return slider.thumb({
                  index,
                  element: styled(h.div, "slider-thumb", thumb, place.thumb),
                  input: options.getAriaLabel === undefined
                    ? input
                    : input.attr("aria-label", options.getAriaLabel(index))
                })
              })
            )
          )
        )
    }
  })

/**
 * The slider's value as text, the values joined by an en dash unless you
 * chain your own: `SliderValue(h, slider).children("$" + slider.values[0])`.
 * Draw it in `Slider`'s `children`: `children: (slider) => [SliderValue(h, slider)]`.
 */
export const SliderValue = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: ClassOption = {}) =>
  slider.value(styled(h.output, "slider-value", "flex justify-end text-sm", options.class))
    // In `forward`, to see the text the caller chains.
    .forward((node) =>
      node.content !== undefined && node.content.length > 0
        ? node
        : node.children(slider.values.map((value) => value.toLocaleString()).join(" – "))
    )
