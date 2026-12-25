import { PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Button(h, { size: "icon-lg" }).attr("aria-label", "Add").children(PlusIcon(h))
