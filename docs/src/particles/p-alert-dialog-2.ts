import {
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger
} from "#ui/alert-dialog"
import { Button } from "#ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenAlertDialog: {},
  RequestedCloseAlertDialog: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenAlertDialog: ($) => $.evolve({ open: true }),
    RequestedCloseAlertDialog: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    AlertDialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenAlertDialog(),
        RequestedClose: () => ParticleMessage.RequestedCloseAlertDialog(),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div.children(
          Button(h, { element: AlertDialogTrigger(h, alertDialog), variant: "destructive-outline" }).children(
            "Delete Account"
          ),
          AlertDialogPopup(h, alertDialog)?.children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children("Are you absolutely sure?"),
              AlertDialogDescription(h, alertDialog).children(
                "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
              )
            ),
            AlertDialogFooter(h, { variant: "bare" }).children(
              Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children("Cancel"),
              Button(h, { element: AlertDialogClose(h, alertDialog), variant: "destructive" }).children(
                "Delete Account"
              )
            )
          )
        )
    })
})
