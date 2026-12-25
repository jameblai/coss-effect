import { cn } from "#lib/cn"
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

export interface AlertOptions {
  readonly variant?: AlertVariant | undefined
  readonly class?: string | undefined
}

export interface AlertPartOptions {
  readonly class?: string | undefined
}

/**
 * A callout with `role="alert"`. Chain an optional icon, then its title,
 * description and action: `Alert(h, { variant: "info" }).children(InfoIcon(h), AlertTitle(h).children("Heads up!"))`.
 */
export const Alert = <Msg>(h: Html.H<Msg>, options: AlertOptions = {}) =>
  h.div
    .attr("class", cn(base, variants[options.variant ?? "default"], options.class))
    .attr("data-slot", "alert")
    .attr("role", "alert")

/** The alert's heading: `AlertTitle(h).children("Heads up!")`. */
export const AlertTitle = <Msg>(h: Html.H<Msg>, options: AlertPartOptions = {}) =>
  h.div.attr("class", cn("font-medium [svg~&]:col-start-2", options.class)).attr("data-slot", "alert-title")

/** The alert's body text, stacked under the title: `AlertDescription(h).children("Your trial ends today.")`. */
export const AlertDescription = <Msg>(h: Html.H<Msg>, options: AlertPartOptions = {}) =>
  h.div
    .attr("class", cn("flex flex-col gap-2.5 text-muted-foreground [svg~&]:col-start-2", options.class))
    .attr("data-slot", "alert-description")

/** The alert's buttons: beside the text on a wide screen, under it on a small one. */
export const AlertAction = <Msg>(h: Html.H<Msg>, options: AlertPartOptions = {}) =>
  h.div
    .attr(
      "class",
      cn(
        "flex gap-1 max-sm:col-start-2 max-sm:mt-2 sm:row-start-1 sm:row-end-3 sm:self-center sm:[[data-slot=alert-description]~&]:col-start-2 sm:[[data-slot=alert-title]~&]:col-start-2 sm:[svg~&]:col-start-2 sm:[svg~[data-slot=alert-description]~&]:col-start-3 sm:[svg~[data-slot=alert-title]~&]:col-start-3",
        options.class
      )
    )
    .attr("data-slot", "alert-action")
