import {
  autocompleteDefaults,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup
} from "#ui/autocomplete"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, Field } from "effect/ui/kit"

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
  RequestedOpenSuggestions: {},
  RequestedCloseSuggestions: {},
  UpdatedQuery: { query: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    RequestedOpenSuggestions: ($) => $.evolve({ open: true }),
    RequestedCloseSuggestions: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        Autocomplete(h, {
          props: { ...autocompleteDefaults, open: model.open, value: model.query, items: fruits },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenSuggestions(),
            RequestedClose: () => ParticleMessage.RequestedCloseSuggestions(),
            Updated: ({ value }) => ParticleMessage.UpdatedQuery({ query: value }),
            Highlighted: () => undefined,
            Settled: () => undefined
          },
          view: (autocomplete) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Fruits"),
              AutocompleteInput(h, autocomplete, { element: field.control(h.input) }).attr(
                "placeholder",
                "Search items…"
              ),
              AutocompletePopup(h, autocomplete).children(
                AutocompleteEmpty(h, autocomplete).children("No items found."),
                AutocompleteList(h, autocomplete, {
                  children: autocomplete.items.map(({ label, value }) =>
                    AutocompleteItem(h, autocomplete, { value }).children(label)
                  )
                })
              ),
              FieldDescription(h, field).children("Select a item.")
            )
        })
    })
})
