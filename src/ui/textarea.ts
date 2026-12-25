import { styled } from "#lib/element"
import type { InputOptions } from "#ui/input"
import type { Html } from "effect/ui/html"

type TextareaElement<Msg, R> = Html.VoidElement<
  Msg,
  R,
  Html.EventsOf<"textarea">,
  HTMLTextAreaElement,
  "textarea"
>

export type TextareaOptions<Msg, R = never> = InputOptions<Msg, R, TextareaElement<Msg, R>>

/**
 * A text input of several lines that grows with its content, in a frame, which
 * takes the `class`. It returns the `<textarea>`, so chain the native
 * attributes on it:
 * `Textarea(h, { props: { value }, onUpdate }).attr("placeholder", "Message")`.
 *
 * Without `props` it keeps what the user types. In a field, pass
 * `element: field.control(h.textarea)`.
 */
export const Textarea = <Msg, R = never>(h: Html.H<Msg>, options: TextareaOptions<Msg, R> = {}) => {
  const size = options.size ?? "default"
  const { onUpdate, props } = options
  const element: TextareaElement<Msg, R> = options.element ?? h.textarea
  const valued = props === undefined ? element : element.value(props.value).disabled(props.disabled === true)
  return styled(
    onUpdate === undefined ? valued : valued.on("input", ({ value }) => onUpdate({ value })),
    "textarea",
    "field-sizing-content min-h-17.5 w-full rounded-[inherit] px-[calc(--spacing(3)-1px)] py-[calc(--spacing(1.5)-1px)] text-foreground outline-none placeholder:text-muted-foreground/72 max-sm:min-h-20.5",
    size === "sm" && "min-h-16.5 px-[calc(--spacing(2.5)-1px)] py-[calc(--spacing(1)-1px)] max-sm:min-h-19.5",
    size === "lg" && "min-h-18.5 py-[calc(--spacing(2)-1px)] max-sm:min-h-21.5"
  ).forward((textarea) =>
    styled(
      h.span,
      "textarea-control",
      options.unstyled !== true &&
        "relative inline-grid w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] not-has-disabled:has-not-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] sm:text-sm dark:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:has-not-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
      options.class
    )
      .attr("data-size", String(size))
      .children(textarea)
  )
}
