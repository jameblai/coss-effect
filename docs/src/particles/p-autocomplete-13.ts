import {
  autocompleteDefaults,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup
} from "#ui/autocomplete"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, Field, Form } from "effect/ui/kit"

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
  UpdatedQuery: { query: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { query: Schema.String } }, ({ query }) =>
  Effect.sync(() => {
    // Any text can be submitted: only a fruit's label has a value.
    const value = fruits.find(({ label }) => label === query)?.value ?? query
    alert(`Favorite item: ${value}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    submitted: Schema.Boolean,
    loading: Schema.Boolean
  }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, query: "", submitted: false, loading: false }),
  update: {
    RequestedOpenSuggestions: ($) => $.evolve({ open: true }),
    RequestedCloseSuggestions: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query }),
    SubmittedForm: ($) =>
      $.model.query === ""
        ? $.evolve({ submitted: true })
        : $.evolve({ submitted: true, loading: true }).run(Submit.make({ query: $.model.query })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: { invalid: model.submitted && model.query === "" },
            view: (field) =>
              Autocomplete(h, {
                props: { ...autocompleteDefaults, open: model.open, value: model.query, items: fruits, required: true },
                onEmit: {
                  RequestedOpen: () => ParticleMessage.RequestedOpenSuggestions(),
                  RequestedClose: () => ParticleMessage.RequestedCloseSuggestions(),
                  Updated: ({ value }) => ParticleMessage.UpdatedQuery({ query: value }),
                  Highlighted: () => undefined,
                  Settled: () => undefined
                },
                view: (autocomplete) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Favorite item"),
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
                    FieldError(h, field)?.children("Please select a item.")
                  )
              })
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
