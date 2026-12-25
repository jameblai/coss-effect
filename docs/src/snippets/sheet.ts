// #region import
import {
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
  SheetTrigger
} from "#ui/sheet"
import { Dialog } from "effect/ui/kit"
// #endregion
import type { SheetParts } from "#ui/sheet"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ RequestedOpenSheet: {}, RequestedCloseSheet: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenSheet: ($) => $.evolve({ open: true }),
    RequestedCloseSheet: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenSheet(),
        RequestedClose: () => Message.RequestedCloseSheet(),
        Settled: () => undefined
      },
      view: (sheet) =>
        h.div.children(
          SheetTrigger(h, sheet).children("Open"),
          SheetPopup(h, sheet)?.children(
            SheetHeader(h).children(
              SheetTitle(h, sheet).children("Are you absolutely sure?"),
              SheetDescription(h, sheet).children(
                "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
              )
            ),
            SheetPanel(h, { children: ["Content"] }),
            SheetFooter(h).children(SheetClose(h, sheet).children("Close"))
          )
        )
    })
  // #endregion
})

export const sides = <Msg>(h: Html.H<Msg>, sheet: SheetParts) => [
  // #region sides
  // Right side sheet (default)
  SheetPopup(h, sheet, { side: "right" })?.children("..."),

  // Left side sheet
  SheetPopup(h, sheet, { side: "left" })?.children("..."),

  // Top sheet
  SheetPopup(h, sheet, { side: "top" })?.children("..."),

  // Bottom sheet
  SheetPopup(h, sheet, { side: "bottom" })?.children("..."),

  // Sheet with inset variant
  SheetPopup(h, sheet, { side: "right", variant: "inset" })?.children("...")
  // #endregion
]

export const panel = <Msg>(h: Html.H<Msg>) =>
  // #region panel
  SheetPanel(h, {
    children: [
      // Long content that will scroll if it exceeds the sheet height
      h.div.children("...")
    ]
  })
// #endregion
