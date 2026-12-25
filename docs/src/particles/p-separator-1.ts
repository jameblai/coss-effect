import { Separator } from "#ui/separator"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("max-w-72").children(
    h.div.class("flex flex-col gap-1").children(
      h.h4.class("font-medium text-sm").children("coss ui"),
      h.p.class("text-muted-foreground text-sm").children(
        "Unstyled, accessible primitives for fast product UI and design systems."
      )
    ),
    Separator(h, { class: "my-4" }),
    h.div.class("flex items-center gap-4 text-sm").children(
      h.div.children("Blog"),
      Separator(h, { props: { orientation: "vertical" } }),
      h.div.children("Docs"),
      Separator(h, { props: { orientation: "vertical" } }),
      h.div.children("Source"),
      Separator(h, { props: { orientation: "vertical" } }),
      h.div.children("Releases")
    )
  )
