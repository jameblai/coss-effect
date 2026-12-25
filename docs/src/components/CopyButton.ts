import { Button } from "#ui/button"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"
import { CopyText, WaitAfterCopy } from "../lib/clipboard.ts"
import { Copy01Icon, Tick02Icon } from "../lib/icons.ts"

const CopyButtonMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CompletedCopy: { copied: Schema.Boolean },
  CompletedWait: {},
  RequestedOpenTooltip: {},
  RequestedCloseTooltip: {}
})

/** The button in the corner of a code block. */
export const CopyButton = Html.component({
  name: "CopyButton",
  props: Schema.Struct({ value: Schema.String }),
  model: Schema.Struct({ copied: Schema.Boolean, tooltipOpen: Schema.Boolean }),
  message: CopyButtonMessage
}).make({
  init: () => ({ copied: false, tooltipOpen: false }),
  update: {
    ClickedCopy: ($) =>
      $.run(
        CopyText.make({ text: $.props.value }).pipe(
          Command.map((copied) => CopyButtonMessage.CompletedCopy({ copied }))
        )
      ),
    CompletedCopy: ($, { copied }) =>
      copied
        ? $.evolve({ copied }).run(WaitAfterCopy.make().pipe(Command.map(() => CopyButtonMessage.CompletedWait())))
        : $.model,
    CompletedWait: ($) => $.evolve({ copied: false }),
    RequestedOpenTooltip: ($) => $.evolve({ tooltipOpen: true }),
    RequestedCloseTooltip: ($) => $.evolve({ tooltipOpen: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { ...tooltipDefaults, open: model.tooltipOpen },
      onEmit: {
        RequestedOpen: () => CopyButtonMessage.RequestedOpenTooltip(),
        RequestedClose: () => CopyButtonMessage.RequestedCloseTooltip()
      },
      view: (tooltip) =>
        h.div.class("contents").children(
          Button(h, {
            class:
              "absolute top-1.5 right-1.5 z-3 size-9 bg-code opacity-70 hover:opacity-100 focus-visible:opacity-100 sm:size-8",
            element: TooltipTrigger(h, tooltip, { element: h.button.attr("data-slot", "copy-button") }),
            onPress: CopyButtonMessage.ClickedCopy(),
            size: "icon",
            variant: "ghost"
          }).children(
            h.span.class("sr-only").children("Copy"),
            model.copied ? Tick02Icon(h) : Copy01Icon(h)
          ),
          TooltipPopup(h, tooltip).children(model.copied ? "Copied" : "Copy to Clipboard")
        )
    })
})
