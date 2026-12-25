// #region import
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
import { Combobox } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" }
]

const Message = UiSchema.TaggedEnum({
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  PickedFruits: { picked: Schema.Array(Schema.String) },
  RequestedInputValueFruits: { text: Schema.String }
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.Array(Schema.String), text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, picked: [], text: "" }),
  update: {
    RequestedOpenFruits: ($) => $.evolve({ open: true }),
    RequestedCloseFruits: ($) => $.evolve({ open: false }),
    PickedFruits: ($, { picked }) => $.evolve({ picked }),
    RequestedInputValueFruits: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    // #region usage
    Combobox(h, {
      props: {
        ...comboboxDefaults,
        open: model.open,
        value: model.picked,
        inputValue: model.text,
        items,
        multiple: true
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenFruits(),
        RequestedClose: () => Message.RequestedCloseFruits(),
        Picked: ({ value }) => Message.PickedFruits({ picked: Array.isArray(value) ? value : [] }),
        RequestedInputValue: ({ inputValue }) => Message.RequestedInputValueFruits({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.children(
          ComboboxChips(h, combobox).children(
            combobox.selectedItems.map(({ label, value }) =>
              ComboboxChip(h, combobox, { value }).attr("aria-label", label).children(label)
            ),
            ComboboxChipsInput(h, combobox).attrs({
              "aria-label": "Select an item",
              placeholder: model.picked.length > 0 ? undefined : "Select an item..."
            })
          ),
          ComboboxPopup(h, combobox).children(
            ComboboxEmpty(h, combobox).children("No results found."),
            ComboboxList(h, combobox, {
              children: combobox.items.map(({ label, value }) => ComboboxItem(h, combobox, { value }).children(label))
            })
          )
        )
    })
  // #endregion
})
