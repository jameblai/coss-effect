import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { previewCardDefaults, PreviewCardPopup, PreviewCardTrigger } from "#ui/preview-card"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PreviewCard } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenPreview: {},
  RequestedClosePreview: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenPreview: ($) => $.evolve({ open: true }),
    RequestedClosePreview: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    PreviewCard(h, {
      props: { ...previewCardDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenPreview(),
        RequestedClose: () => ParticleMessage.RequestedClosePreview(),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.children(
          Button(h, {
            element: PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "https://coss.com/ui") }),
            variant: "ghost"
          }).children("coss.com/ui"),
          PreviewCardPopup(h, previewCard)?.children(
            h.div.class("flex flex-col gap-4").children(
              h.div.class("flex flex-col gap-1").children(
                h.h4.class("font-medium text-sm").children("coss.com/ui"),
                h.p.class("text-muted-foreground text-sm").children(
                  "Beautifully designed components that you can copy and paste into your apps."
                )
              ),
              h.div.class("flex items-center gap-4 text-muted-foreground text-xs").children(
                h.div.class("flex items-center gap-1").children(
                  h.span.attr("aria-hidden", "true").class("size-2 rounded-full bg-blue-500"),
                  h.span.children("TypeScript")
                ),
                h.div.class("flex items-center gap-1").children(
                  Icon(h, "star", [
                    ["path", {
                      d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
                    }]
                  ]).class("size-3"),
                  h.span.children("58.2k")
                ),
                h.div.class("flex items-center gap-1").children(
                  Icon(h, "corner-up-left", [
                    ["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }],
                    ["path", { d: "M9 14 4 9l5-5" }]
                  ]).class("size-3"),
                  h.span.children("5.1k")
                )
              )
            )
          )
        )
    })
})
