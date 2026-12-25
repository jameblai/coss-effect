import { type Styleable, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

// A popup drawn in the badge stands inside it, as a `[popover]`: its icons are not the badge's.
const base =
  "relative inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-transparent font-medium outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-']):not(:where(&_[popover]_*))]:opacity-80 [&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-3.5 sm:[&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-3 [&_svg:not(:where(&_[popover]_*))]:pointer-events-none [&_svg:not(:where(&_[popover]_*))]:shrink-0 [button&,a&]:cursor-pointer [button&,a&]:pointer-coarse:after:absolute [button&,a&]:pointer-coarse:after:size-full [button&,a&]:pointer-coarse:after:min-h-11 [button&,a&]:pointer-coarse:after:min-w-11"

const sizes = {
  default: "h-5.5 min-w-5.5 px-[calc(--spacing(1)-1px)] text-sm sm:h-4.5 sm:min-w-4.5 sm:text-xs",
  lg: "h-6.5 min-w-6.5 px-[calc(--spacing(1.5)-1px)] text-base sm:h-5.5 sm:min-w-5.5 sm:text-sm",
  sm: "h-5 min-w-5 rounded-[.25rem] px-[calc(--spacing(1)-1px)] text-xs sm:h-4 sm:min-w-4 sm:text-[.625rem]"
} as const

const variants = {
  default: "bg-primary text-primary-foreground [button&,a&]:hover:bg-primary/90",
  destructive: "bg-destructive text-white [button&,a&]:hover:bg-destructive/90",
  error: "bg-destructive/8 text-destructive-foreground dark:bg-destructive/16",
  info: "bg-info/8 text-info-foreground dark:bg-info/16",
  outline:
    "border-input bg-background text-foreground dark:bg-input/32 [button&,a&]:hover:bg-accent/50 dark:[button&,a&]:hover:bg-input/48",
  secondary: "bg-secondary text-secondary-foreground [button&,a&]:hover:bg-secondary/90",
  success: "bg-success/8 text-success-foreground dark:bg-success/16",
  warning: "bg-warning/8 text-warning-foreground dark:bg-warning/16"
} as const

export type BadgeVariant = keyof typeof variants
export type BadgeSize = keyof typeof sizes

export interface BadgeVariantOptions {
  readonly variant?: BadgeVariant | undefined
  readonly size?: BadgeSize | undefined
  readonly class?: string | undefined
}

/**
 * The badge's classes, for an element that should look like one. They are
 * joined as written: pass the result through `cn` to let a later class
 * replace an earlier one, as `Badge` does.
 */
export const badgeVariants = (options: BadgeVariantOptions = {}): string =>
  [base, sizes[options.size ?? "default"], variants[options.variant ?? "default"], options.class]
    .filter((part) => part !== undefined && part !== "")
    .join(" ")

export type BadgeOptions = BadgeVariantOptions

/**
 * A small label. Chain its content: `Badge(h, { variant: "outline" }).children("New")`.
 * Pass `element` to draw it as another tag: `Badge(h, { element: h.a.attr("href", "/") })`.
 * That element keeps its own attributes and `data-slot`, and its classes come first.
 */
export function Badge<Msg>(h: Html.H<Msg>, options?: BadgeOptions): ReturnType<Html.H<Msg>["span"]["attr"]>
export function Badge<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: BadgeOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function Badge<Msg>(
  h: Html.H<Msg>,
  options: BadgeOptions & { readonly element?: Styleable | undefined } = {}
): unknown {
  return styled(options.element ?? h.span, "badge", badgeVariants(options))
}
