import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { MinusIcon, PlusIcon } from "#lib/icons"
import { Label } from "#ui/label"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { NumberField } from "effect/ui/kit"

/** What a `NumberField`'s `view` closure receives. */
export type NumberFieldParts = Component.Headless.Parts<typeof NumberField>

export type NumberFieldSize = "sm" | "default" | "lg"

const group =
  "relative flex w-full justify-between rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base text-foreground shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-data-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-aria-invalid:border-destructive/36 focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 data-disabled:pointer-events-none data-disabled:opacity-64 sm:text-sm dark:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [[data-disabled],:focus-within,[aria-invalid]]:shadow-none"

/**
 * The column around a `NumberFieldGroup`, with an optional
 * `NumberFieldScrubArea` above it. In a field, pass `disabled: field.disabled`
 * to the kit's `props`.
 *
 * For an input without buttons, such as one in a `Group`, `group` draws the
 * root and its group as one element. It has nothing to space, and `gap-0` keeps
 * its height on a touch screen:
 * `NumberFieldRoot(h, numberField, { group: true, class: "gap-0" }).children(NumberFieldInput(h, numberField))`.
 */
export const NumberFieldRoot = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & {
    readonly size?: NumberFieldSize | undefined
    readonly group?: boolean | undefined
  } = {}
) => {
  const root = styled(
    h.div,
    "number-field",
    options.group === true && group,
    "flex w-full flex-col items-start gap-2",
    options.class
  ).attr("data-size", options.size ?? "default")
  return numberField.root(options.group === true ? numberField.group(root) : root)
}

/**
 * The frame around the input and its buttons:
 * `NumberFieldGroup(h, numberField).children(NumberFieldDecrement(h, numberField), NumberFieldInput(h, numberField), NumberFieldIncrement(h, numberField))`.
 */
export const NumberFieldGroup = <Msg>(h: Html.H<Msg>, numberField: NumberFieldParts, options: ClassOption = {}) =>
  numberField.group(styled(h.div, "number-field-group", group, options.class))

interface StepperOptions extends ClassOption {
  /** Makes this one button unavailable. */
  readonly disabled?: boolean | undefined
}

/** The minus button. Its name is "Decrease" unless you chain an `aria-label`. */
export const NumberFieldDecrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: StepperOptions = {}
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

/** The plus button. Its name is "Increase" unless you chain an `aria-label`. */
export const NumberFieldIncrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: StepperOptions = {}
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

/**
 * The text input. Chain an `aria-label`, or pass the element a label points at:
 * `field.control(h.input)` in a field, `h.input.attr("id", "quantity")`.
 */
export const NumberFieldInput = <Msg, E extends Styleable<"input"> = Html.H<Msg>["input"]>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  numberField.input(
    styled(
      elementOr(options.element, h.input),
      "number-field-input",
      "h-8.5 in-data-[size=lg]:h-9.5 in-data-[size=sm]:h-7.5 w-full min-w-0 grow bg-transparent in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] text-center text-foreground tabular-nums in-data-[size=lg]:leading-9.5 in-data-[size=sm]:leading-7.5 leading-8.5 outline-none sm:h-7.5 sm:in-data-[size=lg]:h-8.5 sm:in-data-[size=sm]:h-6.5 sm:in-data-[size=lg]:leading-8.5 sm:in-data-[size=sm]:leading-6.5 sm:leading-7.5",
      options.class
    )
  )

/**
 * The input's label, dragged across to change the value. It goes in the
 * `NumberFieldRoot`, before the group:
 * `NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "quantity" })`.
 */
export const NumberFieldScrubArea = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & {
    readonly label: string
    /** The `id` of the `NumberFieldInput`, or the `id` prop of its field. */
    readonly for: string
    /** The way to drag: `"horizontal"` unless set. */
    readonly direction?: "horizontal" | "vertical" | undefined
    /** How many pixels the pointer moves before the value changes: 2 unless set. */
    readonly pixelSensitivity?: number | undefined
  }
) =>
  numberField
    .scrubArea({
      element: styled(h.span, "number-field-scrub-area", "flex cursor-ew-resize", options.class),
      direction: options.direction,
      pixelSensitivity: options.pixelSensitivity
    })
    .children(
      Label(h, { class: "cursor-ew-resize" }).attr("for", options.for).children(options.label),
      numberField
        // A popover, which the browser gives a background.
        .scrubAreaCursor(h.span.class("bg-transparent", "drop-shadow-[0_1px_1px_#0008] filter"))
        ?.children(CursorGrowIcon(h))
    )

/** The two-headed arrow that stands in for the pointer during a drag. */
export const CursorGrowIcon = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.svg
    .attrs({
      "aria-hidden": "true",
      fill: "black",
      height: "14",
      stroke: "white",
      viewBox: "0 0 24 14",
      width: "26",
      xmlns: "http://www.w3.org/2000/svg"
    })
    .class(options.class)
    .children(
      h.path.attr("d", "M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z")
    )
