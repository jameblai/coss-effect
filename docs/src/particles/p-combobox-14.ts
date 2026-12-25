import { SearchIcon } from "#lib/icons"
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
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  PickedFruits: { picked: Schema.Array(Schema.String) },
  RequestedInputValueFruits: { text: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.Array(Schema.String), text: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, picked: ["apple", "grape"], text: "" }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false }),
    PickedFruits: ($, { picked }) => $.evolve({ picked }),
    RequestedInputValueFruits: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Combobox(h, {
      props: {
        ...comboboxDefaults,
        open: model.open,
        value: model.picked,
        inputValue: model.text,
        items: fruits,
        multiple: true
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFruits(),
        RequestedClose: () => ParticleMessage.RequestedCloseFruits(),
        Picked: ({ value }) => ParticleMessage.PickedFruits({ picked: Array.isArray(value) ? value : [] }),
        RequestedInputValue: ({ inputValue }) => ParticleMessage.RequestedInputValueFruits({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.children(
          ComboboxChips(h, combobox, { startAddon: SearchIcon(h) }).children(
            combobox.selectedItems.map(({ label, value }) =>
              ComboboxChip(h, combobox, { value }).attr("aria-label", label).children(label)
            ),
            ComboboxChipsInput(h, combobox).attrs({
              "aria-label": "Select a item",
              placeholder: model.picked.length > 0 ? undefined : "Select a item..."
            })
          ),
          ComboboxPopup(h, combobox).children(
            ComboboxEmpty(h, combobox).children("No items found."),
            ComboboxList(h, combobox, {
              children: combobox.items.map(({ label, value }) => ComboboxItem(h, combobox, { value }).children(label))
            })
          )
        )
    })
})
