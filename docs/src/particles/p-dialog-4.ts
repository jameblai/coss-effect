import {
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle
} from "#ui/alert-dialog"
import { Button } from "#ui/button"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger
} from "#ui/dialog"
import { FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Textarea } from "#ui/textarea"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog, Dialog, Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDialog: {},
  RequestedCloseDialog: {},
  UpdatedMessage: { text: Schema.String },
  SubmittedMessageForm: {},
  RequestedCloseAlertDialog: {},
  ClickedDiscard: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, confirming: Schema.Boolean, text: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, confirming: false, text: "" }),
  update: {
    RequestedOpenDialog: ($) => $.evolve({ open: true }),
    // The dialog stays open until `open` changes, so a close can wait for an answer.
    RequestedCloseDialog: ($) => $.model.text === "" ? $.evolve({ open: false }) : $.evolve({ confirming: true }),
    UpdatedMessage: ($, { text }) => $.evolve({ text }),
    SubmittedMessageForm: ($) => $.evolve({ open: false, text: "" }),
    RequestedCloseAlertDialog: ($) => $.evolve({ confirming: false }),
    ClickedDiscard: ($) => $.evolve({ open: false, confirming: false, text: "" })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDialog(),
        RequestedClose: () => ParticleMessage.RequestedCloseDialog(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Compose"),
          DialogPopup(h, dialog, { showCloseButton: false })?.children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("New message"),
              DialogDescription(h, dialog).children("Type something and try closing.")
            ),
            Form(h, {
              onEmit: { Submitted: () => ParticleMessage.SubmittedMessageForm() },
              view: (form) =>
                FormRoot(h, form, { class: "contents" }).children(
                  DialogPanel(h, {
                    children: [
                      Field(h, {
                        view: (field) =>
                          FieldRoot(h, field).children(
                            Textarea(h, {
                              element: field.control(h.textarea),
                              props: { value: model.text },
                              onUpdate: ({ value }) => ParticleMessage.UpdatedMessage({ text: value })
                            }).attr("aria-label", "Message")
                          )
                      })
                    ]
                  }),
                  DialogFooter(h).children(
                    Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                    Button(h, { props: { type: "submit" } }).children("Send")
                  )
                )
            })
          ),
          AlertDialog(h, {
            props: { open: model.confirming },
            onEmit: {
              RequestedOpen: () => undefined,
              RequestedClose: () => ParticleMessage.RequestedCloseAlertDialog(),
              Settled: () => undefined
            },
            view: (alertDialog) =>
              h.div.children(
                AlertDialogPopup(h, alertDialog)?.children(
                  AlertDialogHeader(h).children(
                    AlertDialogTitle(h, alertDialog).children("Discard changes?"),
                    AlertDialogDescription(h, alertDialog).children("Your message will be lost.")
                  ),
                  AlertDialogFooter(h).children(
                    Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children("Go back"),
                    Button(h, { onPress: ParticleMessage.ClickedDiscard() }).children("Discard")
                  )
                )
              )
          })
        )
    })
})
