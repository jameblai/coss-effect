// #region import
import {
  autocompleteDefaults,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup
} from "#ui/autocomplete"
import { Autocomplete } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// #region items
const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
  { label: "Grape", value: "grape" }
]
// #endregion

const Message = UiSchema.TaggedEnum({
  RequestedOpenSuggestions: {},
  RequestedCloseSuggestions: {},
  UpdatedQuery: { query: Schema.String }
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, query: "" }),
  // #region update
  update: {
    RequestedOpenSuggestions: ($) => $.evolve({ open: true }),
    RequestedCloseSuggestions: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Autocomplete(h, {
      props: { ...autocompleteDefaults, open: model.open, value: model.query, items },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenSuggestions(),
        RequestedClose: () => Message.RequestedCloseSuggestions(),
        Updated: ({ value }) => Message.UpdatedQuery({ query: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.div.children(
          AutocompleteInput(h, autocomplete).attrs({ "aria-label": "Fruit", placeholder: "Search..." }),
          AutocompletePopup(h, autocomplete).children(
            AutocompleteEmpty(h, autocomplete).children("No results found."),
            AutocompleteList(h, autocomplete, {
              children: autocomplete.items.map(({ label, value }) =>
                AutocompleteItem(h, autocomplete, { value }).children(label)
              )
            })
          )
        )
    })
  // #endregion
})
