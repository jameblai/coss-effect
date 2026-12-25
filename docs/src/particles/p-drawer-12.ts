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
import {
  DrawerClose,
  drawerDefaults,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger
} from "#ui/drawer"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Dialog, Drawer, Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ChangedScreen: { isMobile: Schema.Boolean },
  RequestedOpenProfile: {},
  RequestedCloseProfile: {},
  SubmittedProfileForm: { name: Schema.String, username: Schema.String }
})

const title = "Edit profile"
const description = "Make changes to your profile here. Click save when you're done."

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    isMobile: Schema.Boolean,
    open: Schema.Boolean,
    name: Schema.String,
    username: Schema.String
  }),
  message: ParticleMessage
}).make({
  init: () => ({ isMobile: false, open: false, name: "Margaret Welsh", username: "@maggie.welsh" }),
  update: {
    ChangedScreen: ($, { isMobile }) => $.evolve({ isMobile }),
    RequestedOpenProfile: ($) => $.evolve({ open: true }),
    RequestedCloseProfile: ($) => $.evolve({ open: false }),
    SubmittedProfileForm: ($, { name, username }) => $.evolve({ open: false, name, username })
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(max-width: 799px)", (isMobile) => ParticleMessage.ChangedScreen({ isMobile }))
  ],
  view: (h, model) => {
    const props = { open: model.open }
    const onEmit = {
      RequestedOpen: () => ParticleMessage.RequestedOpenProfile(),
      RequestedClose: () => ParticleMessage.RequestedCloseProfile(),
      Settled: () => undefined
    }
    const onSubmit = {
      Submitted: ({ fields }: { readonly fields: Readonly<Record<string, string>> }) =>
        ParticleMessage.SubmittedProfileForm({ name: fields["name"] ?? "", username: fields["username"] ?? "" })
    }
    const fields = [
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
            Input(h, { element: field.control(h.input) }).attrs({ name: "username", value: model.username })
          )
      })
    ]
    if (model.isMobile) {
      return Drawer(h, {
        props: { ...drawerDefaults(), ...props },
        onEmit: { ...onEmit, Snapped: () => undefined },
        view: (drawer) =>
          h.div.children(
            Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open"),
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children(title),
                DrawerDescription(h, drawer).children(description)
              ),
              Form(h, {
                onEmit: onSubmit,
                view: (form) =>
                  FormRoot(h, form, { class: "contents" }).children(
                    DrawerPanel(h, drawer, {
                      class: "grid gap-4",
                      children: [
                        ...fields,
                        h.div.class("flex flex-col-reverse gap-2").children(
                          Button(h, { element: DrawerClose(h, drawer), variant: "ghost" }).children("Cancel"),
                          Button(h, { props: { type: "submit" } }).children("Save")
                        )
                      ]
                    })
                  )
              })
            )
          )
      })
    }
    return Dialog(h, {
      props,
      onEmit,
      view: (dialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
          DialogPopup(h, dialog, { class: "sm:max-w-sm" })?.children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children(title),
              DialogDescription(h, dialog).children(description)
            ),
            Form(h, {
              onEmit: onSubmit,
              view: (form) =>
                FormRoot(h, form, { class: "contents" }).children(
                  DialogPanel(h, { class: "grid gap-4", children: fields }),
                  DialogFooter(h).children(
                    Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                    Button(h, { props: { type: "submit" } }).children("Save")
                  )
                )
            })
          )
        )
    })
  }
})
