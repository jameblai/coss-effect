// #region import
import { previewCardDefaults, PreviewCardPopup, PreviewCardTrigger } from "#ui/preview-card"
import { PreviewCard } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ RequestedOpenPreview: {}, RequestedClosePreview: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenPreview: ($) => $.evolve({ open: true }),
    RequestedClosePreview: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    PreviewCard(h, {
      props: { ...previewCardDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenPreview(),
        RequestedClose: () => Message.RequestedClosePreview(),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.children(
          PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "/guides") }).children("Guides"),
          PreviewCardPopup(h, previewCard)?.children("Preview Card Content")
        )
    })
  // #endregion
})
