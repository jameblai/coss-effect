import { comboboxDefaults, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "#ui/combobox"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox, Field } from "effect/ui/kit"

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
  { label: "Grape", value: "grape" },
  { label: "Strawberry", value: "strawberry" },
  { label: "Mango", value: "mango" },
  { label: "Pineapple", value: "pineapple" },
  { label: "Kiwi", value: "kiwi" },
  { label: "Peach", value: "peach" },
  { label: "Pear", value: "pear" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFruit: {},
  RequestedCloseFruit: {},
  PickedFruit: { fruit: Schema.NullOr(Schema.String) },
  RequestedInputValueFruit: { text: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, fruit: Schema.NullOr(Schema.String), text: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, fruit: null, text: "" }),
  update: {
    RequestedOpenFruit: ($) => $.evolve({ open: true }),
    RequestedCloseFruit: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit }),
    RequestedInputValueFruit: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        Combobox(h, {
          props: {
            ...comboboxDefaults,
            open: model.open,
            value: model.fruit,
            inputValue: model.text,
            items: fruits
          },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenFruit(),
            RequestedClose: () => ParticleMessage.RequestedCloseFruit(),
            Picked: ({ value }) => ParticleMessage.PickedFruit({ fruit: typeof value === "string" ? value : null }),
            RequestedInputValue: ({ inputValue }) => ParticleMessage.RequestedInputValueFruit({ text: inputValue }),
            Highlighted: () => undefined,
            Settled: () => undefined
          },
          view: (combobox) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Fruits"),
              ComboboxInput(h, combobox, { element: field.control(h.input) }).attr("placeholder", "Select an item..."),
              ComboboxPopup(h, combobox).children(
                ComboboxEmpty(h, combobox).children("No results found."),
                ComboboxList(h, combobox, {
                  children: combobox.items.map(({ label, value }) =>
                    ComboboxItem(h, combobox, { value }).children(label)
                  )
                })
              ),
              FieldDescription(h, field).children("Select a item.")
            )
        })
    })
})
