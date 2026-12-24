import { type Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, InputElement, NumberField } from "effect/ui/kit"
import { type Styleable, styled } from "#lib/element"
import { MinusIcon, PlusIcon } from "#lib/icons"
import { popupInBodyStyle } from "#lib/popup"
import { Label } from "#ui/label"

/** What a kit `NumberField`'s `view` closure receives. */
export type NumberFieldParts = Component.Headless.Parts<typeof NumberField>

export type NumberFieldSize = "sm" | "default" | "lg"

interface ClassOption {
  readonly class?: string | undefined
}

/** The plain builder of one of `h`'s tags. */
type ElementOf<Msg, Tag extends "div" | "span"> = ReturnType<Html.H<Msg>[Tag]["attr"]>

const groupClass =
  "relative flex w-full justify-between rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base text-foreground shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-data-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-aria-invalid:border-destructive/36 focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 data-disabled:pointer-events-none data-disabled:opacity-64 sm:text-sm dark:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [[data-disabled],:focus-within,[aria-invalid]]:shadow-none"

export interface NumberFieldRootOptions<E> extends ClassOption {
  /** Sizes the input and the buttons inside. `"default"` unless set. */
  readonly size?: NumberFieldSize | undefined
  /**
   * Draws the root as its own `NumberFieldGroup`, one element with the frame's
   * look: for an input without buttons, such as one in a `Group`. Its
   * children go straight in it. A `NumberFieldGroup` passed as `element`
   * would keep the group's own `data-slot` instead.
   */
  readonly group?: boolean | undefined
  /** The caller's element, to draw another tag or stack another part on it: `field.root(h.div)` in a field. `h.div` when left out. */
  readonly element?: E | undefined
}

/**
 * The number field's column: an optional `NumberFieldScrubArea`, then the
 * `NumberFieldGroup`. Draw it in a kit `NumberField`'s `view`:
 * `NumberFieldRoot(h, numberField, { size: "sm" }).children(NumberFieldGroup(h, numberField).children(...))`.
 * In a field, pass `disabled: field.disabled` to the kit's `props` and
 * `field.control(h.input)` to `NumberFieldInput` as `element`. Every other
 * part takes `field.root(...)`, for the field's state attributes.
 *
 * With `group: true` the root is its own group:
 * `NumberFieldRoot(h, numberField, { group: true, class: "gap-0" }).children(NumberFieldInput(h, numberField))`.
 *
 * In a `Group`, whose looks go by its direct children, there are two ways.
 * Draw the root straight in the `Group`, with `group: true`:
 * `Group(h).children(NumberField(h, { ..., view: (numberField) => NumberFieldRoot(h, numberField, { group: true }).children(...) }), Button(h))`.
 * Or call the kit's `NumberField` around the `Group` and return the `Group`
 * from its `view`, for a root that shares the row with parts of its own:
 * `NumberField(h, { ..., view: (numberField) => Group(h).children(NumberFieldRoot(h, numberField, { group: true }).children(...), Button(h)) })`.
 */
export const NumberFieldRoot = <Msg, E extends Styleable = ElementOf<Msg, "div">>(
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
  ) as ElementOf<Msg, "div">).attr("data-size", options.size ?? "default")
  return numberField.root(options.group === true ? numberField.group(root) : root) as ReturnType<E["attr"]>
}

export interface NumberFieldGroupOptions<E> extends ClassOption {
  /** The caller's element, to draw another tag or stack another part on it: `field.root(h.div)` shows a field's state on the group. */
  readonly element?: E | undefined
}

/** The frame around the input and its two buttons: `NumberFieldDecrement`, `NumberFieldInput`, `NumberFieldIncrement`. */
export const NumberFieldGroup = <Msg, E extends Styleable = ElementOf<Msg, "div">>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldGroupOptions<E> = {}
): ReturnType<E["attr"]> =>
  numberField.group(styled(options.element ?? h.div, "number-field-group", groupClass, options.class) as E)

export interface NumberFieldStepperOptions<Msg, R = never> extends ClassOption {
  /** Makes this one button unavailable. */
  readonly disabled?: boolean | undefined
  /** The caller's `h.button`, to stack another part on it: `field.root(h.button)` in a field. `h.button` when left out. */
  readonly element?: ButtonElement<Msg, R> | undefined
}

