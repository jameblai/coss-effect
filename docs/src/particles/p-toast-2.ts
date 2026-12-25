import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const toasts = [
  { type: "success", label: "Success Toast", title: "Success!", description: "Your changes have been saved." },
  {
    type: "error",
    label: "Error Toast",
    title: "Uh oh! Something went wrong.",
    description: "There was a problem with your request."
  },
  {
    type: "info",
    label: "Info Toast",
    title: "Heads up!",
    description: "You can add components to your app with one command."
  },
  { type: "warning", label: "Warning Toast", title: "Warning!", description: "Your session is about to expire." }
]

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedShowToast: { type: Schema.String, title: Schema.String, description: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ shown: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ shown: 0 }),
  update: {
    ClickedShowToast: ($, { type, title, description }) =>
      $.evolve({ shown: $.model.shown + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: { id: `status-${$.model.shown}`, type, title, description }
      })
  },
  view: (h) =>
    h.div.class("flex flex-wrap gap-2").children(
      toasts.map(({ label, ...toast }) =>
        Button(h, { onPress: ParticleMessage.ClickedShowToast(toast), variant: "outline" }).children(label)
      )
    )
})
