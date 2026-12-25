import { type ClassOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

const base =
  "relative grid w-full items-start gap-x-2 gap-y-0.5 rounded-xl border px-3.5 py-3 text-card-foreground text-sm has-[>svg]:has-[>[data-slot=alert-action]]:grid-cols-[calc(var(--spacing)*4)_1fr_auto] has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>[data-slot=alert-action]]:grid-cols-[1fr_auto] has-[>svg]:gap-x-2 [&>svg]:h-lh [&>svg]:w-4"

const variants = {
  default: "bg-transparent dark:bg-input/32 [&>svg]:text-muted-foreground",
  error: "border-destructive/32 bg-destructive/4 [&>svg]:text-destructive",
  info: "border-info/32 bg-info/4 [&>svg]:text-info",
  success: "border-success/32 bg-success/4 [&>svg]:text-success",
  warning: "border-warning/32 bg-warning/4 [&>svg]:text-warning"
} as const

export type AlertVariant = keyof typeof variants

/**
 * A callout with `role="alert"`:
 * `Alert(h, { variant: "info" }).children(InfoIcon(h), AlertTitle(h).children("Heads up!"))`.
 * The icon and the action are optional, and have to be children of the alert itself.
 */
export const Alert = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly variant?: AlertVariant | undefined } = {}
) => styled(h.div, "alert", base, variants[options.variant ?? "default"], options.class).attr("role", "alert")

export const AlertTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.div, "alert-title", "font-medium [svg~&]:col-start-2", options.class)

export const AlertDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "alert-description",
    "flex flex-col gap-2.5 text-muted-foreground [svg~&]:col-start-2",
    options.class
  )

/** The alert's buttons: beside the text on a wide screen, under it on a small one. */
export const AlertAction = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "alert-action",
    "flex gap-1 max-sm:col-start-2 max-sm:mt-2 sm:row-start-1 sm:row-end-3 sm:self-center sm:[[data-slot=alert-description]~&]:col-start-2 sm:[[data-slot=alert-title]~&]:col-start-2 sm:[svg~&]:col-start-2 sm:[svg~[data-slot=alert-description]~&]:col-start-3 sm:[svg~[data-slot=alert-title]~&]:col-start-3",
    options.class
  )
