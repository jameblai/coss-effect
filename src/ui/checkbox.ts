import { styled } from "#lib/element"
import type { Html } from "effect/ui/html"
import { Checkbox as KitCheckbox, type CheckboxProps } from "effect/ui/kit"

const root =
  "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-[.25rem] border border-input bg-background not-dark:bg-clip-padding shadow-xs/5 outline-none ring-ring transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[3px] not-data-disabled:not-data-checked:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:not-data-checked:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:not-data-disabled:not-data-checked:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [[data-disabled],[data-checked],[aria-invalid]]:shadow-none"

/**
 * What the `<button>` needs: the cursor of the label around it, its bottom
 * border on the baseline of a line of text, and no invalid look on a disabled
 * box in an invalid field.
 */
const button = "cursor-[inherit] align-[1px] data-disabled:data-invalid:border-input"

const indicator =
  "absolute -inset-px flex items-center justify-center rounded-[.25rem] text-primary-foreground data-unchecked:hidden data-checked:bg-primary data-indeterminate:text-foreground"

const mark = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg
    .attrs({
      "aria-hidden": "true",
      class: "size-3.5 sm:size-3",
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
    .children(h.path.attr("d", d))

export interface CheckboxOptions<Msg> {
  /** Tells two checkboxes drawn by one view apart. */
  readonly key?: string | undefined
  /**
   * `checked`, `indeterminate`, `disabled`, `required`, `readOnly`, the form
   * field, the `id` a label points at, and inside a `CheckboxGroup`, `value`
   * or `parent`.
   */
  readonly props?: CheckboxProps | undefined
  /** The message a click sends, from the value the user asked for. */
  readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
  readonly class?: string | undefined
  /**
   * The caller's `h.button`, to give the box an `aria-label` or
   * `aria-invalid`, or to draw it on a field's control:
   * `Checkbox(h, { element: h.button.attr("aria-label", "Select row") })`,
   * `Checkbox(h, { element: field.control(h.button), props: { checked, disabled: field.disabled } })`.
   */
  readonly element?: Html.Element<Msg, never, Html.EventsOf<"button">, HTMLButtonElement, "button"> | undefined
}

/**
 * A checkbox: a box with a tick, or a dash while `indeterminate`. Pass the
 * value as `props.checked` and store what `onToggle` reports, and name it
 * with a label around it:
 * `h.label.children(Checkbox(h, { props: { checked }, onToggle }), "Accept terms")`.
 * Inside a `CheckboxGroup`, give each a `key` and a `props.value`.
 */
export const Checkbox = <Msg>(h: Html.H<Msg>, options: CheckboxOptions<Msg> = {}) =>
  KitCheckbox(h, {
    key: options.key,
    props: options.props ?? {},
    onEmit: {
      Toggled: (event: { readonly checked: boolean }) => options.onToggle?.(event)
    },
    view: (checkbox) =>
      checkbox
        .root(styled(options.element ?? h.button, "checkbox", button, root, options.class))
        .children(
          checkbox
            .indicator(styled(h.span, "checkbox-indicator", indicator))
            .children(mark(h, checkbox.indeterminate ? "M5.252 12h13.496" : "M5.252 12.7 10.2 18.63 18.748 5.37"))
        )
  })
