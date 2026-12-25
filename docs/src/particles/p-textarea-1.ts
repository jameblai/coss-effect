import { Textarea } from "#ui/textarea"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) => Textarea(h).attr("placeholder", "Type your message here")
