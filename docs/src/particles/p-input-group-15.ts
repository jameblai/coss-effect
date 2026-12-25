import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h)
      .attrs({ "aria-label": "Subscribe to our newsletter", placeholder: "Your best email", type: "email" })
      .disabled(true),
    InputGroupAddon(h, { align: "inline-end" }).children(
      Button(h, { props: { disabled: true }, size: "icon-xs", variant: "ghost" })
        .attr("aria-label", "Subscribe")
        .children(
          Icon(h, "arrow-right", [
            ["path", { d: "M5 12h14" }],
            ["path", { d: "m12 5 7 7-7 7" }]
          ])
        )
    )
  )
