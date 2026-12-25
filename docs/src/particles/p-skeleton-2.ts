import { Skeleton } from "#ui/skeleton"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex w-full max-w-92 items-center gap-4").children(
    Skeleton(h, { class: "size-10 rounded-full" }),
    h.div.class("flex flex-1 flex-col").children(
      Skeleton(h, { class: "my-0.5 h-4 max-w-54" }),
      h.div.class("flex max-w-54 items-center gap-1").children(
        Skeleton(h, { class: "my-0.5 h-4 w-1/2" }),
        Skeleton(h, { class: "my-0.5 h-4 w-1/2" })
      )
    ),
    Skeleton(h, { class: "h-6 w-17" })
  )
