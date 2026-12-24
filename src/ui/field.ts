import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Field } from "effect/ui/kit"
import { type Styleable, styled } from "#lib/element"

/** What a kit `Field`'s `view` closure receives. */
export type FieldParts = Component.Headless.Parts<typeof Field>

/** The plain builder of one of `h`'s tags. */
type ElementOf<Msg, Tag extends "div" | "label" | "p"> = ReturnType<Html.H<Msg>[Tag]["attr"]>

export interface FieldPartOptions<E> {
  readonly class?: string | undefined
  /** The caller's element, to draw the part as another tag or stack it on another part. */
  readonly element?: E | undefined
}

/**
 * The field's root: a column of its label, control, description and error.
 * `FieldRoot(h, field).children(FieldLabel(h, field).children("Name"), Input(h, { element: field.control(h.input) }))`.
 *
 * For a group of checkboxes or radios under one legend, draw it on a kit
 * `Fieldset`'s root: `FieldRoot(h, field, { element: fieldset.root(h.fieldset) })`,
 * with a `FieldsetLegend` in it. Draw the group's own root on
 * `field.focusWithin`, so the field knows when it has focus and when it was
 * left: `field.focusWithin(CheckboxGroupRoot(h, checkboxGroup))`,
 * `field.focusWithin(RadioGroupRoot(h, radioGroup))`.
 *
 * For a `Select`, which gives its trigger an `id` of its own, pass the same
 * `id` to the field and to the select, so the label names the trigger. Put
 * the trigger on `field.member` and the field's root on `field.focusWithin`,
 * as the focus moves into the popup. Call the select around the root, which
 * then holds the trigger and the popup:
 *
 * ```ts
 * Field(h, {
 *   props: { id: "framework" },
 *   view: (field) =>
 *     Select(h, {
 *       props: { ...selectDefaults, id: "framework", open: model.open, value: model.framework, items },
 *       onEmit,
 *       view: (select) =>
 *         field.focusWithin(FieldRoot(h, field)).children(
 *           FieldLabel(h, field).children("Framework"),
 *           SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
 *           SelectPopup(h, select)?.children(
 *             items.map(({ value, label }) => SelectItem(h, select, { value }).children(label))
 *           )
 *         )
 *     })
 * })
 * ```
 *
 * A `Combobox` is called around the root the same way. Its text input is the
 * field's control, so it needs no shared `id` and no `field.focusWithin`: the
 * label names the input, and a press on the label focuses it.
 *
 * ```ts
 * Field(h, {
 *   view: (field) =>
 *     Combobox(h, {
 *       props: { ...comboboxDefaults, open, value, inputValue, items, disabled: field.disabled },
 *       onEmit,
 *       view: (combobox) =>
 *         FieldRoot(h, field).children(
 *           FieldLabel(h, field).children("Fruit"),
 *           ComboboxInput(h, combobox, { element: field.control(h.input) }),
 *           ComboboxPopup(h, combobox)?.children(
 *             ComboboxList(h, combobox, {
 *               children: combobox.items.map(({ value, label }) => ComboboxItem(h, combobox, { value }).children(label))
 *             })
 *           )
 *         )
 *     })
 * })
 * ```
 *
 * With chips, the control is `ComboboxChipsInput(h, combobox, { element: field.control(h.input) })`.
 * With `inputInPopup`, the button is the control, wired as a select's trigger
 * is: the same `id` for the field and the combobox, the root on
 * `field.focusWithin`, and `ComboboxTrigger(h, combobox, { element: field.member(h.button) })`.
 *
 * The field doesn't validate. Check the value in `update` and pass the outcome
 * as `invalid` to the kit's `props`, or spread `fieldValidationProps` there.
 * A form field's `name` goes on the control. The field counts as touched once
 * its control has lost focus.
 */
export const FieldRoot = <Msg, E extends Styleable = ElementOf<Msg, "div">>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: FieldPartOptions<E> = {}
): ReturnType<E["attr"]> =>
  field.root(
    styled(options.element ?? h.div, "field", "flex flex-col items-start gap-2", options.class) as E
  )

export interface FieldLabelOptions<Msg> extends FieldPartOptions<ElementOf<Msg, "label">> {
  /**
   * The `id` of the control it names: the field's own control when left out.
   * `null` for a label around its control, as in a `FieldItem`.
   */
  readonly for?: string | null | undefined
  /** Dims the label of a disabled `FieldItem`. A disabled field dims its labels itself. */
  readonly disabled?: boolean | undefined
}

