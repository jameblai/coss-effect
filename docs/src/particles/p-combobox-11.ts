import { Button } from "#ui/button"
import { comboboxDefaults, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "#ui/combobox"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox, Field, Form } from "effect/ui/kit"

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
  RequestedInputValueFruit: { text: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { fruit: Schema.String } }, ({ fruit }) =>
  Effect.sync(() => {
    alert(`Favorite item: ${fruit}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    open: Schema.Boolean,
    fruit: Schema.NullOr(Schema.String),
    text: Schema.String,
    submitted: Schema.Boolean,
    loading: Schema.Boolean
  }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, fruit: null, text: "", submitted: false, loading: false }),
  update: {
    RequestedOpenFruit: ($) => $.evolve({ open: true }),
    RequestedCloseFruit: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit }),
    RequestedInputValueFruit: ($, { text }) => $.evolve({ text }),
    SubmittedForm: ($) =>
      $.model.fruit === null
        ? $.evolve({ submitted: true })
        : $.evolve({ submitted: true, loading: true }).run(Submit.make({ fruit: $.model.fruit })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: { invalid: model.submitted && model.fruit === null },
            view: (field) =>
              Combobox(h, {
                props: {
                  ...comboboxDefaults,
                  open: model.open,
                  value: model.fruit,
                  inputValue: model.text,
                  items: fruits,
                  required: true
                },
                onEmit: {
                  RequestedOpen: () => ParticleMessage.RequestedOpenFruit(),
                  RequestedClose: () => ParticleMessage.RequestedCloseFruit(),
                  Picked: ({ value }) =>
                    ParticleMessage.PickedFruit({ fruit: typeof value === "string" ? value : null }),
                  RequestedInputValue: ({ inputValue }) =>
                    ParticleMessage.RequestedInputValueFruit({ text: inputValue }),
                  Highlighted: () => undefined,
                  Settled: () => undefined
                },
                view: (combobox) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Favorite item"),
                    ComboboxInput(h, combobox, { element: field.control(h.input) }).attr(
                      "placeholder",
                      "Select an item..."
                    ),
                    ComboboxPopup(h, combobox).children(
                      ComboboxEmpty(h, combobox).children("No results found."),
                      ComboboxList(h, combobox, {
                        children: combobox.items.map(({ label, value }) =>
                          ComboboxItem(h, combobox, { value }).children(label)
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
