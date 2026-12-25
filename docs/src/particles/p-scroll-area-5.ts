import { ScrollArea } from "#ui/scroll-area"
import type { Html } from "effect/ui/html"

const items = Array.from({ length: 20 }, (_, index) => `Item ${index + 1}`)

export const Particle = <Msg>(h: Html.H<Msg>) =>
  ScrollArea(h, {
    class: "max-w-96 rounded-lg border",
    scrollbarGutter: true,
    children: [
      h.div.class("flex w-max gap-4 p-4").children(
        items.map((item) =>
          h.div.class("flex h-20 w-32 shrink-0 items-center justify-center rounded-md bg-muted").children(
            h.span.class("font-medium text-sm").children(item)
          )
        )
      )
    ]
  })
