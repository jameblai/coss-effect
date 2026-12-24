import type { Html } from "effect/ui/html"
import type { ButtonElement } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { Spinner } from "#ui/spinner"

const base =
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-base outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 data-loading:select-none data-loading:text-transparent sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0"

const sizes = {
  default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
  icon: "size-9 sm:size-8",
  "icon-lg": "size-10 sm:size-9",
  "icon-sm": "size-8 sm:size-7",
  "icon-xl":
    "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
  "icon-xs":
    "size-7 rounded-md before:rounded-[calc(var(--radius-md)-1px)] sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
  lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
  sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
  xl: "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
  xs: "h-7 gap-1 rounded-md px-[calc(--spacing(2)-1px)] text-sm before:rounded-[calc(var(--radius-md)-1px)] sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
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

export interface ButtonVariantOptions {
  readonly variant?: ButtonVariant | undefined
  readonly size?: ButtonSize | undefined
  readonly class?: string | undefined
}

/**
 * The button's classes, for an element that should look like one: a link, a
 * kit trigger. They are joined as written: pass the result through `cn` to
 * let a later class replace an earlier one, as `Button` does.
 */
export const buttonVariants = (options: ButtonVariantOptions = {}): string =>
  [base, sizes[options.size ?? "default"], variants[options.variant ?? "default"], options.class]
    .filter((part) => part !== undefined && part !== "")
    .join(" ")

/** An `<a>` builder: what `Button` accepts as `element` to draw a link that looks like a button. */
export type ButtonLinkElement<Msg, R = never> = Html.Element<Msg, R, Html.EventsOf<"a">, HTMLAnchorElement, "a">

interface ButtonBaseOptions<Msg> extends ButtonVariantOptions {
  /** Shows a spinner over the label and disables the button. */
  readonly loading?: boolean | undefined
  readonly disabled?: boolean | undefined
  /** `"button"` unless set here or on the element, so the button only submits or resets a form when it says so. */
  readonly type?: "button" | "submit" | "reset" | undefined
  /** The message a press sends. A disabled or loading button sends none. */
  readonly onPress?: NoInfer<Msg> | undefined
}

export interface ButtonOptions<Msg, R = never> extends ButtonBaseOptions<Msg> {
  /**
   * The caller's `h.button`, to stack a kit part on it:
   * `Button(h, { element: dialog.close(h.button), variant: "ghost" })`.
   * `h.button` when left out. Classes already on it are merged after the
   * button's own, as the ones chained on the result are: a later class wins
   * a conflict. A disabled element stays disabled.
   */
  readonly element?: ButtonElement<Msg, R> | undefined
}

export interface ButtonLinkOptions<Msg, R = never> extends ButtonBaseOptions<Msg> {
  /**
   * An `<a>` to draw as a button: `Button(h, { element: h.a.attr("href", "/docs") }).children("Docs")`.
   * Classes already on it are merged after the button's own, as the ones
   * chained on the result are: a later class wins a conflict.
   * `disabled` and `loading` don't stop a link from being followed: leave its `href` out for that.
   */
  readonly element: ButtonLinkElement<Msg, R>
}

/**
 * A button. Pass the message for a press as `onPress` and chain the label:
 * `Button(h, { variant: "outline", onPress }).children("Save")`.
 */
export function Button<Msg, R = never>(h: Html.H<Msg>, options?: ButtonOptions<Msg, R>): ButtonElement<Msg, R>
export function Button<Msg, R = never>(h: Html.H<Msg>, options: ButtonLinkOptions<Msg, R>): ButtonLinkElement<Msg, R>
export function Button<Msg, R = never>(
  h: Html.H<Msg>,
  options: ButtonOptions<Msg, R> | ButtonLinkOptions<Msg, R> = {}
): ButtonElement<Msg, R> | ButtonLinkElement<Msg, R> {
  const loading = options.loading === true
  const disabled = loading || options.disabled === true
  const element = (options.element ?? h.button) as ButtonElement<Msg, R>
  // The writes wait for the finished button, so the spinner comes after the caller's children.
  return element.forward((node) => {
    const native = node.tag === "button"
    const styledNode = node
      // The classes already on `element` act as the button's own `class`: a later class wins over the look's.
      .attr("class", cn(buttonVariants(options), node.elementAttrs["class"]))
      .attrs({
        "aria-disabled": loading ? "true" : node.elementAttrs["aria-disabled"] as "true" | "false" | undefined,
        "data-loading": loading ? "" : node.elementAttrs["data-loading"],
        "data-slot": node.elementAttrs["data-slot"] ?? "button",
        type: options.type ?? node.elementAttrs["type"] ?? (native ? "button" : undefined)
      })
      .children(
        loading &&
          Spinner(h, { class: "pointer-events-none absolute" }).attr("data-slot", "button-loading-indicator")
      )
    // A part that already disabled the element keeps it disabled.
    const button = !disabled ? styledNode : native ? styledNode.disabled(true) : styledNode.attr("disabled", "")
    return !disabled && options.onPress !== undefined ? button.on("click", options.onPress) : button
  })
}
