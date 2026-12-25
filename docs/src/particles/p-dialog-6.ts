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
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog, Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDialog: {},
  RequestedCloseDialog: {},
  SubmittedProfileForm: { name: Schema.String, username: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, username: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, name: "Margaret Welsh", username: "@maggie.welsh" }),
  update: {
    RequestedOpenDialog: ($) => $.evolve({ open: true }),
    RequestedCloseDialog: ($) => $.evolve({ open: false }),
    SubmittedProfileForm: ($, { name, username }) => $.evolve({ open: false, name, username })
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
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open Dialog"),
          DialogPopup(h, dialog, { class: "sm:max-w-sm" })?.children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Edit profile"),
              DialogDescription(h, dialog).children("Make changes to your profile here. Click save when you're done.")
            ),
            Form(h, {
              onEmit: {
                Submitted: ({ fields }) =>
                  ParticleMessage.SubmittedProfileForm({
                    name: fields["name"] ?? "",
                    username: fields["username"] ?? ""
                  })
              },
              view: (form) =>
                FormRoot(h, form, { class: "contents" }).children(
                  DialogPanel(h, {
                    class: "grid gap-4",
                    children: [
                      Field(h, {
                        key: "name",
                        view: (field) =>
                          FieldRoot(h, field).children(
                            FieldLabel(h, field).children("Name"),
                            Input(h, { element: field.control(h.input) }).attrs({ name: "name", value: model.name })
                          )
                      }),
                      Field(h, {
                        key: "username",
                        view: (field) =>
                          FieldRoot(h, field).children(
                            FieldLabel(h, field).children("Username"),
                            Input(h, { element: field.control(h.input) }).attrs({
                              name: "username",
                              value: model.username
                            })
                          )
                      })
                    ]
                  }),
                  DialogFooter(h, { variant: "bare" }).children(
                    Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                    Button(h, { props: { type: "submit" } }).children("Save")
                  )
                )
            })
          )
        )
    })
})
