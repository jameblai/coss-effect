import { Effect, Schema, Stream } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Slider as KitSlider, type SliderEvents, type SliderProps } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"

/** What a kit `Slider`'s `view` closure receives, and what `Slider`'s `children` function gets. */
export type SliderParts = Component.Headless.Parts<typeof KitSlider>

/**
 * The parts `Slider`'s `children` function gets: the kit's, the ids of the
 * thumbs' inputs, and the values as text in the slider's `locale` and `format`.
 */
export type SliderChildParts = SliderParts & {
  readonly inputIds: ReadonlyArray<string>
  readonly formattedValues: ReadonlyArray<string>
}

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Keeps the thumbs inside the control's ends.
 *
 * - Measures the control and each thumb, and writes each thumb's `--position`
 *   and the fill's `--start-position` and `--relative-size`, as percentages of
 *   the control, after every change of value, size or direction. In a
 *   right-to-left layout it also centres the thumb from its other side.
 * - While the pointer is down, insets the control's content box by half a
 *   thumb, and the track back out by as much. The kit maps the pointer over
 *   that box, so the thumb's centre follows the pointer from end to end, and
 *   nothing moves.
 * - Raises the focused thumb, and keeps the last one used above the others.
 */
const PlaceSliderThumbs = Mount.make(
  "PlaceSliderThumbs",
  {
    args: {
      vertical: Schema.Boolean,
      min: Schema.Number,
      max: Schema.Number,
      values: Schema.Array(Schema.Number)
    }
  },
  (track: HTMLElement, args, changes) =>
    Effect.gen(function*() {
      let current = args
      const control = track.parentElement ?? track
      const thumbs = () => Array.from(track.querySelectorAll<HTMLElement>("[data-slot=slider-thumb]"))
      const place = () => {
        const { max, min, values, vertical } = current
        const rtl = getComputedStyle(control).direction === "rtl"
        const controlRect = control.getBoundingClientRect()
        const side = vertical ? "height" : "width"
        const positions: Array<number | undefined> = []
        for (const thumb of thumbs()) {
          thumb.style.translate = vertical ? "-50% 50%" : rtl ? "50% -50%" : "-50% -50%"
          const input = thumb.querySelector("input")
          if (input !== null) input.style.writingMode = vertical ? (rtl ? "vertical-rl" : "vertical-lr") : ""
          const index = Number(thumb.dataset["index"])
          const value = values[index]
          if (value === undefined) continue
          const thumbRect = thumb.getBoundingClientRect()
          const travel = controlRect[side] - thumbRect[side]
          const offset = thumbRect[side] / 2 + travel * ((value - min) * 100 / (max - min)) / 100
          const position = offset / controlRect[side] * 100
          positions[index] = Number.isFinite(position) ? position : undefined
          if (positions[index] !== undefined) thumb.style.setProperty("--position", `${positions[index]}%`)
        }
        const indicator = track.querySelector<HTMLElement>("[data-slot=slider-indicator]")
        const start = positions[0]
        const end = positions[values.length - 1]
        if (indicator === null || start === undefined) return
        indicator.style.setProperty("--start-position", `${start}%`)
        if (values.length > 1 && end !== undefined) indicator.style.setProperty("--relative-size", `${end - start}%`)
      }
      let active = -1
      let lastUsed = -1
      const stack = () => {
        const range = current.values.length > 1
        for (const thumb of thumbs()) {
          const index = Number(thumb.dataset["index"])
          thumb.style.zIndex = active === index ? (range ? "2" : "1") : range && lastUsed === index ? "1" : ""
        }
      }
      const use = (index: number) => {
        active = index
        if (index >= 0) lastUsed = index
        stack()
      }

      const inset = (size: number) => {
        const { vertical } = current
        const padding = size === 0 ? "" : `${size}px`
        const margin = size === 0 ? "" : `-${size}px`
        control.style.setProperty(vertical ? "padding-block" : "padding-inline", padding)
        track.style.setProperty(vertical ? "margin-block" : "margin-inline", margin)
      }
      let pointer: number | undefined
      const release = (event: Event) => {
        if (event instanceof PointerEvent && event.pointerId !== pointer) return
        if (pointer === undefined) return
        pointer = undefined
        inset(0)
        use(-1)
      }

      const document = track.ownerDocument
      const view = document.defaultView
      const listening = new AbortController()
      const { signal } = listening
      track.addEventListener("focusin", (event) => {
        const thumb = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-index]") : null
        if (thumb !== null) use(Number(thumb.dataset["index"]))
      }, { signal })
      track.addEventListener("focusout", () => use(-1), { signal })
      // Before the kit reads the pointer's place, on the same element.
      control.addEventListener("pointerdown", (event) => {
        const thumb = thumbs()[0]
        if (event.button !== 0 || pointer !== undefined || thumb === undefined) return
        pointer = event.pointerId
        inset(thumb.getBoundingClientRect()[current.vertical ? "height" : "width"] / 2)
      }, { capture: true, signal })
      for (const name of ["pointerup", "pointercancel"]) document.addEventListener(name, release, { signal })
      control.addEventListener("lostpointercapture", release, { signal })
      view?.addEventListener("blur", release, { signal })
      const direction = view === null ? undefined : new view.MutationObserver(place)
      direction?.observe(document, { attributeFilter: ["dir"], subtree: true })

      const observer = view === null || typeof view.ResizeObserver !== "function"
        ? undefined
        : new view.ResizeObserver(place)
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          place()
          // The outer box: the inset of a press changes only the inner one, while the thumb is drawn larger.
          observer?.observe(control, { box: "border-box" })
          for (const thumb of thumbs()) observer?.observe(thumb)
        }),
        () =>
          Effect.sync(() => {
            observer?.disconnect()
            direction?.disconnect()
            listening.abort()
          })
      )
      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          current = next
          place()
          stack()
          for (const thumb of thumbs()) observer?.observe(thumb)
        }))
      return Component.noop
    })
)

