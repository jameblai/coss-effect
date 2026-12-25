import { Kbd, KbdGroup } from "#ui/kbd"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-col gap-4").children(
    h.div.children(
      h.p.class("mb-2 text-muted-foreground text-sm").children("Single keys:"),
      h.div.class("flex gap-2").children(
        Kbd(h).children("K"),
        Kbd(h).children("⌘"),
        Kbd(h).children("⌃"),
        Kbd(h).children("⇧")
      )
    ),
    h.div.children(
      h.p.class("mb-2 text-muted-foreground text-sm").children("Key combinations:"),
      h.div.class("flex gap-2").children(
        KbdGroup(h).children(
          Kbd(h).children("⌘"),
          Kbd(h).children("K")
        ),
        KbdGroup(h).children(
          Kbd(h).children("⌘"),
          Kbd(h).children("Shift"),
          Kbd(h).children("P")
        ),
        KbdGroup(h).children(
          Kbd(h).children("Ctrl"),
          Kbd(h).children("Alt"),
          Kbd(h).children("Delete")
        )
      )
    )
  )
