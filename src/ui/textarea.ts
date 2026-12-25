import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import type { Html } from "effect/ui/html"

export type TextareaSize = "sm" | "default" | "lg" | number

/** A `<textarea>` builder: what `Textarea` accepts as `element`, from the caller's `h.textarea`, and what it returns. */
export type TextareaElement<Msg, R = never> = Html.VoidElement<
  Msg,
  R,
  Html.EventsOf<"textarea">,
  HTMLTextAreaElement,
  "textarea"
>

/** The value and disabled state of a `Textarea`, whose value lives in the caller's Model. */
export interface TextareaProps {
  readonly value: string
  readonly disabled?: boolean | undefined
}

export type TextareaOptions<Msg, R = never> =
  & {
    /** `"sm"`, `"default"` or `"lg"`. A number only sets `data-size`. */
    readonly size?: TextareaSize | undefined
    /** Draws the textarea without its frame: no border, background or focus ring. */
    readonly unstyled?: boolean | undefined
    /** Classes for the frame around the textarea. */
    readonly class?: string | undefined
    /** The caller's `h.textarea`, to stack a part on it: `element: field.control(h.textarea)`. */
    readonly element?: TextareaElement<Msg, R> | undefined
  }
  & (
    | {
      /** `value` and `disabled`. Leave `props` out for a textarea that keeps what the user types. */
      readonly props: TextareaProps
      /**
       * The message an edit sends, from the value the user left in the field.
       * An `input` handler of your own chained beside it takes its place.
       */
      readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
    }
    | { readonly props?: undefined; readonly onUpdate?: undefined }
  )

const frame =
  "relative inline-grid w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] not-has-disabled:has-not-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] sm:text-sm dark:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:has-not-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]"

const textareaClass = (size: TextareaSize): string =>
  cn(
    "field-sizing-content min-h-17.5 w-full rounded-[inherit] px-[calc(--spacing(3)-1px)] py-[calc(--spacing(1.5)-1px)] text-foreground outline-none placeholder:text-muted-foreground/72 max-sm:min-h-20.5",
    size === "sm" && "min-h-16.5 px-[calc(--spacing(2.5)-1px)] py-[calc(--spacing(1)-1px)] max-sm:min-h-19.5",
    size === "lg" && "min-h-18.5 py-[calc(--spacing(2)-1px)] max-sm:min-h-21.5"
  )

/**
 * A multi-line text input in a frame that grows with its content. It returns
 * the `<textarea>`, so chain the native attributes on it:
 * `Textarea(h, { props: { value }, onUpdate }).attr("placeholder", "Message")`.
 * The frame takes `class`. In a field, pass `element: field.control(h.textarea)`.
 *
 * Without `props` it is a plain textarea, which keeps what the user types and
 * hands it to its form.
 */
export const Textarea = <Msg, R = never>(
  h: Html.H<Msg>,
  options: TextareaOptions<Msg, R> = {}
): TextareaElement<Msg, R> => {
  const size = options.size ?? "default"
  const { onUpdate, props } = options
  const element: TextareaElement<Msg, R> = options.element ?? h.textarea
  const valued = props === undefined ? element : element.value(props.value).disabled(props.disabled === true)
  const textarea = onUpdate === undefined ? valued : valued.on("input", ({ value }) => onUpdate({ value }))
  return styled(textarea, "textarea", textareaClass(size)).forward((node) =>
    styled(h.span, "textarea-control", options.unstyled !== true && frame, options.class)
      .attr("data-size", String(size))
      .children(node)
  )
}
