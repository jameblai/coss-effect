// #region import
import { Button } from "#ui/button"
import { Toggle } from "#ui/toggle"
import { ToolbarButton, ToolbarGroup, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"
import { Toolbar } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  ToggledBold: { pressed: Schema.Boolean },
  ToggledUnderline: { pressed: Schema.Boolean },
  ClickedSave: {}
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ bold: Schema.Boolean, underline: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ bold: false, underline: false }),
  update: {
    ToggledBold: ($, { pressed }) => $.evolve({ bold: pressed }),
    ToggledUnderline: ($, { pressed }) => $.evolve({ underline: pressed }),
    ClickedSave: ($) => $.model
  },
  view: (h, model) =>
    // #region usage
    Toolbar(h, {
      props: {
        items: [
          { value: "bold", group: "format" },
          { value: "underline", group: "format" },
          { value: "save" }
        ],
        groups: [{ value: "format" }]
      },
      view: (toolbar) =>
        ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(
          ToolbarGroup(h, toolbar, { value: "format" }).children(
            Toggle(h, {
              element: ToolbarButton(h, toolbar, { value: "bold" }),
              props: { pressed: model.bold },
              onToggle: ({ pressed }) => Message.ToggledBold({ pressed })
            }).children("Bold"),
            Toggle(h, {
              element: ToolbarButton(h, toolbar, { value: "underline" }),
              props: { pressed: model.underline },
              onToggle: ({ pressed }) => Message.ToggledUnderline({ pressed })
            }).children("Underline")
          ),
          ToolbarSeparator(h, toolbar),
          Button(h, {
            element: ToolbarButton(h, toolbar, { value: "save" }),
            onPress: Message.ClickedSave()
          }).children("Save")
        )
    })
  // #endregion
})
