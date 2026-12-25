import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { Label } from "#ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedFrameworks: { picked: Schema.Array(Schema.String) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ picked: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ picked: [] }),
  update: {
    UpdatedFrameworks: ($, { picked }) => $.evolve({ picked })
  },
  view: (h, model) =>
    CheckboxGroup(h, {
      props: { value: model.picked, allValues: frameworks.map(({ value }) => value) },
      onEmit: { Updated: ({ value }) => ParticleMessage.UpdatedFrameworks({ picked: value }) },
      view: (checkboxGroup) =>
        CheckboxGroupRoot(h, checkboxGroup).attr("aria-labelledby", "p-checkbox-group-3-caption").children(
          Label(h).attr("id", "p-checkbox-group-3-caption").children(
            Checkbox(h, { key: "all", props: { parent: true } }),
            "Frameworks"
          ),
          frameworks.map(({ label, value }) =>
            Label(h, { class: "ms-4" }).children(Checkbox(h, { key: value, props: { value } }), label)
          )
        )
    })
})