/** Writes the state of a button that can't be pressed, and `aria-disabled` in every state. */
const stepperElement = <Msg, R>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldStepperOptions<Msg, R>
): ButtonElement<Msg, R> => {
  const element = (options.element ?? h.button) as ButtonElement<Msg, R>
  const disabled = options.disabled === true || numberField.disabled
  return element.forward((node) => {
    const button = node.attr("aria-disabled", node.elementAttrs["aria-disabled"] === "true" ? "true" : "false")
    // At the end of the range the button stays enabled, so the press that got there still gets its release.
    return disabled ? button.disabled(true) : button
  })
}

/** The minus button. Chain `.attr("aria-label", ...)` to replace its name, "Decrease". */
export const NumberFieldDecrement = <Msg, R = never>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldStepperOptions<Msg, R> = {}
) =>
  numberField
    .decrement({
      element: styled(
        stepperElement(h, numberField, options),
        "number-field-decrement",
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-s-[calc(var(--radius-lg)-1px)] in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
        options.class
      ),
      disabled: options.disabled
    })
    .children(MinusIcon(h))

/** The plus button. Chain `.attr("aria-label", ...)` to replace its name, "Increase". */
export const NumberFieldIncrement = <Msg, R = never>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldStepperOptions<Msg, R> = {}
) =>
  numberField
    .increment({
      element: styled(
        stepperElement(h, numberField, options),
        "number-field-increment",
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-e-[calc(var(--radius-lg)-1px)] in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
        options.class
      ),
      disabled: options.disabled
    })
    .children(PlusIcon(h))

export interface NumberFieldInputOptions<Msg, R = never> extends ClassOption {
  /**
   * The caller's `h.input`: `field.control(h.input)` in a field, or
   * `h.input.attr("id", "quantity")` for a `Label` of your own to point at.
   */
  readonly element?: InputElement<Msg, R> | undefined
}

/**
 * The text input. Name it with `NumberFieldScrubArea`, a label that points at
 * its `id`, a field's label, or `.attr("aria-label", "Quantity")`.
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
      // The value is an attribute too, as the served HTML shows it.
      .attrs({ "aria-roledescription": "Number field", value: numberField.inputValue })
  )

/** The id of the number field's input, which its buttons point at. Known once the view has drawn the input. */
const inputIdOf = <Msg>(h: Html.H<Msg>, numberField: NumberFieldParts): string | undefined => {
  const button = View.toNode(numberField.decrement({ element: h.button }))
  return button._tag === "Element" ? button.attrs["aria-controls"] : undefined
}

export interface NumberFieldScrubAreaOptions<E> extends ClassOption {
  /** The label's text. It names the input. */
  readonly label: string
  /** The drag that changes the value: `"horizontal"` unless set. */
  readonly direction?: "horizontal" | "vertical" | undefined
  /** How many pixels the pointer moves before the value changes, 2 by default. */
  readonly pixelSensitivity?: number | undefined
  /** How far the cursor goes from the area before it comes back in on the other side. */
  readonly teleportDistance?: number | undefined
  /** The caller's element, to draw another tag or stack another part on it: `field.root(h.span)` in a field. `h.span` when left out. */
  readonly element?: E | undefined
}

/**
 * The input's label, dragged across to change the value:
 * `NumberFieldScrubArea(h, numberField, { label: "Quantity" })`. Put it
 * straight into `NumberFieldRoot`, before the group. A two-headed arrow
 * stands in for the pointer during a drag.
 */
export const NumberFieldScrubArea = <Msg, E extends Styleable = ElementOf<Msg, "span">>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: NumberFieldScrubAreaOptions<E>
): ReturnType<E["attr"]> => {
  const cursor = numberField
    .scrubAreaCursor(
      h.span
        .class("drop-shadow-[0_1px_1px_#0008] filter")
        // Clears what a browser gives a popover too.
        .style({ ...popupInBodyStyle, background: "transparent", color: "inherit", overflow: "visible" })
    )
    ?.attr("role", "presentation")
    .children(CursorGrowIcon(h))
  return numberField
    .scrubArea({
      element: styled(
        options.element ?? h.span,
        "number-field-scrub-area",
        "flex cursor-ew-resize",
        options.class
      ) as ElementOf<Msg, "span">,
      direction: options.direction,
      pixelSensitivity: options.pixelSensitivity,
      teleportDistance: options.teleportDistance
    })
    // Drawn late, once the input after it has its id.
    .forward((node) =>
      node.children(
        Label(h, { class: "cursor-ew-resize" }).attr("for", inputIdOf(h, numberField)).children(options.label),
        cursor
      )
    ) as ReturnType<E["attr"]>
}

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
