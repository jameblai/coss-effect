import { SegmentedControl, SegmentedControlItem } from "#ui/segmented-control"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"

const Message = UiSchema.TaggedEnum({ ToggledStatus: { status: Schema.Array(Schema.String) } })

// #region statuses
const statuses = [
  { label: "Open", value: "open" },
  { label: "Closed", value: "closed" }
]
// #endregion

export const Filter = Html.component({
  name: "Filter",
  model: Schema.Struct({ status: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ status: [] }),
  update: {
    ToggledStatus: ($, { status }) => $.evolve({ status })
  },
  view: (h, model) =>
    // #region usage
    ToggleGroup(h, {
      props: { value: model.status, items: statuses },
      onEmit: { Toggled: ({ value }) => Message.ToggledStatus({ status: value }) },
      view: (toggleGroup) =>
        SegmentedControl(h, { element: toggleGroup.root(h.div) }).attr("aria-label", "Status").children(
          statuses.map(({ label, value }) =>
            SegmentedControlItem(h, {
              element: toggleGroup.item({ element: h.button, value })
            }).children(label)
          )
        )
    })
  // #endregion
})
