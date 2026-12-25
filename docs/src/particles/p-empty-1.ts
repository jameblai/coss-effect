import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Empty(h).children(
    EmptyHeader(h).children(
      EmptyMedia(h, { variant: "icon" }).children(
        Icon(h, "route", [
          ["circle", { cx: "6", cy: "19", r: "3" }],
          ["path", { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" }],
          ["circle", { cx: "18", cy: "5", r: "3" }]
        ])
      ),
      EmptyTitle(h).children("No upcoming meetings"),
      EmptyDescription(h).children("Create a meeting to get started.")
    ),
    EmptyContent(h).children(
      h.div.class("flex gap-2").children(
        Button(h, { size: "sm" }).children("Create meeting"),
        Button(h, { size: "sm", variant: "outline" }).children(
          Icon(h, "book", [
            ["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]
          ]),
          "View docs"
        )
      )
    )
  )
