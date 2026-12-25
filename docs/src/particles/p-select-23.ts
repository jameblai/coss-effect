import { selectDefaults, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFruit: {},
  RequestedCloseFruit: {},
  PickedFruit: { fruit: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, fruit: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, fruit: "apple" }),
  update: {
    RequestedOpenFruit: ($) => $.evolve({ open: true }),
    RequestedCloseFruit: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit })
  },
  view: (h, model) =>
    Select(h, {
      props: { ...selectDefaults, open: model.open, value: model.fruit, items: fruits },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFruit(),
        RequestedClose: () => ParticleMessage.RequestedCloseFruit(),
        Picked: ({ value }) => ParticleMessage.PickedFruit({ fruit: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Fruits"),
          SelectTrigger(h, select).children(SelectValue(h, select)),
          SelectPopup(h, select).children(
            fruits.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
          )
        )
    })
})
