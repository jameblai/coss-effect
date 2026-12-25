// #region import
import { comboboxDefaults, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "#ui/combobox"
import { Combobox } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const usersAsItems = () => {
  // #region items
  const users = [
    { id: "ada", name: "Ada Lovelace" },
    { id: "grace", name: "Grace Hopper" }
  ]

  const userItems = users.map(({ id, name }) => ({ label: name, value: id }))
  // #endregion
  return userItems
}

// #region fruits
const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
  { label: "Grape", value: "grape" }
]
// #endregion

const Message = UiSchema.TaggedEnum({
  RequestedOpenFruit: {},
  RequestedCloseFruit: {},
  PickedFruit: { fruit: Schema.NullOr(Schema.String) },
  RequestedInputValueFruit: { text: Schema.String }
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean, fruit: Schema.NullOr(Schema.String), text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, fruit: null, text: "" }),
  // #region update
  update: {
    RequestedOpenFruit: ($) => $.evolve({ open: true }),
    RequestedCloseFruit: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit }),
    RequestedInputValueFruit: ($, { text }) => $.evolve({ text })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Combobox(h, {
      props: { ...comboboxDefaults, open: model.open, value: model.fruit, inputValue: model.text, items },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenFruit(),
        RequestedClose: () => Message.RequestedCloseFruit(),
        Picked: ({ value }) => Message.PickedFruit({ fruit: typeof value === "string" ? value : null }),
        RequestedInputValue: ({ inputValue }) => Message.RequestedInputValueFruit({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.children(
          ComboboxInput(h, combobox).attrs({ "aria-label": "Fruit", placeholder: "Select an item..." }),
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
