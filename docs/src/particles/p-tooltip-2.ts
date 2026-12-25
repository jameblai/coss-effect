import { Icon } from "#lib/icons"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup, Tooltip, TooltipProvider } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledFormats: { formats: Schema.Array(Schema.String) },
  RequestedOpenHint: { format: Schema.String },
  RequestedCloseHint: { format: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ formats: Schema.Array(Schema.String), hint: Schema.NullOr(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ formats: ["bold"], hint: null }),
  update: {
    ToggledFormats: ($, { formats }) => $.evolve({ formats }),
    RequestedOpenHint: ($, { format }) => $.evolve({ hint: format }),
    RequestedCloseHint: ($, { format }) => ($.model.hint === format ? $.evolve({ hint: null }) : $.model)
  },
  view: (h, model) => {
    const formats = [
      {
        value: "bold",
        label: "Bold",
        icon: Icon(h, "bold", [
          ["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]
        ])
      },
      {
        value: "italic",
        label: "Italic",
        icon: Icon(h, "italic", [
          ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
          ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
          ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
        ])
      },
      {
        value: "underline",
        label: "Underline",
        icon: Icon(h, "underline", [
          ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
          ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
        ])
      }
    ]
    return TooltipProvider(h, {
      props: {},
      view: () =>
        ToggleGroup(h, {
          props: { value: model.formats, items: formats.map(({ value }) => ({ value })), multiple: true },
          onEmit: { Toggled: ({ value }) => ParticleMessage.ToggledFormats({ formats: value }) },
          view: (toggleGroup) =>
            ToggleGroupRoot(h, toggleGroup).children(
              formats.map(({ value, label, icon }) =>
                Tooltip(h, {
                  key: value,
                  props: { ...tooltipDefaults, open: model.hint === value },
                  onEmit: {
                    RequestedOpen: () => ParticleMessage.RequestedOpenHint({ format: value }),
                    RequestedClose: () => ParticleMessage.RequestedCloseHint({ format: value })
                  },
                  view: (tooltip) =>
                    h.div.class("contents").children(
                      ToggleGroupItem(h, toggleGroup, {
                        value,
                        // The group styles its own children, and this item is one level down.
                        class: "focus-visible:z-10 pointer-coarse:after:min-w-auto",
                        element: TooltipTrigger(h, tooltip)
                      })
                        .attr("aria-label", `Toggle ${value}`)
                        .children(icon),
                      TooltipPopup(h, tooltip).children(label)
                    )
                })
              )
            )
        })
    })
  }
})
