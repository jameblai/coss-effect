import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "#ui/input-group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h).attrs({ "aria-label": "Choose a username", placeholder: "Choose a username" }),
    InputGroupAddon(h, { align: "inline-end" }).children(InputGroupText(h).children("@coss.com"))
  )
