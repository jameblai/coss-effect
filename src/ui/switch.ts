import type { Html } from "effect/ui/html"
import { Switch as KitSwitch, type SwitchButton, type SwitchProps, type SwitchSpan } from "effect/ui/kit"
import { styled } from "#lib/element"
import { enabledFieldInvalid, inlineBox } from "#lib/inline-box"

const root =
  "inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center rounded-full p-px outline-none transition-[background-color,box-shadow] duration-200 [--thumb-size:--spacing(5)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-checked:bg-primary data-unchecked:bg-input data-disabled:opacity-64 sm:[--thumb-size:--spacing(4)]"

const thumb =
  "pointer-events-none block aspect-square h-full origin-left in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:not-data-disabled:scale-x-110 in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.1)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] data-checked:origin-[var(--thumb-size)_50%] data-checked:translate-x-[calc(var(--thumb-size)-4px)] rtl:origin-right rtl:data-checked:origin-left rtl:data-checked:-translate-x-[calc(var(--thumb-size)-4px)]"

export interface SwitchOptions<Msg, R = never> {
  /** `checked` (off when left out), `disabled`, `readOnly`, `required` and the form field. */
  readonly props?: (Omit<SwitchProps, "checked"> & { readonly checked?: boolean | undefined }) | undefined
  /** The message a click sends, from the value the user asked for. */
  readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
  /**
   * A cursor class takes the place of the cursor of the label around it, also
   * while its variant doesn't match: write `cursor-[inherit] sm:cursor-help`.
   */
  readonly class?: string | undefined
  /** The caller's `h.button`, to draw the switch on a field's control. `h.button` when left out. */
  readonly element?: SwitchButton<Msg, R> | undefined
}

/**
 * A switch: a pill track with a round thumb that slides across when on.
 * Pass the value as `props.checked` and store what `onToggle` reports. It
 * returns the root button, so chain an `id` or `aria-label` on it, or put it
 * in a label: `h.label.children(Switch(h, { props: { checked }, onToggle }), "Notifications")`.
 */
export const Switch = <Msg, R = never>(h: Html.H<Msg>, options: SwitchOptions<Msg, R> = {}): SwitchButton<Msg, R> =>
  KitSwitch(h, {
    props: { ...options.props, checked: options.props?.checked === true },
    onToggle: options.onToggle,
    view: (parts) =>
      parts
        .root(
          styled(
            (options.element ?? (h.button as SwitchButton<Msg, R>)).forward((node) => enabledFieldInvalid(inlineBox(node, { baseline: false }))),
            "switch",
            root,
            options.class
          )
        )
        .children(parts.thumb(styled<SwitchSpan<Msg>>(h.span, "switch-thumb", thumb)))
  })
