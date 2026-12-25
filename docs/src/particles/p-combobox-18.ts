import { SearchIcon } from "#lib/icons"
import {
  comboboxDefaults,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
  ComboboxValue
} from "#ui/combobox"
import { SelectButton } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"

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
    Combobox(h, {
      props: {
        ...comboboxDefaults,
        open: model.open,
        value: model.fruit,
        inputValue: model.text,
        items: fruits,
        inputInPopup: true,
        placeholder: "Select a fruit"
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
        h.div.children(
          SelectButton(h, { element: ComboboxTrigger(h, combobox).attr("aria-label", "Fruit") }).children(
            ComboboxValue(h, combobox)
          ),
          ComboboxPopup(h, combobox).attr("aria-label", "Select a fruit").children(
            h.div.class("border-b p-2").children(
              ComboboxInput(h, combobox, {
                class: "rounded-md before:rounded-[calc(var(--radius-md)-1px)]",
                showTrigger: false,
                startAddon: SearchIcon(h)
              }).attrs({ "aria-label": "Search fruits", placeholder: "Search fruits..." })
            ),
            ComboboxEmpty(h, combobox).children("No items found."),
            ComboboxList(h, combobox, {
              children: combobox.items.map(({ label, value }) => ComboboxItem(h, combobox, { value }).children(label))
            })
          )
        )
    })
})
