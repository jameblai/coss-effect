import { InfoIcon } from "#lib/icons"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "#ui/alert"
import { Button } from "#ui/button"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Alert(h).children(
    InfoIcon(h),
    AlertTitle(h).children("Heads up!"),
    AlertDescription(h).children("Describe what can be done about it here."),
    AlertAction(h).children(
      Button(h, { size: "xs", variant: "ghost" }).children("Dismiss"),
      Button(h, { size: "xs" }).children("Ok")
    )
  )
