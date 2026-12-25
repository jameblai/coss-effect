import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedUrl: { url: Schema.String },
  ClickedCopy: {},
  CompletedCopy: {},
  FailedCopy: {},
  CompletedWait: {},
  RequestedOpenTooltip: {},
  RequestedCloseTooltip: {}
})

const CopyText = Command.make(
  "CopyText",
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
      Effect.match({
        onSuccess: () => ParticleMessage.CompletedCopy(),
        onFailure: () => ParticleMessage.FailedCopy()
      })
    )
)

// With `switch`, another copy starts the two seconds again.
const WaitAfterCopy = Command.make(
  "WaitAfterCopy",
  { mode: "switch" },
  () => Effect.sleep("2 seconds").pipe(Effect.as(ParticleMessage.CompletedWait()))
)

const CheckIcon = <Msg>(h: Html.H<Msg>) => Icon(h, "check", [["path", { d: "M20 6 9 17l-5-5" }]])

const CopyIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "copy", [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ])

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ url: Schema.String, copied: Schema.Boolean, tooltipOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ url: "https://coss.com", copied: false, tooltipOpen: false }),
  update: {
    UpdatedUrl: ($, { url }) => $.evolve({ url }),
    ClickedCopy: ($) => $.run(CopyText.make({ text: $.model.url })),
    CompletedCopy: ($) => $.evolve({ copied: true }).run(WaitAfterCopy.make()),
    FailedCopy: ($) => $.model,
    CompletedWait: ($) => $.evolve({ copied: false }),
    RequestedOpenTooltip: ($) => $.evolve({ tooltipOpen: true }),
    RequestedCloseTooltip: ($) => $.evolve({ tooltipOpen: false })
  },
  view: (h, model) =>
    InputGroup(h).children(
      InputGroupInput(h, {
        props: { value: model.url },
        onUpdate: ({ value }) => ParticleMessage.UpdatedUrl({ url: value })
      }).attr("aria-label", "Url"),
      Tooltip(h, {
        props: { ...tooltipDefaults, open: model.tooltipOpen },
        onEmit: {
          RequestedOpen: () => ParticleMessage.RequestedOpenTooltip(),
          RequestedClose: () => ParticleMessage.RequestedCloseTooltip()
        },
        view: (tooltip) =>
          InputGroupAddon(h, { align: "inline-end" }).children(
            Button(h, {
              element: TooltipTrigger(h, tooltip),
              onPress: ParticleMessage.ClickedCopy(),
              size: "icon-xs",
              variant: "ghost"
            })
              .attr("aria-label", "Copy")
              .children(model.copied ? CheckIcon(h) : CopyIcon(h)),
            TooltipPopup(h, tooltip).children("Copy to clipboard")
          )
      })
    )
})
