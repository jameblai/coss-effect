import { Slider } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const max = 12

const ParticleMessage = UiSchema.TaggedEnum({ MovedValue: { value: Schema.Number } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ value: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ value: 5 }),
  update: {
    MovedValue: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    h.div.children(
      Slider(h, {
        getAriaLabel: () => "Value selector",
        props: { value: model.value, max },
        onEmit: {
          Moved: ({ value }) => typeof value === "number" ? ParticleMessage.MovedValue({ value }) : undefined
        }
      }),
      h.div
        .class("mt-3 flex w-full items-center justify-between gap-1 px-2.5 font-medium text-muted-foreground text-xs")
        .attrs({ role: "group", "aria-label": `Value scale from 0 to ${max}` })
        .children(Array.from({ length: max + 1 }, (_, tick) =>
          h.span.class("flex w-0 flex-col items-center justify-center gap-2").children(
            h.span.class("w-px bg-muted-foreground/72", tick % 2 === 0 ? "h-1" : "h-0.5"),
            h.span.class(tick % 2 !== 0 && "opacity-0").children(String(tick))
          )))
    )
})
