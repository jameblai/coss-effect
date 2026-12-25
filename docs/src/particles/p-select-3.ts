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
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.NullOr(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, framework: null }),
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
        placeholder: "Select framework"
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFramework(),
        RequestedClose: () => ParticleMessage.RequestedCloseFramework(),
        Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select, { size: "lg" }).attr("aria-label", "Select framework").children(
            SelectValue(h, select)
          ),
          SelectPopup(h, select).children(
            frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
          )
        )
    })
})
