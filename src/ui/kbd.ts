import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

export interface KbdOptions {
  readonly class?: string | undefined
}

/** A key on the keyboard, as a `<kbd>`: `Kbd(h).children("⌘")`. */
export const Kbd = <Msg>(h: Html.H<Msg>, options: KbdOptions = {}) =>
  h.kbd
    .attr(
      "class",
      cn(
        "pointer-events-none inline-flex h-5 min-w-5 select-none items-center justify-center gap-1 rounded-[.25rem] bg-muted px-1 font-medium font-sans text-muted-foreground text-xs [&_svg:not([class*='size-'])]:size-3",
        options.class
      )
    )
    .attr("data-slot", "kbd")

/** A key combination: `KbdGroup(h).children(Kbd(h).children("⌘"), Kbd(h).children("K"))`. */
export const KbdGroup = <Msg>(h: Html.H<Msg>, options: KbdOptions = {}) =>
  h.kbd.attr("class", cn("inline-flex items-center gap-1", options.class)).attr("data-slot", "kbd-group")
