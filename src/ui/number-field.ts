import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement, NumberField } from "effect/ui/kit"
import { type Styleable, styled } from "#lib/element"
import { MinusIcon, PlusIcon } from "#lib/icons"
import { Label } from "#ui/label"

/** What a kit `NumberField`'s `view` closure receives. */
export type NumberFieldParts = Component.Headless.Parts<typeof NumberField>

export type NumberFieldSize = "sm" | "default" | "lg"

interface ClassOption {
  readonly class?: string | undefined
}

const groupClass =
  "relative flex w-full justify-between rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base text-foreground shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-data-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-aria-invalid:border-destructive/36 focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 data-disabled:pointer-events-none data-disabled:opacity-64 sm:text-sm dark:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [[data-disabled],:focus-within,[aria-invalid]]:shadow-none"

export interface NumberFieldRootOptions<E> extends ClassOption {
  /** Sizes the input and the buttons inside. `"default"` unless set. */
  readonly size?: NumberFieldSize | undefined
  /** Draws the root and its `NumberFieldGroup` as one element: for an input without buttons, such as one in a `Group`. */
  readonly group?: boolean | undefined
  /** The caller's element, to draw another part on it: `field.root(h.div)` when the number field is a whole field. */
  readonly element?: E | undefined
}

/**
 * The number field's column: an optional `NumberFieldScrubArea`, then the
 * `NumberFieldGroup`. Draw it in a kit `NumberField`'s `view`:
 *
 * ```ts
 * NumberFieldRoot(h, numberField, { size: "sm" }).children(
 *   NumberFieldGroup(h, numberField).children(
 *     NumberFieldDecrement(h, numberField),
 *     NumberFieldInput(h, numberField).attr("aria-label", "Quantity"),
 *     NumberFieldIncrement(h, numberField)
 *   )
 * )
 * ```
 *
 * In a field, pass `disabled: field.disabled` to the kit's `props` and
 * `field.control(h.input)` to `NumberFieldInput` as `element`.
 *
 * With `group: true` the root is its own group, and the input goes straight
 * in it: `NumberFieldRoot(h, numberField, { group: true, class: "gap-0" }).children(NumberFieldInput(h, numberField))`.
 * In a `Group`, whose looks go by its direct children, draw that root straight
 * in the `Group`.
 */
export const NumberFieldRoot = <Msg, E extends Styleable = ReturnType<Html.H<Msg>["div"]["attr"]>>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldRootOptions<E> = {}
): ReturnType<E["attr"]> => {
  const root = (styled(
    options.element ?? h.div,
    "number-field",
    options.group === true && groupClass,
    "flex w-full flex-col items-start gap-2",
    options.class
  ) as ReturnType<Html.H<Msg>["div"]["attr"]>).attr("data-size", options.size ?? "default")
  return numberField.root(options.group === true ? numberField.group(root) : root) as ReturnType<E["attr"]>
}

/** The frame around the input and its two buttons: `NumberFieldDecrement`, `NumberFieldInput`, `NumberFieldIncrement`. */
export const NumberFieldGroup = <Msg>(h: Html.H<Msg>, numberField: NumberFieldParts, options: ClassOption = {}) =>
  numberField.group(styled(h.div, "number-field-group", groupClass, options.class))

export interface NumberFieldStepperOptions extends ClassOption {
  /** Makes this one button unavailable. */
  readonly disabled?: boolean | undefined
}

/** The minus button. Chain `.attr("aria-label", ...)` to replace its name, "Decrease". */
export const NumberFieldDecrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldStepperOptions = {}
) =>
  numberField
    .decrement({
      element: styled(
        h.button,
        "number-field-decrement",
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-s-[calc(var(--radius-lg)-1px)] in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
        options.class
      ),
      disabled: options.disabled
    })
    .children(MinusIcon(h))

/** The plus button. Chain `.attr("aria-label", ...)` to replace its name, "Increase". */
export const NumberFieldIncrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldStepperOptions = {}
) =>
  numberField
    .increment({
      element: styled(
        h.button,
        "number-field-increment",
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-e-[calc(var(--radius-lg)-1px)] in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
        options.class
      ),
      disabled: options.disabled
    })
    .children(PlusIcon(h))

export interface NumberFieldInputOptions<Msg, R = never> extends ClassOption {
  /** The caller's `h.input`: `field.control(h.input)` in a field, or `h.input.attr("id", "quantity")` for a label to point at. */
  readonly element?: InputElement<Msg, R> | undefined
}

/**
 * The text input. Name it with a field's label, a `Label` or a
 * `NumberFieldScrubArea` that points at its `id`, or `.attr("aria-label", "Quantity")`.
 */
export const NumberFieldInput = <Msg, R = never>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldInputOptions<Msg, R> = {}
) =>
  numberField.input(
    styled(
      (options.element ?? h.input) as InputElement<Msg, R>,
      "number-field-input",
      "h-8.5 in-data-[size=lg]:h-9.5 in-data-[size=sm]:h-7.5 w-full min-w-0 grow bg-transparent in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] text-center text-foreground tabular-nums in-data-[size=lg]:leading-9.5 in-data-[size=sm]:leading-7.5 leading-8.5 outline-none sm:h-7.5 sm:in-data-[size=lg]:h-8.5 sm:in-data-[size=sm]:h-6.5 sm:in-data-[size=lg]:leading-8.5 sm:in-data-[size=sm]:leading-6.5 sm:leading-7.5",
      options.class
    )
  )

export interface NumberFieldScrubAreaOptions extends ClassOption {
  /** The label's text. */
  readonly label: string
  /** The `id` of the input the label names: the one you give it, or the `id` prop of its field. */
  readonly for: string
  /** The drag that changes the value: `"horizontal"` unless set. */
  readonly direction?: "horizontal" | "vertical" | undefined
  /** How many pixels the pointer moves before the value changes, 2 by default. */
  readonly pixelSensitivity?: number | undefined
  /** How far the cursor goes from the area before it comes back in on the other side. */
  readonly teleportDistance?: number | undefined
}

/**
 * The input's label, dragged across to change the value. Put it straight into
 * `NumberFieldRoot`, before the group, and give it the input's `id`:
 *
 * ```ts
 * NumberFieldRoot(h, numberField).children(
 *   NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "quantity" }),
 *   NumberFieldGroup(h, numberField).children(
 *     NumberFieldInput(h, numberField, { element: h.input.attr("id", "quantity") })
 *   )
 * )
 * ```
 *
 * A two-headed arrow stands in for the pointer during a drag.
 */
export const NumberFieldScrubArea = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldScrubAreaOptions
) =>
  numberField
    .scrubArea({
      element: styled(h.span, "number-field-scrub-area", "flex cursor-ew-resize", options.class),
      direction: options.direction,
      pixelSensitivity: options.pixelSensitivity,
      teleportDistance: options.teleportDistance
    })
    .children(
      Label(h, { class: "cursor-ew-resize" }).attr("for", options.for).children(options.label),
      numberField
        // A popover, which the browser gives a background.
        .scrubAreaCursor(h.span.class("bg-transparent", "drop-shadow-[0_1px_1px_#0008] filter"))
        ?.children(CursorGrowIcon(h))
    )

/** The two-headed arrow a drag across `NumberFieldScrubArea` shows. */
export const CursorGrowIcon = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.svg
    .attrs({
      "aria-hidden": "true",
      class: options.class,
      fill: "black",
      height: "14",
      stroke: "white",
      viewBox: "0 0 24 14",
      width: "26",
      xmlns: "http://www.w3.org/2000/svg"
    })
    .children(h.path.attr("d", "M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z"))
