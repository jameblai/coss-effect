// #region import
import { PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel
} from "#ui/card"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  CardFrame(h).children(
    CardFrameHeader(h).children(
      CardFrameTitle(h).children("Project"),
      CardFrameDescription(h).children("Manage your project settings and configuration"),
      CardFrameAction(h).children(
        Button(h, { variant: "outline" }).children(PlusIcon(h), "Add")
      )
    ),
    Card(h).children(CardPanel(h).children("Content"))
  )
// #endregion
