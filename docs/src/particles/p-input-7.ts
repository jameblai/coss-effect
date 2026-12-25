import { Button } from "#ui/button"
import { Group } from "#ui/group"
import { Input } from "#ui/input"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Group(h, { class: "gap-2" }).attr("aria-label", "Email subscription").children(
    Input(h, { class: "flex-1" }).attrs({ "aria-label": "Email", placeholder: "you@example.com", type: "email" }),
    h.div.children(Button(h, { variant: "outline" }).children("Send"))
  )
