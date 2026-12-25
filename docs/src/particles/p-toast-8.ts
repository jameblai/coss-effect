import { Button } from "#ui/button"
import { Spinner } from "#ui/spinner"
import { anchoredToastManager } from "#ui/toast"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedSubmit: {},
  FailedSubmit: { reason: Schema.String }
})

// Your request goes here. This one always fails.
const Submit = Command.make(
  "Submit",
  {},
  () =>
    Effect.sleep("2 seconds").pipe(
      Effect.as(
        ParticleMessage.FailedSubmit({ reason: "The server is not responding. Please try again later." })
      )
    )
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ submitting: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ submitting: false }),
  update: {
    ClickedSubmit: ($) =>
      $.evolve({ submitting: true })
        .send(anchoredToastManager, { _tag: "RequestedClose", id: "submit-error" })
        .run(Submit.make()),
    FailedSubmit: ($, { reason }) =>
      $.evolve({ submitting: false }).send(anchoredToastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "submit-error",
          title: "Error submitting form",
          description: reason,
          type: "error",
          positionerProps: { anchor: "p-toast-8-submit" }
        }
      })
  },
  view: (h, model) =>
    Button(h, { onPress: ParticleMessage.ClickedSubmit(), props: { disabled: model.submitting }, variant: "outline" })
      .id("p-toast-8-submit")
      .children(model.submitting && Spinner(h), model.submitting ? "Submitting…" : "Submit")
})
