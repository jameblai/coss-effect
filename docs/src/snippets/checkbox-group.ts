// #region import
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { Label } from "#ui/label"
import { CheckboxGroup } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ UpdatedFrameworks: { picked: Schema.Array(Schema.String) } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ picked: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ picked: ["next"] }),
  // #region update
  update: {
    UpdatedFrameworks: ($, { picked }) => $.evolve({ picked })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    CheckboxGroup(h, {
      props: { value: model.picked },
      onEmit: { Updated: ({ value }) => Message.UpdatedFrameworks({ picked: value }) },
      view: (checkboxGroup) =>
        CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Frameworks").children(
          Label(h).children(Checkbox(h, { key: "next", props: { value: "next" } }), "Next.js"),
          Label(h).children(Checkbox(h, { key: "vite", props: { value: "vite" } }), "Vite"),
          Label(h).children(Checkbox(h, { key: "astro", props: { value: "astro" } }), "Astro")
        )
    })
  // #endregion
})
