import { Icon } from "#lib/icons"
import { Toggle } from "#ui/toggle"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledBold: { pressed: Schema.Boolean },
  ToggledItalic: { pressed: Schema.Boolean },
  ToggledUnderline: { pressed: Schema.Boolean }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ bold: Schema.Boolean, italic: Schema.Boolean, underline: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ bold: false, italic: false, underline: false }),
  update: {
    ToggledBold: ($, { pressed }) => $.evolve({ bold: pressed }),
    ToggledItalic: ($, { pressed }) => $.evolve({ italic: pressed }),
    ToggledUnderline: ($, { pressed }) => $.evolve({ underline: pressed })
  },
  view: (h, model) =>
    h.div.class("flex items-center gap-1").children(
      Toggle(h, {
        variant: "outline",
        props: { pressed: model.bold },
        onToggle: ({ pressed }) => ParticleMessage.ToggledBold({ pressed })
      })
        .attr("aria-label", "Toggle bold")
        .children(Icon(h, "bold", [
          ["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]
        ])),
      Toggle(h, {
        variant: "outline",
        props: { pressed: model.italic },
        onToggle: ({ pressed }) => ParticleMessage.ToggledItalic({ pressed })
      })
        .attr("aria-label", "Toggle italic")
        .children(Icon(h, "italic", [
          ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
          ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
          ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
        ])),
      Toggle(h, {
        variant: "outline",
        props: { pressed: model.underline },
        onToggle: ({ pressed }) => ParticleMessage.ToggledUnderline({ pressed })
      })
        .attr("aria-label", "Toggle underline")
        .children(Icon(h, "underline", [
          ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
          ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
        ]))
    )
})
