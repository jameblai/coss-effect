// #region import
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Tooltip, TooltipProvider } from "effect/ui/kit"
// #endregion
import { Button } from "#ui/button"
import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ RequestedOpenHint: {}, RequestedCloseHint: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenHint: ($) => $.evolve({ open: true }),
    RequestedCloseHint: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Tooltip(h, {
      props: { ...tooltipDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenHint(),
        RequestedClose: () => Message.RequestedCloseHint()
      },
      view: (tooltip) =>
        h.div.children(
          Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
          TooltipPopup(h, tooltip).children("Helpful hint")
        )
    })
  // #endregion
})

export const provider = <Msg>(h: Html.H<Msg>, toolbar: View.Content<Msg>) =>
  // #region provider
  TooltipProvider(h, {
    props: {},
    view: () => toolbar
  })
// #endregion
