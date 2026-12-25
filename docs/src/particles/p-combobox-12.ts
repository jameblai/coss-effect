import { Button } from "#ui/button"
import {
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  comboboxDefaults,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup
} from "#ui/combobox"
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
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  PickedFruits: { picked: Schema.Array(Schema.String) },
  RequestedInputValueFruits: { text: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make(
  "Submit",
  { args: { picked: Schema.Array(Schema.String) } },
  ({ picked }) =>
    Effect.sync(() => {
      alert(`Favorite items: ${picked.join(", ")}`)
      return ParticleMessage.CompletedSubmit()
    }).pipe(Effect.delay("800 millis"))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    open: Schema.Boolean,
    picked: Schema.Array(Schema.String),
    text: Schema.String,
    submitted: Schema.Boolean,
    loading: Schema.Boolean
  }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, picked: [], text: "", submitted: false, loading: false }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false }),
    PickedFruits: ($, { picked }) => $.evolve({ picked }),
    RequestedInputValueFruits: ($, { text }) => $.evolve({ text }),
    SubmittedForm: ($) =>
      $.model.picked.length === 0
        ? $.evolve({ submitted: true })
        : $.evolve({ submitted: true, loading: true }).run(Submit.make({ picked: $.model.picked })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: { invalid: model.submitted && model.picked.length === 0 },
            view: (field) =>
              Combobox(h, {
                props: {
                  ...comboboxDefaults,
                  open: model.open,
                  value: model.picked,
                  inputValue: model.text,
                  items: fruits,
                  multiple: true,
                  required: true
                },
                onEmit: {
                  RequestedOpen: () => ParticleMessage.RequestedOpenFruits(),
                  RequestedClose: () => ParticleMessage.RequestedCloseFruits(),
                  Picked: ({ value }) => ParticleMessage.PickedFruits({ picked: Array.isArray(value) ? value : [] }),
                  RequestedInputValue: ({ inputValue }) =>
                    ParticleMessage.RequestedInputValueFruits({ text: inputValue }),
                  Highlighted: () => undefined,
                  Settled: () => undefined
                },
                view: (combobox) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Favorite items"),
                    ComboboxChips(h, combobox).children(
                      combobox.selectedItems.map(({ label, value }) =>
                        ComboboxChip(h, combobox, { value }).attr("aria-label", label).children(label)
                      ),
                      ComboboxChipsInput(h, combobox, { element: field.control(h.input) }).attr(
                        "placeholder",
                        model.picked.length > 0 ? undefined : "Select items…"
                      )
                    ),
                    ComboboxPopup(h, combobox).children(
                      ComboboxEmpty(h, combobox).children("No items found."),
                      ComboboxList(h, combobox, {
                        children: combobox.items.map(({ label, value }) =>
                          ComboboxItem(h, combobox, { value }).children(label)
                        )
                      })
                    ),
                    FieldError(h, field)?.children("Please select at least one item.")
                  )
              })
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
