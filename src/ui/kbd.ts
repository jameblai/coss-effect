import { type ClassOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

/** A key on the keyboard: `Kbd(h).children("⌘")`. */
export const Kbd = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.kbd,
    "kbd",
    "pointer-events-none inline-flex h-5 min-w-5 select-none items-center justify-center gap-1 rounded-[.25rem] bg-muted px-1 font-medium font-sans text-muted-foreground text-xs [&_svg:not([class*='size-'])]:size-3",
    options.class
  )

/** A key combination: `KbdGroup(h).children(Kbd(h).children("⌘"), Kbd(h).children("K"))`. */
export const KbdGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.kbd, "kbd-group", "inline-flex items-center gap-1", options.class)
