// #region import
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { ToggleGroup } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ToggledFormats: { formats: Schema.Array(Schema.String) } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ formats: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ formats: [] }),
  // #region update
  update: {
    ToggledFormats: ($, { formats }) => $.evolve({ formats })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    ToggleGroup(h, {
      props: {
        value: model.formats,
        items: [{ value: "bold" }, { value: "italic" }, { value: "underline" }]
      },
      onEmit: { Toggled: ({ value }) => Message.ToggledFormats({ formats: value }) },
      view: (toggleGroup) =>
        ToggleGroupRoot(h, toggleGroup).children(
          ToggleGroupItem(h, toggleGroup, { value: "bold" }).children("Bold"),
          ToggleGroupItem(h, toggleGroup, { value: "italic" }).children("Italic"),
          ToggleGroupItem(h, toggleGroup, { value: "underline" }).children("Underline")
        )
    })
  // #endregion
})
