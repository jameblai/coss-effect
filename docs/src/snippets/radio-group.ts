// #region import
import { Label } from "#ui/label"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { RadioGroup } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// #region frameworks
const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]
// #endregion

const Message = UiSchema.TaggedEnum({ PickedFramework: { framework: Schema.String } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ framework: Schema.String }),
  message: Message
}).make({
  init: () => ({ framework: "next" }),
  // #region update
  update: {
    PickedFramework: ($, { framework }) => $.evolve({ framework })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    RadioGroup(h, {
      props: { value: model.framework, items: frameworks },
      onEmit: { Picked: ({ value }) => Message.PickedFramework({ framework: value }) },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
          frameworks.map(({ label, value }) => Label(h).children(Radio(h, radioGroup, { value }), label))
        )
    })
  // #endregion
})
