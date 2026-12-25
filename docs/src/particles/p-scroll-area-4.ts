import { ScrollArea } from "#ui/scroll-area"
import type { Html } from "effect/ui/html"

const tags = Array.from({ length: 50 }, (_, index) => `v1.0.0-alpha.${index}`)

export const Particle = <Msg>(h: Html.H<Msg>) =>
  ScrollArea(h, {
    class: "h-64 rounded-lg border",
    scrollFade: true,
    children: [
      h.div.class("px-4 py-2").children(
        h.h4.class("mb-2 font-medium text-sm").children("Tags"),
        h.div.class("flex flex-col gap-1").children(tags.map((tag) => h.div.class("text-sm").children(tag)))
      )
    ]
  })
