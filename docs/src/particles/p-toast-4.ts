import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedPerform: {},
  PressedUndo: { id: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ performed: Schema.Number }),
  message: ParticleMessage,
  reads: {
    toasts: {
      provider: toastManager,
      // The button of any toast ends up here, so the `id` tells whether it is one of these.
      onChange: ({ action }) =>
        action?.id.startsWith("performed-") ? ParticleMessage.PressedUndo({ id: action.id }) : undefined
    }
  }
}).make({
  init: () => ({ performed: 0 }),
  update: {
    ClickedPerform: ($) =>
      $.evolve({ performed: $.model.performed + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: `performed-${$.model.performed}`,
          title: "Action performed",
          description: "You can undo this action.",
          type: "success",
          timeout: 1_000_000,
          actionProps: { children: "Undo" }
        }
      }),
    PressedUndo: ($, { id }) =>
      $.send(toastManager, { _tag: "RequestedClose", id }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: `undone-${id}`,
          title: "Action undone",
          description: "The action has been reverted.",
          type: "info"
        }
      })
  },
  view: (h) => Button(h, { onPress: ParticleMessage.ClickedPerform(), variant: "outline" }).children("Perform Action")
})
