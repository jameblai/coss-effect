import { InfoIcon } from "#lib/icons"
import { Alert, AlertDescription, AlertTitle } from "#ui/alert"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Alert(h, { variant: "info" }).children(
    InfoIcon(h).attrs({ "aria-hidden": undefined, "aria-label": "Information", role: "img" }),
    AlertTitle(h).children("Heads up!"),
    AlertDescription(h).children("Describe what can be done about it here.")
  )
