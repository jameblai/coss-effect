import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

const languages = [
  { label: "C++", value: "cpp" },
  { label: "C#", value: "csharp" },
  { label: "Go", value: "go" },
  { label: "Java", value: "java" },
  { label: "JavaScript", value: "javascript" },
  { label: "PHP", value: "php" },
  { label: "Python", value: "python" },
  { label: "Rust", value: "rust" },
  { label: "Swift", value: "swift" },
  { label: "TypeScript", value: "typescript" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenLanguages: {},
  RequestedCloseLanguages: {},
  PickedLanguages: { picked: Schema.Array(Schema.String) }
})

const summary = (picked: ReadonlyArray<string>) => {
  const first = languages.find(({ value }) => value === picked[0])
  if (first === undefined) return "Select languages…"
  return picked.length > 1 ? `${first.label} (+${picked.length - 1} more)` : first.label
}

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, picked: ["javascript", "typescript"] }),
  update: {
    RequestedOpenLanguages: ($) => $.evolve({ open: true }),
    RequestedCloseLanguages: ($) => $.evolve({ open: false }),
    PickedLanguages: ($, { picked }) => $.evolve({ picked })
  },
  view: (h, model) =>
    Select(h, {
      props: {
        ...selectDefaults,
        open: model.open,
        value: model.picked,
        items: languages,
        multiple: true,
        alignItemWithTrigger: false
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenLanguages(),
        RequestedClose: () => ParticleMessage.RequestedCloseLanguages(),
        Picked: ({ value }) => ParticleMessage.PickedLanguages({ picked: Array.isArray(value) ? value : [] }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select).attr("aria-label", "Select languages").children(
            SelectValue(h, select).children(summary(model.picked))
          ),
          SelectPopup(h, select).children(
            languages.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
          )
        )
    })
})
