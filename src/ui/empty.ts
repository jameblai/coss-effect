import { cn } from "#lib/cn"
import { type ClassOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

// A popup drawn in the media stands inside it, as a `[popover]`: its icons are not the media's.
const base =
  "flex shrink-0 items-center justify-center [&_svg:not(:where(&_[popover]_*))]:pointer-events-none [&_svg:not(:where(&_[popover]_*))]:shrink-0"

const variants = {
  default: "bg-transparent",
  icon:
    "relative flex size-9 shrink-0 items-center justify-center rounded-md border bg-card not-dark:bg-clip-padding text-foreground shadow-sm/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-4.5"
} as const

export type EmptyMediaVariant = keyof typeof variants

const emptyPart = (slot: string, classes: string) => <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.div, slot, classes, options.class)

/**
 * An empty state, centred in the space it is given:
 * `Empty(h).children(EmptyHeader(h).children(...), EmptyContent(h).children(...))`.
 */
export const Empty = emptyPart(
  "empty",
  "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 text-balance px-6 py-12 text-center md:py-20"
)

/** The top of the empty state, around its media, title and description. */
export const EmptyHeader = emptyPart("empty-header", "flex max-w-sm flex-col items-center text-center")

/**
 * The picture of the empty state, such as an icon or an avatar:
 * `EmptyMedia(h, { variant: "icon" }).children(FolderIcon(h))`. `"icon"` draws
 * it as a small card with two tilted cards behind it. `class` reaches the
 * cards and the box around them.
 */
export const EmptyMedia = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly variant?: EmptyMediaVariant | undefined } = {}
) => {
  const variant = options.variant ?? "default"
  const media = cn(base, variants[variant], options.class)
  return h.div.class(media).forward((node) =>
    styled(h.div, "empty-media", "relative mb-6", options.class)
      .attr("data-variant", variant)
      .children(
        variant === "icon" && [
          h.div.attr("aria-hidden", "true").class(cn(
            media,
            "pointer-events-none absolute bottom-px origin-bottom-left -translate-x-0.5 -rotate-10 scale-84 shadow-none"
          )),
          h.div.attr("aria-hidden", "true").class(cn(
            media,
            "pointer-events-none absolute bottom-px origin-bottom-right translate-x-0.5 rotate-10 scale-84 shadow-none"
          ))
        ],
        node
      )
  )
}

export const EmptyTitle = emptyPart("empty-title", "font-bold font-heading text-xl")

/** The text under the title. Links in it are underlined. */
export const EmptyDescription = emptyPart(
  "empty-description",
  "text-muted-foreground text-sm [&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4 [[data-slot=empty-title]+&]:mt-1"
)

/** What to do about it, under the header: buttons, an input, a link. */
export const EmptyContent = emptyPart(
  "empty-content",
  "flex w-full min-w-0 max-w-sm flex-col items-center gap-4 text-balance text-sm"
)
