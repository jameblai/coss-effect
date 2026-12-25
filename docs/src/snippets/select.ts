// #region import
import { selectDefaults, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Select } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// #region items
const items = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]
// #endregion

const Message = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  PickedFramework: { framework: Schema.String }
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, framework: null }),
  // #region update
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { framework }) => $.evolve({ framework })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Select(h, {
      props: {
        ...selectDefaults,
        open: model.open,
        value: model.framework,
        items,
        placeholder: "Select framework"
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenFramework(),
        RequestedClose: () => Message.RequestedCloseFramework(),
        Picked: ({ value }) => Message.PickedFramework({ framework: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Framework"),
          SelectTrigger(h, select).children(SelectValue(h, select)),
          SelectPopup(h, select).children(
            items.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
          )
        )
    })
  // #endregion
})
