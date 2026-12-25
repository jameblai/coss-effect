import { ProgressRoot } from "#ui/progress"
import { Effect, Random, Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ LoadedMore: { percent: Schema.Number } })

// Your task goes here. This one loads a little more each second.
const load = Stream.fromEffectRepeat(
  Random.next.pipe(
    Effect.delay("1 second"),
    Effect.map((random) => ParticleMessage.LoadedMore({ percent: Math.round(random * 25) }))
  )
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ value: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ value: 20 }),
  update: {
    LoadedMore: ($, { percent }) => $.evolve({ value: Math.min(100, $.model.value + percent) })
  },
  subscriptions: ({ model }) => [model.value < 100 && Subscription.make("load", load)],
  view: (h, { value }) =>
    Progress(h, {
      props: { value },
      view: (progress) => ProgressRoot(h, progress).attr("aria-label", "Loading progress")
    })
})
