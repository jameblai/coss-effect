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
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog, Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMemberDialog: {},
  RequestedCloseMemberDialog: {},
  RequestedOpenEditDialog: {},
  RequestedCloseEditDialog: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ memberOpen: Schema.Boolean, editOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ memberOpen: false, editOpen: false }),
  update: {
    RequestedOpenMemberDialog: ($) => $.evolve({ memberOpen: true }),
    RequestedCloseMemberDialog: ($) => $.evolve({ memberOpen: false }),
    RequestedOpenEditDialog: ($) => $.evolve({ editOpen: true }),
    RequestedCloseEditDialog: ($) => $.evolve({ editOpen: false })
  },
  view: (h, model) =>
    Dialog(h, {
      key: "member",
      props: { open: model.memberOpen },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMemberDialog(),
        RequestedClose: () => ParticleMessage.RequestedCloseMemberDialog(),
        Settled: () => undefined
      },
      view: (memberDialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, memberDialog), variant: "outline" }).children("Open parent"),
          DialogPopup(h, memberDialog, { showCloseButton: false })?.children(
            DialogHeader(h).children(
              DialogTitle(h, memberDialog).children("Manage team member"),
              DialogDescription(h, memberDialog).children("View and manage a user in your team.")
            ),
            DialogPanel(h, {
              class: "grid gap-4",
              children: [
                h.div.class("grid gap-1").children(
                  h.p.class("text-muted-foreground text-sm").children("Name"),
                  h.p.class("font-medium text-sm").children("Bora Baloglu")
                ),
                h.div.class("grid gap-1").children(
                  h.p.class("text-muted-foreground text-sm").children("Email"),
                  h.p.class("font-medium text-sm").children("bora@example.com")
                )
              ]
            }),
            // Around the footer, so that the trigger is the footer's own child.
            Dialog(h, {
              key: "edit",
              props: { open: model.editOpen },
              onEmit: {
                RequestedOpen: () => ParticleMessage.RequestedOpenEditDialog(),
                RequestedClose: () => ParticleMessage.RequestedCloseEditDialog(),
                Settled: () => undefined
              },
              view: (editDialog) =>
                DialogFooter(h).children(
                  Button(h, { element: DialogTrigger(h, editDialog), variant: "outline" }).children("Edit details"),
                  DialogPopup(h, editDialog, { showCloseButton: false })?.children(
                    DialogHeader(h).children(
                      DialogTitle(h, editDialog).children("Edit details"),
                      DialogDescription(h, editDialog).children("Make changes to the member's information.")
                    ),
                    DialogPanel(h, {
                      class: "grid gap-4",
                      children: [
                        Field(h, {
                          key: "name",
                          view: (field) =>
                            FieldRoot(h, field).children(
                              FieldLabel(h, field).children("Name"),
                              Input(h, { element: field.control(h.input) }).attr("value", "Bora Baloglu")
                            )
                        }),
                        Field(h, {
                          key: "email",
                          view: (field) =>
                            FieldRoot(h, field).children(
                              FieldLabel(h, field).children("Email"),
                              Input(h, { element: field.control(h.input) }).attr("value", "bora@example.com")
                            )
                        })
                      ]
                    }),
                    DialogFooter(h).children(
                      Button(h, { element: DialogClose(h, editDialog), variant: "ghost" }).children("Cancel"),
                      Button(h, { element: DialogClose(h, editDialog) }).children("Save changes")
                    )
                  )
                )
            })
          )
        )
    })
})
