import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Field } from "effect/ui/kit"

/** What a `Field`'s `view` closure receives. */
export type FieldParts = Component.Headless.Parts<typeof Field>

const label =
  "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground data-disabled:opacity-64 sm:text-sm/4"

/**
 * The column of a field's label, control, description and error. The control
 * is any element on the kit's part, bare or as another component's `element`:
 *
 * ```ts
 * FieldRoot(h, field).children(
 *   FieldLabel(h, field).children("Name"),
 *   Input(h, { element: field.control(h.input), props: { value }, onUpdate }),
 *   FieldError(h, field)?.children("Enter your name")
 * )
 * ```
 *
 * A control made of several, such as a one-time code or a group of radios,
 * goes on `field.group`, each of them on `field.member`, and a `FieldLegend`
 * names it. A select goes in `field.focusWithin(FieldRoot(h, field))`, its
 * trigger on `field.member`, and its own `SelectLabel` names it.
 */
export const FieldRoot = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  field.root(styled(elementOr(options.element, h.div), "field", "flex flex-col items-start gap-2", options.class))

/** The label of the control on `field.control`. */
export const FieldLabel = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.label(styled(h.label, "field-label", label, options.class))

/** The name of a field drawn with `field.group`, in the look of a `FieldLabel`. */
export const FieldLegend = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.legend(styled(h.div, "field-legend", label, options.class))

/**
 * One option of a group of checkboxes or radios. Put its label around its
 * control and clear the label's `for`, which points at `field.control`:
 *
 * ```ts
 * field.group(RadioGroupRoot(h, radioGroup)).children(
 *   FieldItem(h).children(
 *     FieldLabel(h, field).attr("for", undefined).children(
 *       Radio(h, radioGroup, { value: "pro", element: field.member(h.button) }),
 *       "Pro"
 *     )
 *   )
 * )
 * ```
 */
export const FieldItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    /** Dims the label. Disable the control itself too. */
    readonly disabled?: boolean | undefined
  } = {}
) =>
  styled(
    h.div,
    "field-item",
    "flex",
    options.disabled === true && "**:data-[slot=field-label]:opacity-64",
    options.class
  )

/** Help text under the control. Needs `described: true` in the field's `props`. */
export const FieldDescription = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.description(styled(h.p, "field-description", "text-muted-foreground text-xs", options.class))

/** `undefined` unless the field is invalid and enabled: `FieldError(h, field)?.children("Enter your email")`. */
export const FieldError = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.error(styled(h.div, "field-error", "text-destructive-foreground text-xs", options.class))
