import { Group, GroupSeparator, GroupText } from "#ui/group"
import { Input } from "#ui/input"
import { Label } from "#ui/label"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Group(h).attr("aria-label", "Domain input").children(
    Input(h).attrs({ id: "p-group-8-domain", value: "coss" }),
    GroupSeparator(h),
    GroupText(h, { element: Label(h).attrs({ "aria-label": "Domain", for: "p-group-8-domain" }) }).children(".com")
  )
