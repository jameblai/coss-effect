import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { anchoredToastManager } from "#ui/toast"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CompletedCopy: {},
  FailedCopy: {},
  CompletedWait: {},
  RequestedOpenTooltip: {},
  RequestedCloseTooltip: {}
})

const CopyLink = Command.make(
  "CopyLink",
  {},
  () =>
    Effect.tryPromise(() => navigator.clipboard.writeText("https://coss.com")).pipe(
      Effect.match({
        onSuccess: () => ParticleMessage.CompletedCopy(),
        onFailure: () => ParticleMessage.FailedCopy()
      })
    )
)

const WaitAfterCopy = Command.make(
  "WaitAfterCopy",
  {},
  () => Effect.sleep("2 seconds").pipe(Effect.as(ParticleMessage.CompletedWait()))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ copied: Schema.Boolean, tooltipOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ copied: false, tooltipOpen: false }),
  update: {
    ClickedCopy: ($) => $.run(CopyLink.make()),
    CompletedCopy: ($) =>
      $.evolve({ copied: true })
        .send(anchoredToastManager, {
          _tag: "RequestedAdd",
          toast: {
            id: "copied",
            title: "Copied!",
            timeout: 2000,
            data: { tooltipStyle: true },
            positionerProps: { anchor: "p-toast-7-copy" }
          }
        })
        .run(WaitAfterCopy.make()),
    FailedCopy: ($) => $.model,
    CompletedWait: ($) => $.evolve({ copied: false }),
    RequestedOpenTooltip: ($) => $.evolve({ tooltipOpen: true }),
    RequestedCloseTooltip: ($) => $.evolve({ tooltipOpen: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { ...tooltipDefaults, open: model.tooltipOpen },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenTooltip(),
        RequestedClose: () => ParticleMessage.RequestedCloseTooltip()
      },
      view: (tooltip) =>
        h.div.children(
          Button(h, {
            element: TooltipTrigger(h, tooltip, { element: h.button.id("p-toast-7-copy") }),
            onPress: ParticleMessage.ClickedCopy(),
            props: { disabled: model.copied },
            size: "icon",
            variant: "outline"
          })
            .attr("aria-label", "Copy link")
            .children(
              model.copied
                ? Icon(h, "check", [["path", { d: "M20 6 9 17l-5-5" }]], { class: "size-4" })
                : Icon(h, "copy", [
                  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
                  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
                ], { class: "size-4" })
            ),
          TooltipPopup(h, tooltip).children(h.p.children("Copy to clipboard"))
        )
    })
})
