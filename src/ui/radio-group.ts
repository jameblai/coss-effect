import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { RadioGroup } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `RadioGroup`'s `view` closure receives. */
export type RadioGroupParts = Component.Headless.Parts<typeof RadioGroup>

const radio =
  "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-full border border-input bg-background not-dark:bg-clip-padding shadow-xs/5 outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-full not-data-disabled:not-data-checked:not-in-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background not-data-disabled:in-aria-invalid:border-destructive/36 focus-visible:in-aria-invalid:border-destructive/64 focus-visible:in-aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:not-data-checked:bg-input/32 dark:in-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-data-checked:not-in-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] in-aria-invalid:shadow-none [[data-disabled],[data-checked]]:shadow-none"

/** What the `<button>` needs: the cursor of the label around it, and its bottom border on the baseline of a line of text. */
const button = "cursor-[inherit] align-[1px]"

export interface RadioGroupRootOptions {
  readonly class?: string | undefined
}

/**
 * The `<div>` around the radios of a kit `RadioGroup`, stacked. Draw it in
 * the group's `view` and name it:
 * `RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(...)`.
 *
 * The kit's `invalid` prop marks the group, and every enabled radio in it
 * looks invalid.
 *
 * In a field, put it on `field.group`, which a `FieldLegend` names, draw each
 * radio on `field.member`, and pass `invalid: field.invalid` and
 * `disabled: field.disabled` in the group's props:
 * `field.group(RadioGroupRoot(h, radioGroup)).children(...)`. `FieldItem`
 * shows the whole of it.
 */
export const RadioGroupRoot = <Msg>(h: Html.H<Msg>, radioGroup: RadioGroupParts, options: RadioGroupRootOptions = {}) =>
  radioGroup.root(styled(h.div, "radio-group", "flex flex-col gap-3", options.class))

export interface RadioOptions<Msg> {
  readonly class?: string | undefined
  /** The `value` of one of the group's `items`. */
  readonly value: string
  /**
   * The caller's `h.button`, to give the radio an `id` a label points at or
   * draw it on a field's member:
   * `Radio(h, radioGroup, { value: "pro", element: h.button.attr("id", "plan-pro") })`.
   */
  readonly element?: Html.Element<Msg, never, Html.EventsOf<"button">, HTMLButtonElement, "button"> | undefined
}

/**
 * One radio of a kit `RadioGroup`: a round box with a dot while it is picked.
 * Name it with a label around it:
 * `h.label.children(Radio(h, radioGroup, { value: "next" }), "Next.js")`.
 */
export const Radio = <Msg>(h: Html.H<Msg>, radioGroup: RadioGroupParts, options: RadioOptions<Msg>) =>
  radioGroup
    .radio({
      element: styled(options.element ?? h.button, "radio", button, radio, options.class),
      value: options.value
    })
    .children(
      radioGroup.indicator({
        element: styled(
          h.span,
          "radio-indicator",
          "absolute -inset-px flex size-4.5 items-center justify-center rounded-full before:size-2 before:rounded-full before:bg-primary-foreground data-unchecked:hidden data-checked:bg-primary sm:size-4 sm:before:size-1.5"
        ),
        value: options.value
      })
    )

export {
  /** `Radio` under a second name: `RadioGroupItem(h, radioGroup, { value: "next" })`. */
  Radio as RadioGroupItem
}
