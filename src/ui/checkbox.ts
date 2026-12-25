import { type ClassOption, type ElementOf, type ElementOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"
import { Checkbox as KitCheckbox, type CheckboxProps } from "effect/ui/kit"

/**
 * A checkbox: a box with a tick, or a dash while `indeterminate`. Pass the
 * value as `props.checked`, store what `onToggle` reports, and name it with a
 * label around it:
 * `Label(h).children(Checkbox(h, { props: { checked }, onToggle }), "Accept terms")`.
 *
 * In a field, pass `element: field.control(h.button)` and
 * `disabled: field.disabled` in `props`. In a `CheckboxGroup`, each takes a
 * `key` and a `props.value`.
 */
export const Checkbox = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, "button">> & {
    /** Tells two checkboxes of one view apart. */
    readonly key?: string | undefined
    readonly props?: CheckboxProps | undefined
    /** The message a click sends, from the value the user asked for. */
    readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
  } = {}
) =>
  KitCheckbox(h, {
    key: options.key,
    props: options.props ?? {},
    onEmit: {
      Toggled: (event) => options.onToggle?.(event)
    },
    view: (checkbox) =>
      checkbox
        .root(
          styled(
            options.element ?? h.button,
            "checkbox",
            // A `<button>` has a cursor of its own and stands on a line of text by its content box. An invalid field
            // marks a disabled one invalid too, which should look plain.
            "cursor-[inherit] align-[1px] data-disabled:data-invalid:border-input",
            "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-[.25rem] border border-input bg-background not-dark:bg-clip-padding shadow-xs/5 outline-none ring-ring transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[3px] not-data-disabled:not-data-checked:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:not-data-checked:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:not-data-disabled:not-data-checked:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [[data-disabled],[data-checked],[aria-invalid]]:shadow-none",
            options.class
          )
        )
        .children(
          checkbox
            .indicator(
              styled(
                h.span,
                "checkbox-indicator",
                "absolute -inset-px flex items-center justify-center rounded-[.25rem] text-primary-foreground data-unchecked:hidden data-checked:bg-primary data-indeterminate:text-foreground"
              )
            )
            .children(
              h.svg
                .attrs({
                  "aria-hidden": "true",
                  fill: "none",
                  height: "24",
                  stroke: "currentColor",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "stroke-width": "3",
                  viewBox: "0 0 24 24",
                  width: "24",
                  xmlns: "http://www.w3.org/2000/svg"
                })
                .class("size-3.5 sm:size-3")
                .children(
                  h.path.attr("d", checkbox.indeterminate ? "M5.252 12h13.496" : "M5.252 12.7 10.2 18.63 18.748 5.37")
                )
            )
        )
  })
