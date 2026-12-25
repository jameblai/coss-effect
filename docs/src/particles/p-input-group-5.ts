import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "#ui/input-group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h, { class: "*:[input]:px-0!" }).attrs({ "aria-label": "Enter your domain", placeholder: "coss" }),
    InputGroupAddon(h).children(InputGroupText(h).children("https://")),
    InputGroupAddon(h, { align: "inline-end" }).children(InputGroupText(h).children(".com"))
  )
