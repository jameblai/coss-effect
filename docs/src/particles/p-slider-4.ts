import { Slider } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ MovedStorageSize: { size: Schema.Number } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ size: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ size: 15 }),
  update: {
    MovedStorageSize: ($, { size }) => $.evolve({ size })
  },
  view: (h, model) =>
    h.div.children(
      Slider(h, {
        getAriaLabel: () => "Storage size in GB",
        props: { value: model.size, min: 5, max: 35 },
        onEmit: {
          Moved: ({ value }) =>
            typeof value === "number" ? ParticleMessage.MovedStorageSize({ size: value }) : undefined
        }
      }),
      h.div
        .class("mt-4 flex w-full items-center justify-between gap-1 font-medium text-muted-foreground text-xs")
        .attrs({ role: "group", "aria-label": "Storage size reference values" })
        .children(h.span.children("5 GB"), h.span.children("20 GB"), h.span.children("35 GB"))
    )
})
