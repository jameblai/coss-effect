import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import type { Html } from "effect/ui/html"
import { Input as KitInput, type InputElement, type InputProps } from "effect/ui/kit"

export type InputSize = "sm" | "default" | "lg" | number

export type InputOptions<Msg, R = never> =
  & {
    /** `"sm"`, `"default"` or `"lg"`, or a number for the native `size` attribute. */
    readonly size?: InputSize | undefined
    /** Draws the input without its frame: no border, background or focus ring. */
    readonly unstyled?: boolean | undefined
    /** Classes for the frame around the input. */
    readonly class?: string | undefined
    /** The caller's `h.input`, to stack a part on it: `element: field.control(h.input)`. */
    readonly element?: InputElement<Msg, R> | undefined
  }
  & (
    | {
      /**
       * `value` and `disabled`, which counts here only: one chained on the
       * result is dropped. Leave `props` out for an input that keeps what the
       * user types.
       */
      readonly props: InputProps
      /** The message an edit sends, from the value the user left in the field. */
      readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
    }
    | { readonly props?: undefined; readonly onUpdate?: undefined }
  )

const frame =
  "relative inline-flex w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-autofill:bg-foreground/4 has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]"

const inputClass = (size: InputSize): string =>
  cn(
    "h-8.5 w-full min-w-0 rounded-[inherit] px-[calc(--spacing(3)-1px)] text-foreground leading-8.5 outline-none [transition:background-color_5000000s_ease-in-out_0s] placeholder:text-muted-foreground/72 sm:h-7.5 sm:leading-7.5 autofill:[-webkit-text-fill-color:var(--foreground)]",
    size === "sm" && "h-7.5 px-[calc(--spacing(2.5)-1px)] leading-7.5 sm:h-6.5 sm:leading-6.5",
    size === "lg" && "h-9.5 leading-9.5 sm:h-8.5 sm:leading-8.5",
    // These only match a search input and a file input, whose type the caller chains.
    "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    "file:me-3 file:bg-transparent file:font-medium file:text-foreground file:text-sm [[type=file]]:text-muted-foreground"
  )

/**
 * A text input in a frame. It returns the `<input>`, so chain the native
 * attributes on it:
 * `Input(h, { props: { value }, onUpdate }).attrs({ type: "email", placeholder: "Email" })`.
 * The frame takes `class`. In a field, pass `element: field.control(h.input)`.
 *
 * Without `props` it is a plain input, which keeps what the user types and
 * hands it to its form: `Input(h).attrs({ name: "email", type: "email" })`.
 * That is also how another component's input gets the frame:
 * `Input(h, { element: combobox.input(h.input) })`.
 */
export const Input = <Msg, R = never>(
  h: Html.H<Msg>,
  options: InputOptions<Msg, R> = {}
): InputElement<Msg, R> => {
  const size = options.size ?? "default"
  const element: InputElement<Msg, R> = options.element ?? h.input
  const input = options.props === undefined
    ? element
    : KitInput<Msg, R>(h, { element, props: options.props, onUpdate: options.onUpdate })
  return styled(input, "input", inputClass(size))
    .attr("size", typeof size === "number" ? String(size) : undefined)
    .forward((node) =>
      styled(h.span, "input-control", options.unstyled !== true && frame, options.class)
        .attr("data-size", String(size))
        .children(node)
    )
}
