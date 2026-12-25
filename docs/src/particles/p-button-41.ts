import { Button } from "#ui/button"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedSubmit: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make(
  "Submit",
  {},
  () => Effect.sleep("1 second").pipe(Effect.as(ParticleMessage.CompletedSubmit()))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ loading: false }),
  update: {
    ClickedSubmit: ($) => $.evolve({ loading: true }).run(Submit.make()),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) => Button(h, { loading: model.loading, onPress: ParticleMessage.ClickedSubmit() }).children("Submit")
})
