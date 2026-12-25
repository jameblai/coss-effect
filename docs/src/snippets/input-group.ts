// #region import
import { Icon } from "#lib/icons"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  InputGroup(h).children(
    InputGroupInput(h).attrs({ "aria-label": "Email", placeholder: "Email", type: "email" }),
    InputGroupAddon(h).children(
      Icon(h, "mail", [
        ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" }],
        ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }]
      ])
    )
  )
// #endregion
