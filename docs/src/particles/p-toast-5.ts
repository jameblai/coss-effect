import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Effect, Random, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedLoad: {},
  SucceededLoad: { id: Schema.String, data: Schema.String },
  FailedLoad: { id: Schema.String }
})

// Your request goes here. This one fails now and then.
const LoadData = Command.make(
  "LoadData",
  { args: { id: Schema.String } },
  ({ id }) =>
    Random.next.pipe(
      Effect.delay("2 seconds"),
      Effect.map((random) =>
        random > 0.3
          ? ParticleMessage.SucceededLoad({ id, data: "Data loaded successfully" })
          : ParticleMessage.FailedLoad({ id })
      )
    )
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ loads: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ loads: 0 }),
  update: {
    ClickedLoad: ($) => {
      const id = `load-${$.model.loads}`
      return $.evolve({ loads: $.model.loads + 1 })
        .send(toastManager, {
          _tag: "RequestedAdd",
          toast: { id, title: "Loading…", description: "The command is running.", type: "loading" }
        })
        .run(LoadData.make({ id }))
    },
    SucceededLoad: ($, { id, data }) =>
      $.send(toastManager, {
        _tag: "RequestedUpdate",
        id,
        title: "This is a success toast!",
        description: `Success: ${data}`,
        type: "success"
      }),
    FailedLoad: ($, { id }) =>
      $.send(toastManager, {
        _tag: "RequestedUpdate",
        id,
        title: "Something went wrong",
        description: "Please try again.",
        type: "error"
      })
  },
  view: (h) => Button(h, { onPress: ParticleMessage.ClickedLoad(), variant: "outline" }).children("Run Command")
})
