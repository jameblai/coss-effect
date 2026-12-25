import { type ClassOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

/** A shimmering placeholder for content still loading. Size it with `class`: `Skeleton(h, { class: "h-4 w-32" })`. */
export const Skeleton = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "skeleton",
    "animate-skeleton rounded-sm [--skeleton-highlight:--alpha(var(--color-white)/64%)] [background:linear-gradient(120deg,transparent_40%,var(--skeleton-highlight),transparent_60%)_var(--color-muted)_0_0/200%_100%_fixed] dark:[--skeleton-highlight:--alpha(var(--color-white)/4%)]",
    options.class
  )
