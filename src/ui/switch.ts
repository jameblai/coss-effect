import { type ClassOption, type ElementOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"
import { Switch as KitSwitch, type SwitchButton, type SwitchProps } from "effect/ui/kit"

/**
 * A switch: a track with a thumb that slides across when on. Pass the value as
 * `props.checked`, store what `onToggle` reports, and name it with a label
 * around it:
 * `Label(h).children(Switch(h, { props: { checked }, onToggle }), "Notifications")`.
 *
 * In a field, pass `element: field.control(h.button)` and
 * `disabled: field.disabled` in `props`.
 */
export const Switch = <Msg, R = never>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<SwitchButton<Msg, R>> & {
    readonly props: SwitchProps
    /** The message a click sends, from the value the user asked for. */
    readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
  }
) =>
  KitSwitch(h, {
    props: options.props,
    onToggle: options.onToggle,
    view: (parts) =>
      parts
        .root(
          styled(
            options.element ?? h.button,
            "switch",
            // A `<button>` has a cursor of its own.
            "cursor-[inherit]",
            "inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center rounded-full p-px outline-none transition-[background-color,box-shadow] duration-200 [--thumb-size:--spacing(5)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-checked:bg-primary data-unchecked:bg-input data-disabled:opacity-64 sm:[--thumb-size:--spacing(4)]",
            options.class
          )
        )
        .children(
          parts.thumb(
            styled(
              h.span,
              "switch-thumb",
              "pointer-events-none block aspect-square h-full origin-left in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:not-data-disabled:scale-x-110 in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.1)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] data-checked:origin-[var(--thumb-size)_50%] data-checked:translate-x-[calc(var(--thumb-size)-4px)] rtl:origin-right rtl:data-checked:origin-left rtl:data-checked:-translate-x-[calc(var(--thumb-size)-4px)]"
            )
          )
        )
  })
