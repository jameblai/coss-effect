import { Group, GroupSeparator, GroupText } from "#ui/group"
import { Input } from "#ui/input"
import { Label } from "#ui/label"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Group(h).attr("aria-label", "Domain input").children(
    GroupText(h, { element: Label(h).attrs({ "aria-label": "Domain", for: "p-group-7-domain" }) }).children("https://"),
    GroupSeparator(h),
    Input(h).attrs({ id: "p-group-7-domain", value: "coss.com" })
  )
