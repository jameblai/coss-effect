import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "#ui/input-group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h, { class: "*:[input]:ps-0!" }).attrs({
      "aria-label": "Set your URL",
      placeholder: "coss",
      type: "search"
    }),
    InputGroupAddon(h).children(InputGroupText(h).children("i.cal.com/"))
  )
