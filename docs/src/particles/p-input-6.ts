import { Input } from "#ui/input"
import { Label } from "#ui/label"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-col items-start gap-2").children(
    Label(h).attr("for", "p-input-6-email").children("Email"),
    Input(h).attrs({ id: "p-input-6-email", placeholder: "you@example.com", type: "email" })
  )