// Visually hidden, as large as the thumb, so a screen reader's focus ring matches it.
const hiddenInput =
  "clip-path:inset(50%);overflow:hidden;white-space:nowrap;border:0;padding:0;width:100%;height:100%;margin:0;position:fixed;top:0;left:0"

const percent = (share: number): string => `${share * 100}%`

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
   * The caller's `h.div`, to give the root an `aria-label`, an `id` or any
   * other attribute: `element: h.div.attr("aria-label", "Opacity")`.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /** How the values read as text, in `SliderValue` and to a screen reader: `{ style: "currency", currency: "USD" }`. */
  readonly format?: Intl.NumberFormatOptions | undefined
  /** The language the values are written in. The browser's unless set. */
  readonly locale?: Intl.LocalesArgument
  /** The name each thumb's value is submitted under. */
  readonly name?: string | undefined
  /**
   * The range input inside each thumb, by index, for a field's control:
   * `input: () => field.control(h.input)`. `h.input` unless set.
   */
  readonly input?: ((index: number) => ReturnType<Html.H<Msg>["input"]["attr"]>) | undefined
  /** What goes above the track, such as a label row with `SliderValue`. A function gets the slider's parts. */
  readonly children?: C | ((slider: SliderChildParts) => C) | undefined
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
) => {
  const min = options.props.min ?? 0
  const max = options.props.max ?? 100
  const share = (value: number): number => max === min ? 0 : (value - min) / (max - min)
  return KitSlider(h, {
    key: options.key,
    props: { ...options.props, min, max },
    onEmit: {
      Moved: (event) => options.onEmit?.Moved?.(event),
      Committed: (event) => options.onEmit?.Committed?.(event)
    },
    view: (slider) => {
      const vertical = slider.orientation === "vertical"
      const values = slider.values
      const range = values.length > 1
      const formattedValues = values.map((value) => new Intl.NumberFormat(options.locale, options.format).format(value))
      const first = share(values[0] ?? min)
      const last = share(values[values.length - 1] ?? min)
      const inputs = values.map((_, index) => {
        const input = options.input?.(index) ?? h.input
        return input.elementAttrs["id"] === undefined
          ? input.attr("id", h.id("slider-input", `${options.key ?? ""}:${index}`))
          : input
      })
      const inputIds = inputs.map((input) => input.elementAttrs["id"] ?? "")
      const children = typeof options.children === "function"
        ? options.children({ ...slider, formattedValues, inputIds })
        : options.children
      return slider
        .root(
          styled(options.element ?? h.div, undefined, "data-[orientation=horizontal]:w-full", options.class)
        )
        .children(
          children ?? [],
          slider
            .control(
              h.div
                .class(
                  "flex touch-none select-none data-disabled:pointer-events-none data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-44 data-[orientation=vertical]:flex-col data-disabled:opacity-64"
                )
                .attr("data-slot", "slider-control")
            )
            .children(
              slider
                .track(
                  h.div
                    .class(
                      "relative grow select-none before:absolute before:rounded-full before:bg-input data-[orientation=horizontal]:h-1 data-[orientation=vertical]:h-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1 data-[orientation=horizontal]:before:inset-x-0.5 data-[orientation=vertical]:before:inset-x-0 data-[orientation=horizontal]:before:inset-y-0 data-[orientation=vertical]:before:inset-y-0.5"
                    )
                    .attr("data-slot", "slider-track")
                    .style({ position: "relative" })
                    .onMount(PlaceSliderThumbs({ vertical, min, max, values }))
                )
                .children(
                  slider.indicator(
                    h.div
                      .class(
                        "select-none rounded-full bg-primary data-[orientation=horizontal]:ms-0.5 data-[orientation=vertical]:mb-0.5"
                      )
                      .attr("data-slot", "slider-indicator")
                      .style(
                        vertical
                          ? {
                            "--start-position": percent(first),
                            "--relative-size": range ? percent(last - first) : undefined,
                            position: "absolute",
                            width: "inherit",
                            bottom: range ? "var(--start-position)" : "0",
                            height: range ? "var(--relative-size)" : "var(--start-position)"
                          }
                          : {
                            "--start-position": percent(first),
                            "--relative-size": range ? percent(last - first) : undefined,
                            position: "relative",
                            height: "inherit",
                            insetInlineStart: range ? "var(--start-position)" : "0",
                            width: range ? "var(--relative-size)" : "var(--start-position)"
                          }
                      )
                  ),
                  values.map((value, index) => {
                    const input = inputs[index]!
                    return slider.thumb({
                      index: Array.isArray(options.props.value) ? index : undefined,
                      element: h.div
                        .key(String(index))
                        .class(
                          "block size-5 shrink-0 select-none rounded-full border border-input bg-white not-dark:bg-clip-padding shadow-xs/5 outline-none transition-[box-shadow,scale] before:absolute before:inset-0 before:rounded-full before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:ring-[3px] has-focus-visible:ring-ring/24 data-dragging:scale-120 sm:size-4 dark:border-background dark:has-focus-visible:ring-ring/48 [:has(*:focus-visible),[data-dragging]]:shadow-none"
                        )
                        .attr("data-slot", "slider-thumb")
                        .style(
                          vertical
                            ? {
                              position: "absolute",
                              bottom: "var(--position)",
                              left: "50%",
                              translate: "-50% 50%",
                              "--position": percent(share(value))
                            }
                            : {
                              position: "absolute",
                              insetInlineStart: "var(--position)",
                              top: "50%",
                              translate: "-50% -50%",
                              "--position": percent(share(value))
                            }
                        ),
                      input: input
                        .attr("aria-label", options.getAriaLabel?.(index))
                        .attr(
                          "aria-valuetext",
                          values.length === 2
                            ? `${formattedValues[index]} ${index === 0 ? "start" : "end"} range`
                            : options.format === undefined
                            ? undefined
                            : formattedValues[index]
                        )
                        .attr("name", options.name)
                        .attr("value", String(value))
                        // Runs after the kit's hiding style, which it replaces with one that keeps the input in the thumb's box.
                        .forward((node) =>
                          node.attr(
                            "style",
                            [input.elementAttrs["style"], vertical ? `${hiddenInput};writing-mode:vertical-lr` : hiddenInput]
                              .filter((style) => style !== undefined && style !== "")
                              .join(";")
                          )
                        )
                    })
                  })
                )
            )
        )
    }
  })
}

/**
 * The slider's value as text, the values joined by an en dash unless you
 * chain your own. Draw it in `Slider`'s `children`:
 * `children: (slider) => [SliderValue(h, slider)]`.
 */
export const SliderValue = <Msg>(
  h: Html.H<Msg>,
  slider: SliderParts & Partial<Pick<SliderChildParts, "inputIds" | "formattedValues">>,
  options: ClassOption = {}
) =>
  slider.value(
    h.output
      .attr("for", slider.inputIds === undefined || slider.inputIds.length === 0 ? undefined : slider.inputIds.join(" "))
      .class(cn("flex justify-end text-sm", options.class))
      .attr("data-slot", "slider-value")
      .forward((node) =>
        node.content !== undefined && node.content.length > 0
          ? node
          : node.children((slider.formattedValues ?? slider.values.map((value) => new Intl.NumberFormat().format(value))).join(" – "))
      )
  )
