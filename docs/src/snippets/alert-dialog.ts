// #region import
import {
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger
} from "#ui/alert-dialog"
import { AlertDialog } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { AlertDialogParts } from "effect/ui/kit"

const Message = UiSchema.TaggedEnum({ RequestedOpenAlertDialog: {}, RequestedCloseAlertDialog: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenAlertDialog: ($) => $.evolve({ open: true }),
    RequestedCloseAlertDialog: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    AlertDialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenAlertDialog(),
        RequestedClose: () => Message.RequestedCloseAlertDialog(),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div.children(
          AlertDialogTrigger(h, alertDialog).children("Delete Account"),
          AlertDialogPopup(h, alertDialog)?.children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children("Are you absolutely sure?"),
              AlertDialogDescription(h, alertDialog).children(
                "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
              )
            ),
            AlertDialogFooter(h).children(
              AlertDialogClose(h, alertDialog).children("Cancel"),
              AlertDialogClose(h, alertDialog).children("Delete Account")
            )
          )
        )
    })
  // #endregion
})

export const footers = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts) => [
  // #region footer
  // Default variant (with border and background)
  AlertDialogFooter(h).children(
    AlertDialogClose(h, alertDialog).children("Cancel"),
    AlertDialogClose(h, alertDialog).children("Delete")
  ),

  // Bare variant (no border or background)
  AlertDialogFooter(h, { variant: "bare" }).children(
    AlertDialogClose(h, alertDialog).children("Cancel"),
    AlertDialogClose(h, alertDialog).children("Delete")
  )
  // #endregion
]
