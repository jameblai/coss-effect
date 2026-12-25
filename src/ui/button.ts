import { cn } from "#lib/cn"
import { type ClassOption, type ElementOption, elementOr, type Styleable } from "#lib/element"
import { Spinner } from "#ui/spinner"
import { Html } from "effect/ui/html"
import { Button as KitButton, type ButtonElement, type ButtonProps } from "effect/ui/kit"

const base =
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-base outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 data-loading:select-none data-loading:text-transparent sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0"

const sizes = {
  default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
  icon: "size-9 sm:size-8",
  "icon-lg": "size-10 sm:size-9",
  "icon-sm": "size-8 sm:size-7",
  "icon-xl": "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
  "icon-xs":
    "size-7 rounded-md before:rounded-[calc(var(--radius-md)-1px)] sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
  lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
  sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
  xl:
    "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
  xs:
    "h-7 gap-1 rounded-md px-[calc(--spacing(2)-1px)] text-sm before:rounded-[calc(var(--radius-md)-1px)] sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
} as const

const variants = {
  default:
    "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-primary bg-primary text-primary-foreground shadow-primary/24 shadow-xs hover:bg-primary/90 data-pressed:bg-primary/90 *:data-[slot=button-loading-indicator]:text-primary-foreground [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
  destructive:
    "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-destructive bg-destructive text-white shadow-destructive/24 shadow-xs hover:bg-destructive/90 data-pressed:bg-destructive/90 *:data-[slot=button-loading-indicator]:text-white [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
  "destructive-outline":
    "border-input bg-popover not-dark:bg-clip-padding text-destructive-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:border-destructive/32 hover:bg-destructive/4 data-pressed:border-destructive/32 data-pressed:bg-destructive/4 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
  ghost:
    "border-transparent text-foreground hover:bg-accent data-pressed:bg-accent *:data-[slot=button-loading-indicator]:text-foreground",
  link:
    "border-transparent text-foreground underline-offset-4 hover:underline data-pressed:underline *:data-[slot=button-loading-indicator]:text-foreground",
  outline:
    "border-input bg-popover not-dark:bg-clip-padding text-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:bg-accent/50 data-pressed:bg-accent/50 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:data-pressed:bg-input/64 dark:hover:bg-input/64 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/90 data-pressed:bg-secondary/90 *:data-[slot=button-loading-indicator]:text-secondary-foreground [:active,[data-pressed]]:bg-secondary/80"
} as const

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes

interface VariantOptions extends ClassOption {
  readonly variant?: ButtonVariant | undefined
  readonly size?: ButtonSize | undefined
}

/**
 * The button's classes, for an element that should look like one: a link, a
 * kit trigger. A `class` is added to them and replaces none.
 */
export const buttonVariants = (options: VariantOptions = {}): string =>
  Html.classNames(base, sizes[options.size ?? "default"], variants[options.variant ?? "default"], options.class)

/** What `Button` takes beside its `element`. */
export interface ButtonOptions<Msg> extends VariantOptions {
  /** Shows a spinner over the label and disables the button. */
  readonly loading?: boolean | undefined
  /**
   * The `type` is `"button"` unless set here or on the `element`. A button that
   * is disabled while it has the focus keeps it with `focusableWhenDisabled`.
   * It isn't faded then, and a press still reaches a kit part passed as
   * `element`: disable the part too.
   */
  readonly props?: ButtonProps | undefined
  /** The message a press sends. */
  readonly onPress?: NoInfer<Msg> | undefined
}

/**
 * A button. Pass the message for a press as `onPress` and chain the label:
 * `Button(h, { variant: "outline", onPress }).children("Save")`.
 *
 * Pass a kit part as `element` to give it the look,
 * `Button(h, { element: dialog.close(h.button) })`, or an `h.a` for a link. A
 * link is followed while it is `disabled` or `loading`: leave its `href` out.
 */
export const Button = <Msg, E extends Styleable<"button" | "a"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  options: ButtonOptions<Msg> & ElementOption<E> = {}
): ReturnType<E["attr"]> => {
  const element = elementOr(options.element, h.button)
  const own = element.elementAttrs
  const loading = options.loading === true
  const disabled = loading || options.props?.disabled === true || own["disabled"] !== undefined
  const styledElement = element.attr("data-slot", own["data-slot"] ?? "button").attrs({
    class: cn(buttonVariants(options), own["class"]),
    "data-loading": loading ? "" : undefined
  })
  const button = element.tag === "a"
    ? disabled || options.onPress === undefined ? styledElement : styledElement.on("click", options.onPress)
    : KitButton(h, {
      element: styledElement,
      onPress: options.onPress,
      props: { ...options.props, disabled, type: options.props?.type ?? (own["type"] as ButtonProps["type"]) }
    })
  if (!loading) return button
  // After the caller's label, so an avatar or a badge in it doesn't cover the spinner.
  return button.forward((node: ButtonElement<Msg>) =>
    node.children(Spinner(h, { class: "pointer-events-none absolute" }).attr("data-slot", "button-loading-indicator"))
  )
}
