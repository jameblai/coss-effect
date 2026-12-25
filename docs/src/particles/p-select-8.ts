import { Icon } from "#lib/icons"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  PickedFramework: { framework: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, framework: "next" }),
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { framework }) => $.evolve({ framework })
  },
  view: (h, model) =>
    Select(h, {
      props: {
        ...selectDefaults,
        open: model.open,
        value: model.framework,
        items: frameworks,
        alignItemWithTrigger: false
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFramework(),
        RequestedClose: () => ParticleMessage.RequestedCloseFramework(),
        Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select).attr("aria-label", "Select framework with icon").children(
            Icon(h, "cable", [
              ["path", { d: "M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z" }],
              ["path", { d: "M17 21v-2" }],
              ["path", { d: "M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10" }],
              ["path", { d: "M21 21v-2" }],
              ["path", { d: "M3 5V3" }],
              ["path", { d: "M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z" }],
              ["path", { d: "M7 5V3" }]
            ]),
            SelectValue(h, select)
          ),
          SelectPopup(h, select).children(
            frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
          )
        )
    })
})
