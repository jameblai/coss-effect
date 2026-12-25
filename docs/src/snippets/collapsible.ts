// #region import
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Collapsible } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ToggledAnswer: { open: Schema.Boolean } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    ToggledAnswer: ($, { open }) => $.evolve({ open })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Collapsible(h, {
      props: { open: model.open },
      onEmit: {
        Toggled: ({ open }) => Message.ToggledAnswer({ open }),
        Settled: () => undefined
      },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible).children(
          CollapsibleTrigger(h, collapsible).children("Can I access the file in the cloud?"),
          CollapsiblePanel(h, collapsible)?.children("Yes, you can access the file in the cloud.")
        )
    })
  // #endregion
})
