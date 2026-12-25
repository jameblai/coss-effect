import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Group(h).attr("aria-label", "Pagination").children(
    Group(h).attr("aria-label", "Page numbers").children(
      Button(h, { class: "min-w-8", variant: "outline" }).children("1"),
      GroupSeparator(h),
      Button(h, { class: "min-w-8", variant: "outline" }).children("2"),
      GroupSeparator(h),
      Button(h, { class: "min-w-8", variant: "outline" }).children("3"),
      GroupSeparator(h),
      Button(h, { class: "min-w-8", variant: "outline" }).children("4"),
      GroupSeparator(h),
      Button(h, { class: "min-w-8", variant: "outline" }).children("5")
    ),
    Group(h).attr("aria-label", "Navigation").children(
      Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Previous").children(
        Icon(h, "arrow-left", [
          ["path", { d: "m12 19-7-7 7-7" }],
          ["path", { d: "M19 12H5" }]
        ])
      ),
      GroupSeparator(h),
      Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Next").children(
        Icon(h, "arrow-right", [
          ["path", { d: "M5 12h14" }],
          ["path", { d: "m12 5 7 7-7 7" }]
        ])
      )
    )
  )
