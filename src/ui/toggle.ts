import { type ClassOption, type ElementOption, styled } from "#lib/element"
import { Html } from "effect/ui/html"
import { Toggle as KitToggle, type ToggleElement, type ToggleProps } from "effect/ui/kit"

const base =
  "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-base text-foreground outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 data-pressed:bg-input/64 data-pressed:text-accent-foreground sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0"

const sizes = {
  default: "h-9 min-w-9 px-[calc(--spacing(2)-1px)] sm:h-8 sm:min-w-8",
  lg: "h-10 min-w-10 px-[calc(--spacing(2.5)-1px)] sm:h-9 sm:min-w-9",
  sm: "h-8 min-w-8 px-[calc(--spacing(1.5)-1px)] sm:h-7 sm:min-w-7"
} as const

const variants = {
  default: "border-transparent",
  outline:
    "border-input bg-background not-dark:bg-clip-padding shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] dark:bg-input/32 dark:data-pressed:bg-input dark:hover:bg-input/64 dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] dark:not-disabled:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/2%)] [:disabled,:active,[data-pressed]]:shadow-none"
} as const

export type ToggleVariant = keyof typeof variants
export type ToggleSize = keyof typeof sizes

interface VariantOptions extends ClassOption {
  readonly variant?: ToggleVariant | undefined
  readonly size?: ToggleSize | undefined
}

/**
 * The toggle's classes, for an element that should look like one: a kit part
 * that sets `data-pressed`. A `class` is added to them and replaces none.
 */
export const toggleVariants = (options: VariantOptions = {}): string =>
  Html.classNames(base, sizes[options.size ?? "default"], variants[options.variant ?? "default"], options.class)

/**
 * A button that is on or off. Pass the value as `props.pressed`, store what
 * `onToggle` reports, and chain the label:
 * `Toggle(h, { props: { pressed }, onToggle }).attr("aria-label", "Bold").children(icon)`.
 */
export const Toggle = <Msg, R = never>(
  h: Html.H<Msg>,
  options: VariantOptions & ElementOption<ToggleElement<Msg, R>> & {
    readonly props: ToggleProps
    /** The message a click sends, from the value the user asked for. */
    readonly onToggle?: ((event: { readonly pressed: boolean }) => NoInfer<Msg> | undefined) | undefined
  }
) =>
  styled(
    KitToggle<Msg, R>(h, { element: options.element, props: options.props, onToggle: options.onToggle }),
    "toggle",
    toggleVariants(options)
  )
