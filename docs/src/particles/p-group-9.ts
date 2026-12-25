import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Group(h, { orientation: "vertical" }).attr("aria-label", "Zoom controls").children(
    Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Zoom in").children(
      Icon(h, "zoom-in", [
        ["circle", { cx: "11", cy: "11", r: "8" }],
        ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65" }],
        ["line", { x1: "11", x2: "11", y1: "8", y2: "14" }],
        ["line", { x1: "8", x2: "14", y1: "11", y2: "11" }]
      ])
    ),
    GroupSeparator(h, { props: { orientation: "horizontal" } }),
    Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Zoom out").children(
      Icon(h, "zoom-out", [
        ["circle", { cx: "11", cy: "11", r: "8" }],
        ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65" }],
        ["line", { x1: "8", x2: "14", y1: "11", y2: "11" }]
      ])
    )
  )
