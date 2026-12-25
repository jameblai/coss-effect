import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { FieldItem, FieldLabel, FieldLegend, FieldRoot } from "#ui/field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup, Field } from "effect/ui/kit"

const frameworks = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Svelte", value: "svelte" }
]

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedFrameworks: { picked: Schema.Array(Schema.String) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ picked: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ picked: ["react"] }),
  update: {
    UpdatedFrameworks: ($, { picked }) => $.evolve({ picked })
  },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLegend(h, field, { class: "text-sm sm:text-sm" }).children("Frameworks"),
          CheckboxGroup(h, {
            props: { value: model.picked },
            onEmit: { Updated: ({ value }) => ParticleMessage.UpdatedFrameworks({ picked: value }) },
            view: (checkboxGroup) =>
              field.group(CheckboxGroupRoot(h, checkboxGroup)).children(
                frameworks.map(({ label, value }) =>
                  FieldItem(h).children(
                    FieldLabel(h, field).attr("for", undefined).children(
                      Checkbox(h, { key: value, element: field.member(h.button), props: { value } }),
                      label
                    )
                  )
                )
              )
          })
        )
    })
})
