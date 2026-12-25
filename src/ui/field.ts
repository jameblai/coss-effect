import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Field } from "effect/ui/kit"
import { type Styleable, styled } from "#lib/element"

/** What a kit `Field`'s `view` closure receives. */
export type FieldParts = Component.Headless.Parts<typeof Field>

interface ClassOption {
  readonly class?: string | undefined
}

export interface FieldRootOptions<E> extends ClassOption {
  /** The caller's element, to draw the root as another tag or on another part: `fieldset.root(h.fieldset)`. `h.div` when left out. */
  readonly element?: E | undefined
}

/**
 * The field's root: a column of its label, control, description and error.
 *
 * ```ts
 * Field(h, {
 *   props: { described: true, invalid: model.submitted && model.name === "" },
 *   view: (field) =>
 *     FieldRoot(h, field).children(
 *       FieldLabel(h, field).children("Name"),
 *       Input(h, { element: field.control(h.input), props: { value: model.name }, onUpdate }),
 *       FieldDescription(h, field).children("Visible on your profile"),
 *       FieldError(h, field)?.children("Enter your name")
 *     )
 * })
 * ```
 *
 * The control is any element on the kit's own part: `field.control(h.input)`,
 * bare, or passed to `Input`, `Textarea`, `Switch` or `Checkbox` as
 * `element`. For markup that depends on the field's state, read
 * `field.invalid`, `field.valid`, `field.touched` and the like.
 *
 * The field doesn't validate. Check the value in `update` and pass the outcome
 * as `invalid` to the kit's `props`, or spread `fieldValidationProps` there.
 *
 * A control made of several goes on `field.group`, each of them on
 * `field.member`, and a `FieldLegend` names it: a one-time code, a range
 * slider, or a group of checkboxes or radios, which `FieldItem` shows. A
 * select is named by its own `SelectLabel`, in a root on
 * `field.focusWithin(FieldRoot(h, field))`, with its trigger on `field.member`.
 */
export const FieldRoot = <Msg, E extends Styleable = ReturnType<Html.H<Msg>["div"]["attr"]>>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: FieldRootOptions<E> = {}
): ReturnType<E["attr"]> =>
  field.root(styled(options.element ?? h.div, "field", "flex flex-col items-start gap-2", options.class) as E)

const label =
  "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground data-disabled:opacity-64 sm:text-sm/4"

export interface FieldLabelOptions extends ClassOption {
  /**
   * The `id` of the control it names: the field's own control when left out.
   * `null` for a label around its control, as in a `FieldItem`.
   */
  readonly for?: string | null | undefined
}

/**
 * The label of the control drawn on `field.control`. It dims while the field,
 * or the `FieldItem` around it, is disabled. In a `FieldItem`, wrap it around
 * the item's own checkbox or radio with `for: null`, or point it at the `id`
 * of the one beside it.
 */
export const FieldLabel = <Msg>(h: Html.H<Msg>, field: FieldParts, options: FieldLabelOptions = {}) => {
  const element = field.label(styled(h.label, "field-label", label, options.class))
  return options.for === undefined ? element : element.attr("for", options.for ?? undefined)
}

/**
 * The name of a field whose control is a `field.group`, such as a one-time
 * code or a group of radios. It looks like a `FieldLabel`.
 */
export const FieldLegend = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.legend(styled(h.div, "field-legend", label, options.class))

export interface FieldItemOptions extends ClassOption {
  /** Dims the label of this one option. Pass `disabled` to its control too. */
  readonly disabled?: boolean | undefined
}

/**
 * One option of a checkbox or radio group in the field. Its label goes around
 * its control, with `for: null`, and the control goes on `field.member`:
 *
 * ```ts
 * FieldRoot(h, field).children(
 *   FieldLegend(h, field).children("Plan"),
 *   RadioGroup(h, {
 *     props: { value, items, invalid: field.invalid, disabled: field.disabled },
 *     onEmit,
 *     view: (radioGroup) =>
 *       field.group(RadioGroupRoot(h, radioGroup)).children(
 *         items.map(({ label, value }) =>
 *           FieldItem(h).children(
 *             FieldLabel(h, field, { for: null }).children(
 *               Radio(h, radioGroup, { value, element: field.member(h.button) }),
 *               label
 *             )
 *           )
 *         )
 *       )
 *   })
 * )
 * ```
 */
export const FieldItem = <Msg>(h: Html.H<Msg>, options: FieldItemOptions = {}) =>
  styled(
    h.div,
    "field-item",
    "flex",
    options.disabled === true && "**:data-[slot=field-label]:opacity-64",
    options.class
  )

/** Help text under the control. Needs `described: true` in the field's props, so the control points at it. */
export const FieldDescription = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.description(styled(h.p, "field-description", "text-muted-foreground text-xs", options.class))

/**
 * The error message. `undefined` unless the field is invalid and enabled, so
 * chain with `?.`: `FieldError(h, field)?.children("Enter your email")`.
 */
export const FieldError = <Msg>(h: Html.H<Msg>, field: FieldParts, options: ClassOption = {}) =>
  field.error(styled(h.div, "field-error", "text-destructive-foreground text-xs", options.class))
