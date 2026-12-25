import { Label } from "#ui/label"
import { Textarea } from "#ui/textarea"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-col items-start gap-2").children(
    Label(h).attr("for", "p-textarea-5-message").children("Message"),
    Textarea(h).attrs({ id: "p-textarea-5-message", placeholder: "Type your message here" })
  )
