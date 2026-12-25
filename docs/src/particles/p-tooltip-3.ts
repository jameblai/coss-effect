import { Icon } from "#lib/icons"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup, Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledFormats: { formats: Schema.Array(Schema.String) },
  RequestedOpenHint: { triggerId: Schema.NullOr(Schema.String) },
  RequestedCloseHint: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    formats: Schema.Array(Schema.String),
    open: Schema.Boolean,
    triggerId: Schema.NullOr(Schema.String)
  }),
  message: ParticleMessage
}).make({
  init: () => ({ formats: ["bold"], open: false, triggerId: null }),
  update: {
    ToggledFormats: ($, { formats }) => $.evolve({ formats }),
    RequestedOpenHint: ($, { triggerId }) => $.evolve({ open: true, triggerId }),
    RequestedCloseHint: ($) => $.evolve({ open: false })
  },
  view: (h, model) => {
    const formats = [
      {
        id: "p-tooltip-3-bold",
        value: "bold",
        hint: "Make text bold",
        icon: Icon(h, "bold", [
          ["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]
        ])
      },
      {
        id: "p-tooltip-3-italic",
        value: "italic",
        hint: "Apply italic formatting to text",
        icon: Icon(h, "italic", [
          ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
          ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
          ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
        ])
      },
      {
        id: "p-tooltip-3-underline",
        value: "underline",
        hint: "Underline text",
        icon: Icon(h, "underline", [
          ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
          ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
        ])
      }
    ]
    return Tooltip(h, {
      props: { ...tooltipDefaults, open: model.open, triggerId: model.triggerId },
      onEmit: {
        RequestedOpen: ({ triggerId }) => ParticleMessage.RequestedOpenHint({ triggerId }),
        RequestedClose: () => ParticleMessage.RequestedCloseHint()
      },
      view: (tooltip) =>
        h.div.children(
          ToggleGroup(h, {
            props: { value: model.formats, items: formats.map(({ value }) => ({ value })), multiple: true },
            onEmit: { Toggled: ({ value }) => ParticleMessage.ToggledFormats({ formats: value }) },
            view: (toggleGroup) =>
              ToggleGroupRoot(h, toggleGroup).children(
                formats.map(({ id, value, icon }) =>
                  ToggleGroupItem(h, toggleGroup, {
                    value,
                    // The gap to the next item belongs to this one, so the pointer crosses it without leaving.
                    class: "after:absolute after:left-full after:h-full after:w-1",
                    element: TooltipTrigger(h, tooltip, { element: h.button.id(id) })
                  }).attr("aria-label", `Toggle ${value}`).children(icon)
                )
              )
          }),
          TooltipPopup(h, tooltip).children(formats.find(({ id }) => id === tooltip.triggerId)?.hint)
        )
    })
  }
})
