// #region import
import { Checkbox } from "#ui/checkbox"
import { Label } from "#ui/label"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ToggledTerms: { checked: Schema.Boolean } })

const Terms = Html.component({
  name: "Terms",
  model: Schema.Struct({ accepted: Schema.Boolean }),
  message: Message
})

export const Usage = Terms.make({
  init: () => ({ accepted: false }),
  // #region update
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ accepted: checked })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Label(h).children(
      Checkbox(h, {
        props: { checked: model.accepted },
        onToggle: ({ checked }) => Message.ToggledTerms({ checked })
      }),
      "Accept terms"
    )
  // #endregion
})

export const Named = Terms.make({
  init: () => ({ accepted: false }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ accepted: checked })
  },
  view: (h, model) =>
    // #region name
    Checkbox(h, {
      element: h.button.attr("aria-label", "Accept terms"),
      props: { checked: model.accepted },
      onToggle: ({ checked }) => Message.ToggledTerms({ checked })
    })
  // #endregion
})
