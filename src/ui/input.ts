import { type ClassOption, type ElementOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"
import { Input as KitInput, type InputElement, type InputProps } from "effect/ui/kit"

export type InputSize = "sm" | "default" | "lg" | number

/** What an `Input` takes, and a `Textarea` with an `element` of its own tag. */
export type InputOptions<Msg, R = never, E = InputElement<Msg, R>> =
  & ClassOption
  & ElementOption<E>
  & {
    /** A number is the native `size` attribute of an input. */
    readonly size?: InputSize | undefined
    /** Leaves out the frame: no border, background or focus ring. */
    readonly unstyled?: boolean | undefined
  }
  & (
    | {
      /** The `value` from the Model, and `disabled`. */
      readonly props: InputProps
      /** The message an edit sends, from the value the user left in the field. */
      readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
    }
    | { readonly props?: undefined; readonly onUpdate?: undefined }
  )

/**
 * A text input in a frame, which takes the `class`. It returns the `<input>`,
 * so chain the native attributes on it:
 * `Input(h, { props: { value }, onUpdate }).attrs({ type: "email", placeholder: "Email" })`.
 * With `props`, set `disabled` there: one chained on the result is dropped.
 *
 * Without `props` it keeps what the user types. That is also how a kit part
 * gets the look: `Input(h, { element: field.control(h.input) })`.
 */
export const Input = <Msg, R = never>(h: Html.H<Msg>, options: InputOptions<Msg, R> = {}) => {
  const size = options.size ?? "default"
  const element: InputElement<Msg, R> = options.element ?? h.input
  return styled(
    options.props === undefined
      ? element
      : KitInput<Msg, R>(h, { element, props: options.props, onUpdate: options.onUpdate }),
    "input",
    "h-8.5 w-full min-w-0 rounded-[inherit] px-[calc(--spacing(3)-1px)] text-foreground leading-8.5 outline-none [transition:background-color_5000000s_ease-in-out_0s] placeholder:text-muted-foreground/72 sm:h-7.5 sm:leading-7.5 autofill:[-webkit-text-fill-color:var(--foreground)]",
    size === "sm" && "h-7.5 px-[calc(--spacing(2.5)-1px)] leading-7.5 sm:h-6.5 sm:leading-6.5",
    size === "lg" && "h-9.5 leading-9.5 sm:h-8.5 sm:leading-8.5",
    // These match only a search input and a file input, whose type the caller chains.
    "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    "file:me-3 file:bg-transparent file:font-medium file:text-foreground file:text-sm [[type=file]]:text-muted-foreground"
  )
    .attr("size", typeof size === "number" ? String(size) : undefined)
    .forward((input) =>
      styled(
        h.span,
        "input-control",
        options.unstyled !== true &&
          "relative inline-flex w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-autofill:bg-foreground/4 has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        options.class
      )
        .attr("data-size", String(size))
        .children(input)
    )
}
