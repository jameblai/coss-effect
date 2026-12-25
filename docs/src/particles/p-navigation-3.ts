import { SegmentedControl, SegmentedControlItem } from "#ui/segmented-control"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const links = [
  { href: "#overview", label: "Overview" },
  { href: "#activity", label: "Activity" },
  { href: "#settings", label: "Settings" }
]

const ParticleMessage = UiSchema.TaggedEnum({ ClickedSection: { href: Schema.String } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ current: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ current: "#overview" }),
  update: {
    ClickedSection: ($, { href }) => $.evolve({ current: href })
  },
  view: (h, model) =>
    SegmentedControl(h, { element: h.nav.attr("aria-label", "Project sections") }).children(
      links.map(({ href, label }) =>
        SegmentedControlItem(h, {
          element: h.a
            .attrs({ "aria-current": href === model.current ? "page" : undefined, href })
            .on("click", ParticleMessage.ClickedSection({ href })),
          size: "lg"
        }).children(label)
      )
    )
})
