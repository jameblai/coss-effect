import { FieldDescription, FieldRoot } from "#ui/field"
import { selectDefaults, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Select } from "effect/ui/kit"

const countries = [
  { label: "Select a country", value: "" },
  { label: "United States", value: "us" },
  { label: "United Kingdom", value: "uk" },
  { label: "Canada", value: "ca" },
  { label: "Australia", value: "au" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenCountry: {},
  RequestedCloseCountry: {},
  PickedCountry: { country: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, country: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, country: "" }),
  update: {
    RequestedOpenCountry: ($) => $.evolve({ open: true }),
    RequestedCloseCountry: ($) => $.evolve({ open: false }),
    PickedCountry: ($, { country }) => $.evolve({ country })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        Select(h, {
          props: { ...selectDefaults, open: model.open, value: model.country, items: countries },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenCountry(),
            RequestedClose: () => ParticleMessage.RequestedCloseCountry(),
            Picked: ({ value }) => ParticleMessage.PickedCountry({ country: String(value) }),
            Settled: () => undefined
          },
          view: (select) =>
            field.focusWithin(FieldRoot(h, field)).children(
              SelectLabel(h, select).children("Country"),
              SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
              SelectPopup(h, select).children(
                countries.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
              ),
              FieldDescription(h, field).children("This is an optional field")
            )
        })
    })
})
