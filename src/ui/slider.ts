import { cn } from "#lib/cn"
import { type ClassOption, type ElementOf, type ElementOption, styled } from "#lib/element"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Slider as KitSlider, type SliderProps } from "effect/ui/kit"

/** What `Slider`'s `children` function receives. */
export type SliderParts = Component.Headless.Parts<typeof KitSlider>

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

/**
 * A slider, with a thumb for each value when `value` is an array. Store what
 * `Moved` reports, whose type is a number or an array, whichever you passed:
 * `Slider(h, { props: { value: model.volume }, onEmit: { Moved: ({ value }) => typeof value === "number" ? MovedVolume({ value }) : undefined }, getAriaLabel: () => "Volume" })`.
 *
 * In a field, pass `disabled: field.disabled` in `props` and
 * `input: () => field.control(h.input)`. A range takes
 * `element: field.group(h.div)` and `field.member(h.input)` for each thumb.
 */
export const Slider = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & {
    /** Tells two sliders of one view apart. */
    readonly key?: string | undefined
    readonly props: SliderProps
    /** `Moved` reports each value on the way, `Committed` the one the user stops at. */
    readonly onEmit?: {
      readonly Moved?: ((event: { readonly value: SliderProps["value"] }) => NoInfer<Msg> | undefined) | undefined
      readonly Committed?: ((event: { readonly value: SliderProps["value"] }) => NoInfer<Msg> | undefined) | undefined
    } | undefined
    /** Names each thumb: `(index) => index === 0 ? "Minimum" : "Maximum"`. */
    readonly getAriaLabel?: ((index: number) => string) | undefined
    /** The range input inside each thumb, to give it a form name: `() => h.input.attr("name", "volume")`. */
    readonly input?: ((index: number) => ElementOf<Msg, "input">) | undefined
    /** What goes above the track, such as a row with a label and a `SliderValue`. */
    readonly children?: C | ((slider: SliderParts) => C) | undefined
  }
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
          slider
            .control(
              styled(
                h.div,
                "slider-control",
                "flex touch-none select-none data-disabled:pointer-events-none data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-44 data-[orientation=vertical]:flex-col data-disabled:opacity-64",
                place.control
              )
            )
            .children(
              slider
                .track(
                  styled(
                    h.div,
                    "slider-track",
                    "relative grow select-none before:absolute before:rounded-full before:bg-input data-[orientation=horizontal]:h-1 data-[orientation=vertical]:h-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1 data-[orientation=horizontal]:before:inset-x-0.5 data-[orientation=vertical]:before:inset-x-0 data-[orientation=horizontal]:before:inset-y-0 data-[orientation=vertical]:before:inset-y-0.5",
                    place.track
                  )
                )
                .children(
                  slider.indicator(
                    styled(
                      h.div,
                      "slider-indicator",
                      "select-none rounded-full bg-primary data-[orientation=horizontal]:ms-0.5 data-[orientation=vertical]:mb-0.5",
                      slider.values.length > 1 ? place.betweenThumbs : place.fromStart
                    )
                  ),
                  slider.values.map((_, index) => {
                    const input = options.input?.(index) ?? h.input
                    return slider.thumb({
                      index,
                      element: styled(
                        h.div,
                        "slider-thumb",
                        "block size-5 shrink-0 select-none rounded-full border border-input bg-white not-dark:bg-clip-padding shadow-xs/5 outline-none transition-[box-shadow,scale] before:absolute before:inset-0 before:rounded-full before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:ring-[3px] has-focus-visible:ring-ring/24 data-dragging:scale-120 sm:size-4 dark:border-background dark:has-focus-visible:ring-ring/48 [:has(*:focus-visible),[data-dragging]]:shadow-none",
                        place.thumb
                      ),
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
 * The value as text, or the values of a range with a dash between them. Draw
 * it in `Slider`'s `children`, `children: (slider) => [SliderValue(h, slider)]`,
 * and chain children of your own for another text.
 */
export const SliderValue = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: ClassOption = {}) =>
  slider.value(styled(h.output, "slider-value", "flex justify-end text-sm", options.class))
    // In `forward`, to see the text the caller chains.
    .forward((output) =>
      output.content?.length
        ? output
        : output.children(slider.values.map((value) => value.toLocaleString()).join(" – "))
    )
