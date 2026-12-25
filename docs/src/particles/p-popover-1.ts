import { Button } from "#ui/button"
import { FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { popoverDefaults, PopoverDescription, PopoverPopup, PopoverTitle, PopoverTrigger } from "#ui/popover"
import { Textarea } from "#ui/textarea"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form, Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFeedback: {},
  RequestedCloseFeedback: {},
  SubmittedFeedback: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenFeedback: ($) => $.evolve({ open: true }),
    RequestedCloseFeedback: ($) => $.evolve({ open: false }),
    SubmittedFeedback: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { ...popoverDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFeedback(),
        RequestedClose: () => ParticleMessage.RequestedCloseFeedback(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
          PopoverPopup(h, popover, { class: "w-80" })?.children(
            h.div.class("mb-4").children(
              PopoverTitle(h, popover, { class: "text-base" }).children("Send us feedback"),
              PopoverDescription(h, popover).children("Let us know how we can improve.")
            ),
            Form(h, {
              onEmit: { Submitted: () => ParticleMessage.SubmittedFeedback() },
              view: (form) =>
                FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
                  Field(h, {
                    view: (field) =>
                      FieldRoot(h, field).children(
                        Textarea(h, { element: field.control(h.textarea) }).attrs({
                          "aria-label": "Send feedback",
                          placeholder: "How can we improve?"
                        })
                      )
                  }),
                  Button(h, { props: { type: "submit" } }).children("Send feedback")
                )
            })
          )
        )
    })
})