/**
 * The label of the field's control. It dims while the field is disabled.
 * In a `FieldItem`, wrap it around the item's own checkbox or radio with
 * `for: null`.
 *
 * It points at the control drawn on `field.control`. A `Select` gives its
 * trigger an `id` itself: pass the same one to both, `Field(h, { props: { id: "framework" }, ... })`
 * and `Select(h, { props: { id: "framework", ... }, ... })`, and draw the
 * trigger with `SelectTrigger(h, select, { element: field.member(h.button) })`.
 * `FieldRoot` shows it whole, and a `Combobox` too.
 */
export const FieldLabel = <Msg>(h: Html.H<Msg>, field: FieldParts, options: FieldLabelOptions<Msg> = {}) => {
  const label = field.label(
    styled(
      options.element ?? h.label,
      "field-label",
      "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground data-disabled:opacity-64 sm:text-sm/4",
      options.class
    )
  )
  const pointed = options.for === undefined ? label : label.attr("for", options.for ?? undefined)
  return options.disabled === true ? pointed.attr("data-disabled", "") : pointed
}

export interface FieldItemOptions<E> extends FieldPartOptions<E> {
  /** Marks this one option as disabled. Pass `disabled` to its `FieldLabel` and its control too. */
  readonly disabled?: boolean | undefined
}

/**
 * One option of a checkbox or radio group in the field, with the field's
 * state attributes. Its label goes around its control, with `for: null`, and
 * the control goes on `field.member`. The group's root around the items goes
 * on `field.focusWithin`: `field.member` doesn't follow the focus, so without
 * it the field is never focused or touched.
 *
 * ```ts
 * field.focusWithin(RadioGroupRoot(h, radioGroup)).children(
 *   FieldItem(h, field).children(
 *     FieldLabel(h, field, { for: null }).children(
 *       Radio(h, radioGroup, { value: "pro", element: field.member(h.button) }),
 *       " Pro"
 *     )
 *   )
 * )
 * ```
 */
export const FieldItem = <Msg, E extends Styleable = ElementOf<Msg, "div">>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: FieldItemOptions<E> = {}
): ReturnType<E["attr"]> => {
  const item = field.root(styled(options.element ?? h.div, "field-item", "flex", options.class) as ElementOf<Msg, "div">)
  return (options.disabled === true ? item.attr("data-disabled", "") : item) as ReturnType<E["attr"]>
}

/** Help text under the control. Needs `described: true` in the field's props, so the control points at it. */
export const FieldDescription = <Msg, E extends Styleable = ElementOf<Msg, "p">>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: FieldPartOptions<E> = {}
): ReturnType<E["attr"]> =>
  field.description(
    styled(options.element ?? h.p, "field-description", "text-muted-foreground text-xs", options.class) as E
  )

/**
 * The error message. `undefined` unless the field is invalid and enabled, so
 * chain with `?.`: `FieldError(h, field)?.children("Enter your email")`.
 * The text is always yours. To show one message for each problem, choose the
 * children from the outcome of your own check.
 *
 * The control points at it, so it is read with the control. Chain
 * `?.attr("role", "alert")` to have it announced as soon as it shows.
 */
export const FieldError = <Msg, E extends Styleable = ElementOf<Msg, "div">>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: FieldPartOptions<E> = {}
): ReturnType<E["attr"]> | undefined => {
  const element = options.element ?? h.div
  return field.error(
    styled(element, "field-error", "text-destructive-foreground text-xs", options.class) as ElementOf<Msg, "div">
  )?.attrs({ role: element.elementAttrs["role"] as "alert" | undefined }) as ReturnType<E["attr"]> | undefined
}

/** The field's control as an unstyled `<input>`. For a styled one, pass `field.control(h.input)` to `Input` as `element`. */
export const FieldControl = <Msg>(h: Html.H<Msg>, field: FieldParts) => field.control(h.input)

/** What the field knows about its control's value. */
export interface FieldValidityState {
  /** `null` until the field is validated: its `invalid` prop is left out. */
  readonly valid: boolean | null
  readonly touched: boolean
  readonly dirty: boolean
  readonly filled: boolean
  readonly focused: boolean
  readonly disabled: boolean
}

/**
 * Draws what depends on the field's validity, with no element of its own:
 * `FieldValidity(field, (validity) => validity.valid === true && CheckIcon(h))`.
 * The field doesn't validate, so it knows the outcome and not the problem:
 * read the value and the messages from your own `Validation.Field`.
 */
export const FieldValidity = <A>(field: FieldParts, children: (validity: FieldValidityState) => A): A =>
  children({
    valid: field.invalid ? false : field.valid ? true : null,
    touched: field.touched,
    dirty: field.dirty,
    filled: field.filled,
    focused: field.focused,
    disabled: field.disabled
  })
