import type { Html } from "effect/ui/html"
import { Input as KitInput, type InputElement } from "effect/ui/kit"
import { cn } from "#lib/cn"

export type InputSize = "sm" | "default" | "lg" | number

/**
 * The value and disabled state of an `Input`. Left without a `value`, the
 * input keeps what the user types. `disabled` does the same as the `disabled`
 * attribute on the input: either one disables it.
 */
export interface InputControlProps {
  readonly value?: string | undefined
  readonly disabled?: boolean | undefined
}

export interface InputOptions<Msg, R = never> {
  /** `"sm"`, `"default"` or `"lg"`, or a number for the native `size` attribute. */
  readonly size?: InputSize | undefined
  /** Draws the input without its frame: no border, background or focus ring. */
  readonly unstyled?: boolean | undefined
  /** Kept for the same call shape: the input is always a native `<input>`. */
  readonly nativeInput?: boolean | undefined
  /** Classes for the frame around the input. */
  readonly class?: string | undefined
  /** The caller's `h.input`, to stack a part on it: `element: field.control(h.input)`. */
  readonly element?: InputElement<Msg, R> | undefined
  readonly props?: InputControlProps | undefined
  /** The message an edit sends, from the value the user left in the field. */
  readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
}

const frame =
  "relative inline-flex w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-autofill:bg-foreground/4 has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]"

const inputClass = (size: InputSize, type: string | undefined): string =>
  cn(
    "h-8.5 w-full min-w-0 rounded-[inherit] px-[calc(--spacing(3)-1px)] text-foreground leading-8.5 outline-none [transition:background-color_5000000s_ease-in-out_0s] placeholder:text-muted-foreground/72 sm:h-7.5 sm:leading-7.5 autofill:[-webkit-text-fill-color:var(--foreground)]",
    size === "sm" && "h-7.5 px-[calc(--spacing(2.5)-1px)] leading-7.5 sm:h-6.5 sm:leading-6.5",
    size === "lg" && "h-9.5 leading-9.5 sm:h-8.5 sm:leading-8.5",
    type === "search" &&
      "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    type === "file" &&
      "text-muted-foreground file:me-3 file:bg-transparent file:font-medium file:text-foreground file:text-sm"
  )

/**
 * A text input in a frame. Chain the native attributes on the result, which
 * is the `<input>`: `Input(h, { props: { value }, onUpdate }).attrs({ type: "email", placeholder: "Email" })`.
 * The frame takes `class`. In a field, pass `element: field.control(h.input)`.
 */
export const Input = <Msg, R = never>(
  h: Html.H<Msg>,
  options: InputOptions<Msg, R> = {}
): InputElement<Msg, R> => {
  const size = options.size ?? "default"
  const element: InputElement<Msg, R> = options.element ?? h.input
  const value = options.props?.value
  const onUpdate = options.onUpdate
  const controlled = element.forward((node) => {
    // Read from the finished input, so a `disabled` attribute the caller chained counts.
    const disabled = options.props?.disabled === true || node.elementAttrs["disabled"] !== undefined
    if (value !== undefined) return KitInput<Msg, R>(h, { element: node, props: { value, disabled }, onUpdate })
    if (onUpdate !== undefined && node.handlers.input !== undefined) {
      throw new Error(
        "Input: the element already handles input, which onUpdate would replace. Send the message from onUpdate"
      )
    }
    const input = node
      .attrs({ "aria-disabled": undefined, "data-disabled": disabled ? "" : undefined })
      .disabled(disabled)
    return !disabled && onUpdate !== undefined ? input.on("input", ({ value }) => onUpdate({ value })) : input
  })
  const frameClass = cn(options.unstyled !== true && frame, options.class)
  // The frame goes around the finished input, so the classes can follow a `type` chained after the call.
  return controlled.forward((node) =>
    h.span
      .attrs({
        class: frameClass === "" ? undefined : frameClass,
        "data-size": String(size),
        "data-slot": "input-control"
      })
      .children(
        node
          .attr("class", cn(inputClass(size, node.elementAttrs["type"]), node.elementAttrs["class"]))
          .attrs({
            "data-slot": node.elementAttrs["data-slot"] ?? "input",
            size: typeof size === "number" ? String(size) : undefined,
            // The attribute too, as the served HTML shows it. Without a `value`, the caller's attribute stays.
            value: value ?? node.elementAttrs["value"]
          })
      )
  )
}
