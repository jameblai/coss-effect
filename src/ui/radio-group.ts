import { type ClassOption, type ElementOf, type ElementOption, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { RadioGroup } from "effect/ui/kit"

/** What a `RadioGroup`'s `view` closure receives. */
export type RadioGroupParts = Component.Headless.Parts<typeof RadioGroup>

/**
 * The column of a group's radios. Give it a name:
 * `RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(...)`.
 *
 * In a field, `field.group(RadioGroupRoot(h, radioGroup))` takes its name from
 * the `FieldLegend`, and the group's `props` take `invalid: field.invalid` and
 * `disabled: field.disabled`: see `FieldItem`.
 */
export const RadioGroupRoot = <Msg>(h: Html.H<Msg>, radioGroup: RadioGroupParts, options: ClassOption = {}) =>
  radioGroup.root(styled(h.div, "radio-group", "flex flex-col gap-3", options.class))

/**
 * One radio, for the `value` of an entry in the group's `items`. Name it with
 * a label around it:
 * `Label(h).children(Radio(h, radioGroup, { value: "next" }), "Next.js")`.
 */
export const Radio = <Msg>(
  h: Html.H<Msg>,
  radioGroup: RadioGroupParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "button">> & { readonly value: string }
) =>
  radioGroup
    .radio({
      element: styled(
        options.element ?? h.button,
        "radio",
        // A `<button>` has a cursor of its own and stands on a line of text by its content box.
        "cursor-[inherit] align-[1px]",
        "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-full border border-input bg-background not-dark:bg-clip-padding shadow-xs/5 outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-full not-data-disabled:not-data-checked:not-in-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background not-data-disabled:in-aria-invalid:border-destructive/36 focus-visible:in-aria-invalid:border-destructive/64 focus-visible:in-aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:not-data-checked:bg-input/32 dark:in-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-data-checked:not-in-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] in-aria-invalid:shadow-none [[data-disabled],[data-checked]]:shadow-none",
        options.class
      ),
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

export { Radio as RadioGroupItem }
