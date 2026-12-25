import { Button } from "#ui/button"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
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
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog, Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenSheet: {},
  RequestedCloseSheet: {},
  SubmittedProfileForm: { name: Schema.String, username: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, username: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, name: "Margaret Welsh", username: "@maggie.welsh" }),
  update: {
    RequestedOpenSheet: ($) => $.evolve({ open: true }),
    RequestedCloseSheet: ($) => $.evolve({ open: false }),
    SubmittedProfileForm: ($, { name, username }) => $.evolve({ open: false, name, username })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenSheet(),
        RequestedClose: () => ParticleMessage.RequestedCloseSheet(),
        Settled: () => undefined
      },
      view: (sheet) =>
        h.div.children(
          Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children("Open Sheet"),
          SheetPopup(h, sheet, { variant: "inset" })?.children(
            SheetHeader(h).children(
              SheetTitle(h, sheet).children("Edit profile"),
              SheetDescription(h, sheet).children("Make changes to your profile here. Click save when you're done.")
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
                  SheetPanel(h, {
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
                  SheetFooter(h).children(
                    Button(h, { element: SheetClose(h, sheet), variant: "ghost" }).children("Cancel"),
                    Button(h, { props: { type: "submit" } }).children("Save")
                  )
                )
            })
          )
        )
    })
})
