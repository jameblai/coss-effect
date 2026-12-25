import { CircleAlertIcon } from "#lib/icons"
import { Alert, AlertDescription, AlertTitle } from "#ui/alert"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Alert(h, { variant: "error" }).children(
    CircleAlertIcon(h).attrs({ "aria-hidden": undefined, "aria-label": "Error", role: "img" }),
    AlertTitle(h).children("Heads up!"),
    AlertDescription(h).children("Describe what can be done about it here.")
  )
