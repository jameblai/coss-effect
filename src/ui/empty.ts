import { cn } from "#lib/cn"
import type { Html } from "effect/ui/html"

// A popup drawn in the media stands inside it, as a `[popover]`: its icons are not the media's.
const mediaBase =
  "flex shrink-0 items-center justify-center [&_svg:not(:where(&_[popover]_*))]:pointer-events-none [&_svg:not(:where(&_[popover]_*))]:shrink-0"

const mediaVariants = {
  default: "bg-transparent",
  icon:
    "relative flex size-9 shrink-0 items-center justify-center rounded-md border bg-card not-dark:bg-clip-padding text-foreground shadow-sm/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-4.5"
} as const

export type EmptyMediaVariant = keyof typeof mediaVariants

export interface EmptyOptions {
  readonly class?: string | undefined
}

export interface EmptyMediaOptions extends EmptyOptions {
  /** `"icon"` draws the media as a small card with two tilted cards behind it. `"default"` unless set. */
  readonly variant?: EmptyMediaVariant | undefined
}

/**
 * An empty state, centred in the space it is given:
 * `Empty(h).children(EmptyHeader(h).children(...), EmptyContent(h).children(...))`.
 */
export const Empty = <Msg>(h: Html.H<Msg>, options: EmptyOptions = {}) =>
  h.div
    .attr(
      "class",
      cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 text-balance px-6 py-12 text-center md:py-20",
        options.class
      )
    )
    .attr("data-slot", "empty")

/** Holds the media, title and description. */
export const EmptyHeader = <Msg>(h: Html.H<Msg>, options: EmptyOptions = {}) =>
  h.div
    .attr("class", cn("flex max-w-sm flex-col items-center text-center", options.class))
    .attr("data-slot", "empty-header")

/**
 * The picture of the empty state: an icon, an image, an avatar. Chain the
 * media itself: `EmptyMedia(h, { variant: "icon" }).children(FolderIcon(h))`.
 * `class` applies to the wrapper and to the media box, as the variant classes do.
 */
export const EmptyMedia = <Msg>(h: Html.H<Msg>, options: EmptyMediaOptions = {}) => {
  const variant = options.variant ?? "default"
  const media = cn(mediaBase, mediaVariants[variant], options.class)
  return h.div
    .attr("class", media)
    // The media box is what the caller chains children on: the wrapper and the cards behind it go around it.
    .forward((box) =>
      h.div
        .attr("class", cn("relative mb-6", options.class))
        .attr("data-slot", "empty-media")
        .attr("data-variant", variant)
        .children(
          variant === "icon" && [
            h.div
              .attr("aria-hidden", "true")
              .attr(
                "class",
                cn(
                  media,
                  "pointer-events-none absolute bottom-px origin-bottom-left -translate-x-0.5 -rotate-10 scale-84 shadow-none"
                )
              ),
            h.div
              .attr("aria-hidden", "true")
              .attr(
                "class",
                cn(
                  media,
                  "pointer-events-none absolute bottom-px origin-bottom-right translate-x-0.5 rotate-10 scale-84 shadow-none"
                )
              )
          ],
          box
        )
    )
}

/** What is missing, in a few words: `EmptyTitle(h).children("No projects yet")`. */
export const EmptyTitle = <Msg>(h: Html.H<Msg>, options: EmptyOptions = {}) =>
  h.div.attr("class", cn("font-bold font-heading text-xl", options.class)).attr("data-slot", "empty-title")

/** The text under the title. Links inside it are underlined. */
export const EmptyDescription = <Msg>(h: Html.H<Msg>, options: EmptyOptions = {}) =>
  h.div
    .attr(
      "class",
      cn(
        "text-muted-foreground text-sm [&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4 [[data-slot=empty-title]+&]:mt-1",
        options.class
      )
    )
    .attr("data-slot", "empty-description")

/** The actions under the header: buttons, an input, a link. */
export const EmptyContent = <Msg>(h: Html.H<Msg>, options: EmptyOptions = {}) =>
  h.div
    .attr(
      "class",
      cn("flex w-full min-w-0 max-w-sm flex-col items-center gap-4 text-balance text-sm", options.class)
    )
    .attr("data-slot", "empty-content")
